"""Network-free source reconciliation tests; intentionally synthetic rows only."""
import importlib.util
import json
import subprocess
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

SCRIPT = Path(__file__).resolve().parents[2] / "scripts" / "audit_source_coverage.py"
spec = importlib.util.spec_from_file_location("source_coverage", SCRIPT)
coverage = importlib.util.module_from_spec(spec)
spec.loader.exec_module(coverage)
BASE = "https://gtatown.com"


def target(slug="test-car", **overrides):
    return {"title": "Test car", "slug": slug, "kind": "vehicles",
            "source_dataset": "vehicles", "source_id": slug, "published": True,
            "gtatown_source": f"{BASE}/garage/vehicles/{slug}", **overrides}


def incoming(slug="test-car", category="vehicles", **overrides):
    row = {"category": category, "source_url": f"{BASE}/garage/vehicles/{slug}",
           "record": {"name": "Test car", "slug": slug, "secret": "never export"}}
    return row | overrides


class SourceCoverageTest(unittest.TestCase):
    def counts(self, targets, rows, dataset="vehicles"):
        return coverage.audit(targets, [], rows)["datasets"][dataset]

    def test_exact_credit_link_with_ref_and_trailing_slash(self):
        counts = self.counts([target()], [incoming(source_url=f"{BASE}/garage/vehicles/test-car/?ref=test#here")])
        self.assertEqual(counts, {"hub_published": 1, "staged": 1, "exact_url": 1})

    def test_scoped_name_suggests_review_but_never_matching(self):
        counts = self.counts([target()], [incoming("another-slug")])
        self.assertEqual(counts["possible_existing_review"], 1)
        self.assertNotIn("exact_url", counts)

    def test_title_variant_not_collapsed(self):
        counts = self.counts([target()], [incoming("car-mk2", record={"name": "Test car (Mk 2)"})])
        self.assertEqual(counts["unmatched_review"], 1)

    def test_source_id_and_url_conflict(self):
        targets = [target("a"), target("b")]
        rows = [incoming("a", record={"slug": "b"})]
        self.assertEqual(self.counts(targets, rows)["conflicting_identity_review"], 1)

    def test_source_id_only_is_review_not_exact(self):
        counts = self.counts([target(gtatown_source="")], [incoming()])
        self.assertEqual(counts["existing_source_id_review"], 1)
        self.assertNotIn("exact_url", counts)

    def test_two_sample_paths_resolving_same_target(self):
        rows = [incoming(), incoming("alternate", record={"slug": "test-car"})]
        self.assertEqual(self.counts([target()], rows)["conflicting_identity_review"], 2)

    def test_duplicate_source_never_selects_first(self):
        rows = [incoming(), incoming(source_url=f"{BASE}/garage/vehicles/test-car?ref=again")]
        self.assertEqual(self.counts([target()], rows)["duplicate_source_review"], 2)

    def test_cross_category_and_retired_targets_do_not_match(self):
        rows = [incoming(), incoming(category="weapons")]
        result = coverage.audit([target(retired=True)], [], rows)
        self.assertEqual(result["datasets"]["vehicles"]["unmatched_review"], 1)
        self.assertEqual(result["datasets"]["weapons"]["unmatched_review"], 1)
        self.assertEqual(result["unique_hub_scope_rows"], 0)

    def test_non_provenance_citation_is_a_review(self):
        linked = target("other", sources=[f"{BASE}/garage/vehicles/test-car"])
        self.assertEqual(self.counts([linked], [incoming()])["possible_existing_review"], 1)

    def test_cheat_list_is_reconciled_without_dossiers(self):
        url = f"{BASE}/cheats/test-cheat"
        groups = [{"records": [{"id": "test-cheat", "source_fields": {"url": url, "slug": "test-cheat"}}]}]
        report = coverage.audit([], groups, [incoming(category="cheats", source_url=url, record={})])
        self.assertEqual(report["datasets"]["cheats"]["exact_url"], 1)

    def test_invalid_urls_and_unsupported_dataset_not_admitted(self):
        rows = [incoming(source_url="https://gtatown.com@other.example/test"),
                incoming(source_url=f"{BASE}/%2fother"), incoming(category="locations")]
        report = coverage.audit([target()], [], rows)
        self.assertEqual(report["datasets"]["vehicles"]["invalid_review"], 2)
        self.assertEqual(report["unsupported_staged_rows"], 1)

    def test_cli_is_read_only_deterministic_and_does_not_accept_apply(self):
        with TemporaryDirectory() as work:
            folder = Path(work)
            cmd = [sys.executable, str(SCRIPT)]
            sources = {"--catalogue": [target()], "--cheats": [], "--staged": [incoming()]}
            for name, value in sources.items():
                path = folder / name[2:]
                path.write_text(json.dumps(value))
                cmd.extend((name, str(path)))
            before = {p.name: p.read_bytes() for p in folder.iterdir()}
            run = subprocess.check_output(cmd)
            self.assertEqual(run, subprocess.check_output(cmd))
            self.assertEqual(before, {p.name: p.read_bytes() for p in folder.iterdir()})
            self.assertNotIn(b"never export", run)
            self.assertNotIn(b"test-car", run)
            self.assertNotEqual(subprocess.run(cmd + ["--apply"], capture_output=True).returncode, 0)

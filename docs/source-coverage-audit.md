# Review GTA Town coverage without importing a dataset

The audit compares a **local** GTA Town staging file with the HUB's current
public catalogue and static cheats list. It counts exact source links,
source-ID candidates, possible existing records, unmatched rows, URL conflicts
and duplicate source identities. A matching title is not proof of identity.
Variants are not automatically merged. No records are written, and the report
includes aggregate counts only, not source content, links or spoilers.

From the repository root, produce the catalogue with the normal export command
in a disposable checkout, then run:

```sh
python scripts/export_catalogue.py
python scripts/audit_source_coverage.py --staged /local/private_candidates.json
python -m unittest discover -s backend/tests -p test_source_coverage.py
```

The staging file is the user-supplied research tool's
`[{category, source_url, record}, …]` JSON output. Keep it outside the checkout.
The script recognizes vehicles, weapons, cheats, trophies, missions and challenges.
An unmatched candidate still needs a global check across the HUB's guides,
alternate names, variants, map links and other source references. An empty
dataset in the report is not evidence that the upstream dataset is empty: check
the sync report and HTTP status first. The current creator feeds wrap records in an
`entries` array; older copies of the research tool must recognize this key in
`records()` before attempting a fresh sync. Only the source link, slug and
display name are needed for this audit. Do not retain or export the raw feed
when running this identity check.

## Publication boundary

Consult the [current source licence](https://gtatown.com/licence/data) and
[creator data page](https://gtatown.com/creators/data) before running any sync.
The current terms allow website display subject to record-level linked
attribution and freshness requirements, not redistribution as a dataset, file,
feed or API. The public creator files and the keyed vehicle export are different
products. Locations and collectibles need the original map providers' terms.

The existing HUB build generates publicly accessible JSON and a public cheats
bundle. This tool deliberately has no import, overwrite or publish option. It
does not attempt to validate the rights of historical snapshots already in the
HUB. Before any new data import, independently verify download dates and
licences, record-level attribution, freshness maintenance, what the build
exposes, and rights for all images and map data. Prefer original editorial
explanations based on verified primary sources when a feed cannot be reused.

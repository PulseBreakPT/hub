"""Reconcile catalogued fictional GTA VI items against game Progress labels only."""
import json
from pathlib import Path
from mission_guides import add_evidence

SOURCE="https://www.powerpyx.com/gta-6-all-weapons/"
COMPLETION="https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"
GUIDE="standard-issue-roadmap"
VARIANTS="weapon-variants-and-progress"
NEW={"standard-issue-heavy-duty-blade", "standard-issue-wrench"}
CAPTURE={
 "bzi-vatra":"https://www.powerpyx.com/wp-content/uploads/gta-6-weapons-guns-19.jpg",
 "weapons-hauners-h-at":"https://www.powerpyx.com/wp-content/uploads/gta-6-weapons-guns-52.jpg",
}
SUBGROUP={"Melee":"Melee","Guns":"Guns","Explosives":"Explosives","Variants":"Variants"}


def enrich_weapon_progress(entries, record):
    groups=json.loads((Path(__file__).parent / "data/weapon_progress_slots.json").read_text(encoding="utf-8"))
    active={e["slug"]:e for e in entries if e.get("published") and not e.get("retired")}
    paths={e["path"] for e in entries}
    weapons={slug:e for slug,e in active.items() if e.get("kind")=="weapons"}
    seen=set()
    offset=0
    for group, info in groups.items():
        slots=info["slots"]
        assert group=="Variants" or len(slots)==info["total"]
        for n,(slug,title) in slots.items():
            n=int(n)
            assert slug not in seen and 1<=n<=info["total"]
            seen.add(slug)
            row=weapons.get(slug)
            if slug in NEW:
                path="/weapons/"+slug
                assert not row and path not in paths
                row=record("veiculos-armas",slug,title,f"A documented entry in the GTA VI Progress → Weapons → {group} tab.",
                           "weapons",SUBGROUP[group],"community",path=path,published=True,kind="weapons",
                           weapon_detail_level="catalogue",order=1340)
                entries.append(row)
                paths.add(path)
                active[slug]=weapons[slug]=row
            assert row and row.get("kind")=="weapons",(group,n,slug)
            variant=group=="Variants"
            row.update(weapon_progress_type="variant" if variant else "standard",weapon_progress_tab=group,weapon_progress_order=offset+n)
            facts=[("GTA VI Progress tab",group),
                   ("100% discovery","An eligible Standard Issue entry. Count once, after it appears in the game." if not variant else "A Variant. It does not add a Standard Issue entry."),
                   ("Progress position",f"{n} of {info['total']} in the documented {group} roster.")]
            if slug in CAPTURE:
                facts.append(("Name checked in game",f"The walkthrough caption differs; its gameplay capture reads {title}."))
            add_evidence(row,facts=facts,sources=[SOURCE+"#"+group.lower(),COMPLETION]+([CAPTURE[slug]] if slug in CAPTURE else []))
        offset+=info["total"]

    unresolved = set(weapons)-seen
    assert len(weapons)==204 and len(seen)==153 and len(unresolved)==51
    for slug in unresolved:
        row=weapons[slug]
        row["weapon_progress_type"]="unmatched"
        add_evidence(row,facts=[("GTA VI Progress tab","No exact roster match established here."),
                                ("100% discovery","Outside the Standard Issue checklist. This does not claim the entry is absent from the game.")],sources=[SOURCE])

    for slug,title,summary,facts,reference in (
        (GUIDE,"Standard Issue: the 50-discovery roadmap","Track 66 distinct eligible GTA VI catalogue entries without mixing them with Variants.",
         [("100%","Any 50 of the 66 Standard Issue entries."),
          ("In-game tabs","53 Guns, 9 Melee and 4 Explosives under Progress → Weapons."),
          ("What does not count","Variant records, cosmetic customizations, favourites and home inventory marks."),
          ("Personal tracker","Mark a Standard Issue item only after the game registers it. The Hub cannot read your console save.")],
         "/weapons/standard-issue"),
        (VARIANTS,"Variant catalogue and the 100% counter","Catalogue Variants independently of Standard Issue completion.",
         [("Reported game roster","130 Variant positions, listed separately from 66 Standard Issue entries."),
          ("Hub coverage","87 exact named Variant matches here; other catalogue fichas remain reachable without a guessed roster position."),
          ("No duplicate progress","Variant marks and Standard Issue marks are not interchangeable.")],
         "/weapons/verified-variants"),
    ):
        path="/guides/"+slug
        assert slug not in active and path not in paths
        row=record("guias",slug,title,summary,"weapons","Progress guides","community",path=path,published=True,order=1340,
                   weapon_progress_link=reference)
        add_evidence(row,facts=facts,sources=[SOURCE,COMPLETION])
        entries.append(row)
        paths.add(path)
    for slug,label,value in (
        ("trofeu-a-long-road","Standard Issue discovery","Any 50 of the 66 Standard Issue entries; Variants do not count."),
        ("weapons-and-loadout","Completion checklist","Loadouts and Standard Issue discoveries are kept separately."),
        ("inventario-de-armas","Progress roster","The Standard Issue tracker has all 66 game slots. The broader catalogue also includes Variants."),
    ):
        row=active[slug]
        row["weapon_progress_link"]="/weapons/standard-issue"
        add_evidence(row,facts=[(label,value)],sources=[SOURCE,COMPLETION])
    return entries

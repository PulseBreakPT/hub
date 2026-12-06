"""Names and completion counters for fictional GTA VI venues, not walkthrough tactics."""
import json
from pathlib import Path
from mission_guides import add_evidence

SOURCE="https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"
GUIDE="story-venue-completion-roadmap"
TARGETS={"Bank jobs":22,"Payday Loan jobs":7,"Smash ’n’ Grabs":34}
OLD_KIND={"Bank job":"Bank jobs","Payday loan store":"Payday Loan jobs","Smash 'n' Grab":"Smash ’n’ Grabs"}


def enrich_story_venues(entries, record, slugify):
    groups=json.loads((Path(__file__).parent / "data/story_venue_slots.json").read_text(encoding="utf-8"))
    active={e["slug"]:e for e in entries if e.get("published") and not e.get("retired")}
    paths={e["path"] for e in entries}
    original=tuple(active.values())
    seen=set()
    reused=0
    offset=0

    def add(category,slug,title,summary,group,**kw):
        path=("/guides/" if category=="guias" else "/robberies/")+slug
        assert slug not in active and path not in paths
        row=record(category,slug,title,summary,"guide",group,"community",path=path,published=True,order=1380,**kw)
        active[slug]=row
        entries.append(row)
        paths.add(path)
        return row

    for group, info in groups.items():
        slots=info["slots"]
        assert [x[0] for x in slots]==list(range(1,len(slots)+1))
        for idx,name,county,subtype,old_slug in slots:
            if old_slug:
                row=active[old_slug]
                assert old_slug not in seen and OLD_KIND[row["source_type"]]==group
                assert not county or row.get("source_county")==county
                reused+=1
            else:
                token=f"venue-{slugify(group)}-{idx:02d}-{slugify(name)}"
                row=add("robberies",token,f"{name} · {subtype} #{idx}",
                        "A distinct fictional venue in the GTA VI Story Mode Progress reference. See the linked game map capture to distinguish similar branches.",
                        group,spoiler=False)
            seen.add(row["slug"])
            row.update(robbery_set=group,robbery_slot=idx,robbery_order=offset+idx,robbery_vault=subtype=="Vault venue")
            facts=[
                ("GTA VI Progress category",group),("Venue in walkthrough",name),
                ("Reference slot",f"#{idx} of {len(slots)} · {subtype}"),
                ("100% goal",f"{TARGETS[group]} of {len(slots)} distinct fully completed venues in this group."),
                ("Local tracker","Mark completion only after the in-game venue shows as complete. Finding a venue is not completion."),
            ]
            if county:
                facts.append(("County",county))
            if not old_slug:
                facts.append(("Map scope","Repeated branch name. Use the linked game capture and reference slot; an imported map pin has not been guessed."))
            if subtype=="Vault venue":
                facts.append(("Separate vault goal","The game also tracks eight vault objectives. Confirming a fully completed large-bank venue records the associated vault in the Hub."))
            row["story_venue_link"]="/robberies"
            add_evidence(row,facts=facts,sources=[info["source"],SOURCE])
        offset+=len(slots)

    assert len(seen)==64 and reused==57
    for row in original:
        kind=OLD_KIND.get(row.get("source_type"))
        if not kind or row["slug"] in seen:
            continue
        row["story_venue_link"]="/robberies"
        detail="An ATM is not a full bank venue." if row["title"].startswith("ATM") else "This pin has no verified one-to-one match to a specific game objective slot."
        add_evidence(row,facts=[("Game checklist",detail+" It does not add another local mark.")],sources=[groups[kind]["source"],SOURCE])

    for slug, label, summary, fact_rows, sources in (
        (GUIDE,"Story Mode venue checklist guide","Track 64 distinct game venues without confusing a map marker with a completion.",
         [("Bank jobs","22 venues: 14 small banks and 8 large-bank vault venues."),
          ("Payday Loan jobs","All 7 venues count."),
          ("Smash ’n’ Grabs","Any 34 of the 35 fictional venues listed in Story Mode."),
          ("Repeated names","Seven Ocean Beach references have shared branch labels. They have separate guide slots but are not given guessed map points."),
          ("Personal tracker","Confirm the in-game progress first. The Hub is a local checklist, not a game-save connection.")],
         [SOURCE, *(v["source"] for v in groups.values())]),
        ("bank-venue-progress-guide","Bank venue and vault counters","Keep the 22 full venues and the eight vault objectives distinct.",
         [("Complete venue","Use the in-game completion status for the venue."),
          ("Vault","A fully completed vault venue counts once for this second goal. You can also mark the vault independently without marking the whole venue."),
          ("Map references","Standalone ATMs and unresolved same-name pins do not count as additional venues.")],
         [SOURCE,groups["Bank jobs"]["source"]]),
    ):
        row=add("guias",slug,label,summary,"Progress guides",story_venue_link="/robberies")
        add_evidence(row,facts=fact_rows,sources=sources)
    for slug,facts in (
        ("trofeu-a-long-road",[("Story Mode venues","22 bank jobs, 7 Payday Loan jobs, 34 of 35 Smash ’n’ Grabs, and all 8 vault objectives.")]),
        ("raul-bank-robberies",[("Bank checklist","The Hub separates 22 full venue confirmations from the eight vault objectives.")]),
        ("yasmanis-payday-loans-jobs",[("Separate counters","A contact mission is not the same entry as all seven Payday Loan venues.")]),
    ):
        row=active[slug]
        row["story_venue_link"]="/robberies"
        add_evidence(row,facts=facts,sources=[SOURCE])
    return entries

"""Evidence-weighted design score. Missing evidence is unknown, never a fabricated pass."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
POLICY=json.loads((ROOT/"design/rules.json").read_text())
# Separate measurable partial criteria from human and field criteria.
RUBRIC={
 "Legibility and contrast":[("rendered_contrast",8),("manual_image_contrast",7)],
 "Usability and navigation":[("route_render",5),("interaction_flow",5),("human_usability",5)],
 "Visual consistency":[("shared_chrome",5),("visual_review",10)],
 "Responsiveness":[("viewport_geometry",8),("human_reflow",2)],
 "Visual hierarchy":[("heading_structure",3),("human_hierarchy",7)],
 "Organization and density":[("human_density",10)],
 "Performance":[("field_vitals",10)],
 "Accessibility":[("named_chrome",2),("full_accessibility",8)],
 "Motion and interaction":[("reduced_motion",2),("manual_motion",3)]
}
def score(evidence,critical=False):
    earned=known=0;categories=[]
    for category in POLICY["categories"]:
        items=RUBRIC[category["name"]]
        assert sum(w for _,w in items)==category["weight"]
        k=p=0
        for key,w in items:
            value=evidence.get(key)
            if value is not None:
                assert type(value) is bool
                k+=w;p+=w if value else 0
        earned+=p;known+=k
        categories.append({"name":category["name"],"earned":p,"evaluatedWeight":k,"unknownWeight":category["weight"]-k})
    unknown=100-known
    tier=None if unknown or critical else max((t for floor,t in POLICY["tiers"] if earned>=floor),key=lambda t:[x[1] for x in POLICY["tiers"]].index(t))
    return {"earned":earned,"evaluatedWeight":known,"unknownWeight":unknown,"possibleRange":[earned,earned+unknown],"score":earned if not unknown else None,"tier":tier,"criticalBlocked":critical,"categories":categories}
def route_score(route):
    widths=route["viewports"]
    complete=len(widths)==len(POLICY["viewports"])
    critical=any(i["severity"]=="Critical" for i in route["issues"])
    return score({"route_render":bool(widths),"viewport_geometry":all(x["overflow"]<=2 for x in widths) if complete else None,"named_chrome":all(x["unnamed"]==0 for x in widths) if complete else None,"shared_chrome":all(x.get("chrome",False) for x in widths) if complete else None},critical)
if __name__=="__main__":
    assert score({})["score"] is None
    assert score({})["possibleRange"]==[0,100]
    all_pass={key:True for items in RUBRIC.values() for key,_ in items}
    assert score(all_pass)["tier"]=="SSS"
    assert score(all_pass,True)["tier"] is None
    assert score({"route_render":False})["possibleRange"]==[0,95]
    print("Design score: missing evidence, weighting, tier and critical gates verified")

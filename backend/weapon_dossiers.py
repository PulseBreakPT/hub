"""Reviewed GTA Town game-only weapon dossiers, 2026-12-03.
Only exact variant images are linked; missing images remain missing.
"""
import json
import re
ROWS = json.loads(r'''[["kolt-and-associates-556","Kolt & Associates 556","Assault Rifle","Duke",[5,7.5,6.1,5.2,30],"Unique Duke 556 variant obtained as loot in the Stash House operation near Brooks Boatworks, Port Gellhorn.",[["Port Gellhorn · Stash House, east of Brooks Boatworks"]],588,"M4 carbine"],["island-poacher-ff-50","Island Poacher FF-50","Sniper","Fairview Firearms",[8.5,9,8.5,1.4,5],"A distinctive Fairview FF-50 variant with fixed appearance and in-game ratings.",[],null,"Gepard GM6 Lynx"],["firebreak-sm-69","Firebreak SM-69","Sniper","Shrewsbury",[6.8,9.2,9.8,1.7,5],"A unique SM-69 variant available at the hunting supplies shop in Lummox County.",[["Rusty Willis Jr. Hunting Supplies · Lummox County","https://gtatown.com/map?m=lummox-county-building-l1676"]],null,"Remington 700","$3,890"],["gun-nut-sms-01","Gun Nut SMS-01","Sniper","Shrewsbury",[6.8,9.4,9.2,1.9,10],"A unique SMS-01 variant reported at the Gun Nut House in Key Lento.",[["Gun Nut House · Key Lento"]],588],["cruel-huntsmans-sm-69","Cruel Huntsman's SM-69","Sniper","Shrewsbury",[6.8,9.2,9.2,2.3,5],"A distinctive SM-69 variant found near a hunter's cabin in Pelican Valley.",[["Pelican Valley marsh · hunter's cabin"]],588],["fincredible-laird-350","Fincredible Laird 350","Sniper","Fortune & Son",[6.5,9.2,9.4,3.1,6],"A unique Laird 350 variant sold at Guns Aplenty! in Watson Bay.",[["Guns Aplenty! · Watson Bay","https://gtatown.com/map?m=watson-bay-shop-l2406"]],588,null,"$2,000"],["black-eagle-import-kalinga","Black Eagle Import Kalinga .50","Pistol","Fairview Firearms",[7,4.2,5,7.6,7],"A unique Kalinga .50 variant found in a warehouse office safe in Balsero.",[["Black Eagle warehouse · Balsero"]],588,"Desert Eagle"],["kingfishers-akulus","Kingfishers Akulus","Revolver","Scorpio",[7,5.3,6.4,7.2,6],"A unique Akulus variant obtained from the Sunrise RV Park illegal operation.",[["Sunrise RV Park · Mariana County","https://gtatown.com/map?m=sunrise-rv-park"]],588],["baseball-bat","Baseball Bat","Melee","",[],"A wooden melee weapon found in the world rather than sold at Ammu-Nation.",[["Key Lento · warehouse"]],294],["adb-m350","AdB M350","Machine Gun","Armurerie De Belgique",[6.5,3,6.2,3.2,100],"A machine gun available at expanded-stock gun stores after the in-game Gear Up mission.",[["Big Shots · Hamlet"],["Woodhatch · Capri"],["Phil's Ammu-Nation · Southside","https://gtatown.com/map?m=phil-s-ammu-nation"],["Black Eagle · Balsero"],["Iron & Oak · Stockyard"],["Prestige Firearms · Ocean Beach"]],294,"FN Minimi / M249","$10,000"]]''')
def extend_weapon_dossiers(entries, record):
    by_slug = {e["slug"]:e for e in entries}
    for source_slug,title,group,maker,ratings,summary,locations,photo,*extras in ROWS:
        norm=lambda value: re.sub(r"[^a-z0-9]","",value.lower())
        old=next((e for e in entries if e.get("kind")=="weapons" and (norm(e["title"])==norm(title) or norm(e["title"])==norm(source_slug) or e["slug"]==source_slug)),None)
        slug=old["slug"] if old else source_slug
        if slug in by_slug and not old:
            slug="weapon-"+source_slug
        source="https://gtatown.com/garage/weapons/"+source_slug
        facts=[["Class",group]]
        if maker: facts.append(["Manufacturer",maker])
        stats={label+" rating / 10":value for label,value in zip(["Damage","Accuracy","Range","Handling"],ratings[:4])}
        if len(ratings)>4: facts.append(["Magazine capacity",str(ratings[4])])
        if extras and extras[0]: facts.append(["Based on",extras[0]])
        if len(extras)>1 and extras[1]: facts.append(["Price",extras[1]])
        if source_slug not in ("baseball-bat","adb-m350"): facts.append(["Customization","Fixed unique variant"])
        e=record("veiculos-armas",slug,title,summary,"crew",group,"community",path=old["path"] if old and old.get("published") else "/weapons/"+slug,kind="weapons",published=True,retired=False,checked_at="2026-12-03",sources=[source],stats=stats,facts=facts,items=[],manufacturer=maker,weapon_source=source,weapon_locations=[{"description":loc[0],**({"map":loc[1]} if len(loc)>1 else {})} for loc in locations],order=old.get("order",len(entries)) if old else len(entries))
        if photo:
            e["weapon_photo"]={"path":f"https://gtatown.com/img/pc/weapons/{source_slug}-{photo}.webp","source":source,"credit":"Rockstar Games game image via GTA Town"}
        if old: entries[entries.index(old)]=e
        else: entries.append(e)
    return entries

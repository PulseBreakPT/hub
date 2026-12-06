"""Reviewed Story Mode property inventory. Slugs and existing map identities stay stable."""
GTA_BASE = "https://www.gtabase.com"
INDEX = GTA_BASE + "/gta-6/properties/"
# identity, label, region, in-game area, capacity, acquisition, source slug, exact optional map point
PURCHASE = (
 ("mitchel-auto-center", "Mitchell Auto Center", "port-gellhorn", "Historic Route 628, Kelly County", 1, "$5,000", "mitchell-auto-center", "garage-north-gellhorn-hills-ogarage002"),
 ("persistence-road-garage", "Persistence Road Garage", None, "Belville, Leonard County", 1, "$9,500", "persistence-road-garage", "garage-belville-ogarage005"),
 ("7th-avenue-garage", "7th Avenue Garage", "vice-city", "Salton, Vice City", 1, "$15,000", "7th-avenue-garage", "garage-salton-ogarage003"),
 ("store-n-bolt", "Store n’ Bolt", "ambrosia", "Ambrosia, Kelly County", 1, "$16,800", "store-n-bolt", "garage-ambrosia-ogarage009"),
 ("wyatt-motors", "Wyatt Motors", "ambrosia", "Allied Crystal, Ambrosia", 1, "$27,000", "wyatt-motors", "garage-ambrosia-ogarage006"),
 ("vela-rota-driver-garage", "Vela Rota Driver Garage", None, "Capri, Mariana County", 1, "$30,000", "vela-rota-driver-garage", "garage-capri-ogarage004"),
 ("bonita-court-garage", "Bonita Court Garage", "vice-city", "Vice Beach", 1, "$42,500", "bonita-court-garage", "garage-washington-island-ogarage007"),
 ("atlantic-court-garage", "Atlantic Court Garage", "vice-city", "Ocean Beach, Vice Beach", 1, "$50,000", "atlantic-court-garage", "garage-ocean-beach-east-ogarage008"),
)
STORY = (
 ("port-gellhorn-station-garage", "Port Gellhorn Station Garage", "port-gellhorn", "Port Gellhorn, Kelly County", 1, "Finish Daily Driver in Chapter 2.", "port-gellhorn-station-garage", "garage-port-gellhorn-ogarage010"),
 ("thompson-court-garage", "Thompson Court Garage", "vice-city", "Ocean Beach, Vice Beach", 2, "Finish Company Cars in Chapter 4.", "thompson-court-garage", "garage-ocean-beach-west-ogarage011"),
 ("ne-15th-street-garage", "NE 15th Street Garage", "vice-city", "Stockyard, Vice City", 2, "Finish Operation Savage Glory in Chapter 5.", "ne-15th-street-garage", "garage-stockyard-ogarage012"),
 ("pegassi-residences-garage", "Pegassi Residences Garage", "vice-city", "Tequesta Retreat, Vice City", 3, "Finish Operation Savage Glory in Chapter 5.", "pegassi-residences-garage", "garage-tequesta-retreat-ogarage013"),
 ("southside-storage", "Southside Storage", "vice-city", "Salton, Vice City", 1, "Find the five 1010 Murals. The reward also includes the 1010 Cheetah.", "southside-storage", "garage-salton-ogarage017"),
 ("domestic-timbers", "Domestic Timbers", "vice-city", "Balsero, Vice City", 1, "Finish Randy’s Wish List to receive the garage and the Tempesta.", "domestic-timbers", "garage-balsero-ogarage018"),
 ("del-rio-boulevard-garage", "Del Rio Boulevard Garage", "vice-city", "La Perle, Vice City", 1, "In Chapter 3, unlock Vanessa’s laptop at the Vice City safehouse. Open the garage near Auntie’s Place with the in-game code 92665.", "del-rio-boulevard-garage", "garage-la-perle-ogarage016"),
)
EDITION = (
 ("caledonia-boulevard-garage", "Caledonia Boulevard Garage", "vice-city", "Crosstown, Vice City", None, "Reach Chapter 3 with an active GTA+ membership.", "gta-plus-crosstown-garage", "garage-crosstown-ogarage019"),
 ("paradise-garage-property", "Paradise Garage", None, "Watson Bay, Mariana County", None, "Requires Ultimate Edition.", "/properties/gta-6/paradise-garage", None),
 ("shore-court-garage", "Shore Court Garage", "vice-city", "Shore Drive, Ocean Beach", None, "Requires the pre-order bonus.", "/properties/gta-6/shore-court-garage", "garage-ocean-beach-east-ogarage014"),
)
SAFEHOUSE = (
 ("jasons-safehouse", "Jason’s safehouse", "leonida-keys", "Key Lento, Leonida Keys", None, "Available at the start of Chapter 1.", "/properties/gta-6/leonida-keys-safehouse", "safehouse-key-lento-osafehouse001"),
 ("starlet-motel-safehouse", "Starlet Motel Safehouse", "port-gellhorn", "Port Gellhorn, Kelly County", None, "Opens around Overnight Charges and Just Moved In at the start of Chapter 2.", "/properties/gta-6/starlet-motel-safehouse", "safehouse-north-gellhorn-hills-osafehouse003"),
 ("bayside-safehouse", "Bayside Safehouse", "vice-city", "Catalan Boulevard, Bayside", None, "Becomes available with Welcome to Vice City in Chapter 3.", "/properties/gta-6/bayside-safehouse", "safehouse-crosstown-osafehouse002"),
 ("ocean-beach-safehouse", "The Y Hotel", "vice-city", "Ocean Beach, Vice Beach", None, "Becomes available during Ocean Beach in Chapter 4.", "ocean-beach-safehouse", "safehouse-washington-beach-osafehouse005"),
 ("pegassi-towers-residence", "Pegassi Towers Residence", "vice-city", "Tequesta Retreat, Vice City", None, "Becomes available as the couple goes into hiding at the start of Chapter 5.", "pegassi-towers-residence", "safehouse-tequesta-retreat-osafehouse006"),
)


def enrich_properties(entries, record):
    by_id = {entry["slug"]: entry for entry in entries}
    order = max(e.get("order", 0) for e in entries) + 1
    for group, rows in (("Purchasable garages", PURCHASE), ("Unlockable garages", STORY),
                        ("Bonus garages", EDITION), ("Safehouses", SAFEHOUSE)):
        for slug, title, region, location, capacity, unlock, path, pin_slug in rows:
            href = GTA_BASE + path if path.startswith("/") else INDEX + path
            old = by_id.get(slug)
            pin = by_id.get(pin_slug)
            facts = [["Location", location], ["Property type", group]]
            if capacity is not None:
                facts.append(["Vehicle registration slots", str(capacity)])
            if group == "Purchasable garages":
                prior = dict(old.get("facts", [])).get("Reported price") if old else None
                if prior:
                    facts.append(["GTA Town reported range", prior])
                facts.append(["GTA Base reported price", unlock])
                summary = "Purchasable Story Mode garage. The reported price is a reference, not a guarantee of the price in your save."
            else:
                facts.append(["How to unlock", unlock])
                summary = ("A Story Mode safehouse unlocked by progression." if group == "Safehouses"
                           else "An unlockable Story Mode garage. Check the requirement before looking for a purchase option.")
            sources = list(dict.fromkeys([href, *(old.get("sources", []) if old else []),
                                         *([pin["source_map"]["url"]] if pin and pin.get("source_map") else [])]))
            if old:
                assert old["category"] == "propriedades", slug
                if slug == "jasons-safehouse":
                    summary += " Rockstar identifies this as the Keys property Brian lets Jason use."
                    facts += [*old["facts"][:1]]
                old.update(title=title, summary=summary, subtitle=group, sub_group=group,
                           facts=facts, sources=sources, checked_at="2026-12-06")
                item = old
            else:
                canonical = "paradise-garage" if slug == "paradise-garage-property" else slug
                item = record("propriedades", slug, title, summary, "property", group, "community",
                              sources=sources, facts=facts, region=region, published=True, checked_at="2026-12-06",
                              path="/properties/"+canonical, order=order)
                order += 1
                entries.append(item)
            # Bonus terms and mission-specific unlocks remain unverified publisher-side.
            item["verified"] = "community"
            if region:
                item["region"] = region
            if (group == "Safehouses" and slug != "jasons-safehouse") or slug in {
                "del-rio-boulevard-garage", "thompson-court-garage", "ne-15th-street-garage",
                "pegassi-residences-garage", "domestic-timbers",
            }:
                item["spoiler"] = True
            if pin and pin.get("source_map"):
                item["source_map"] = dict(pin["source_map"])
                item["source_area"] = pin.get("source_area")
                item["source_county"] = pin.get("source_county")
    return entries

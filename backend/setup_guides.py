"""Practical introductions for GTA VI console setup and publisher support."""
from mission_guides import add_evidence

SETTINGS = "https://support.rockstargames.com/articles/4jUHNdP22SmaKSF8DWqhXC/how-to-change-grand-theft-auto-vi-settings"
ACCESS = "https://support.rockstargames.com/articles/5g5CmDTne3WcpK7nsWsMR8/grand-theft-auto-vi-accessibility-features"
SPACE = "https://support.rockstargames.com/articles/M6h7B5fJZMwG1dnzQkt4Z/grand-theft-auto-vi-installation-requirements"
INSTALL = "https://support.rockstargames.com/articles/3t8W3cKfObijZuwZuqT2eM/issues-installing-grand-theft-auto-vi"
GPS_FIXES = "rockstar-2026-11-30-interface"
ERRORS = "https://support.rockstargames.com/articles/28kSeQ3zMV0PtXdGOoD8Jo/grand-theft-auto-vi-error-troubleshooting"
PS5 = "https://www.playstation.com/support/games/troubleshoot-downloaded-playstation-game/"
XBOX = "https://support.xbox.com/help/games-apps/troubleshooting/troubleshoot-game-or-app-installation-problems-on-xbox-one"
INSTALL_ID = "install-gta-vi-on-console"
REMOTE_ID = "gta-vi-remote-play-and-cloud"
PLATFORMS = "https://support.rockstargames.com/articles/4QfG4FmZCf5W1gS8jy4UVT/grand-theft-auto-vi-platform-editions-and-versions"
PS_GAME = "https://www.playstation.com/pt-pt/games/grand-theft-auto-vi/"
PS_PORTAL = "https://www.playstation.com/pt-pt/support/hardware/playstation-remote-play-on-psportal/"
PS_PORTAL_DEVICE = "https://www.playstation.com/pt-pt/accessories/playstation-portal-remote-player/"
PS_CLOUD = "https://www.playstation.com/en-us/support/subscriptions/psportal-cloud-game-streaming/"
XBOX_STREAM = "https://news.xbox.com/en-us/2026/11/23/grand-theft-auto-vi-xbox-cloud-and-remote-play/"



def enrich_setup_guides(entries, record):
    public = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired")}

    def update(slug, summary, chapters, sources, refs):
        row = public[slug]
        row.update(summary=summary, setup_sections=chapters, setup_refs=refs)
        add_evidence(row, sources=sources)
        row["checked_at"] = "2026-12-07"
        return row

    controls = update(
        "controls",
        "Choose a GTA VI control scheme on your console, then adjust the actions that are difficult for you. The Hub’s browser shortcuts are separate.",
        [
            ("Choose a controller layout", "Pause the game, go to Settings, then open Control Scheme. Rockstar lists Default, Classic and Left-Handed layouts. Check the on-screen diagram for the current activity: driving, swimming and flying can show different bindings."),
            ("Fine-tune the sticks", "Use Controller settings to change look or aim sensitivity, deadzones and inversion. Test one change at a time in a familiar area so you can tell what helped."),
            ("Reduce repeated or held inputs", "Gameplay accessibility options can change how certain actions register, including fishing and Focus Mode. Simplified minigames are a separate option; start there if the button combinations are the main difficulty."),
            ("Check console-specific feedback", "Rockstar documents adaptive-trigger settings for DualSense on PS5. Vibration and haptic controls are separate; do not assume Xbox offers adaptive-trigger resistance."),
        ], [SETTINGS, ACCESS], ["best-settings", INSTALL_ID],
    )
    controls["items"][2] = "For the game itself, check the selected scheme’s diagrams instead of treating the Hub shortcuts as controller bindings."

    comfort = update(
        "best-settings",
        "Make GTA VI easier to see, hear or control, without relying on a universal preset. These are console options documented by Rockstar, not switches in the Hub.",
        [
            ("Start with text and subtitles", "In the UI settings, increase the size of text or map markers where needed. For dialogue, make subtitle text larger, add a background to separate it from busy scenes, or turn on speaker names."),
            ("If motion or flashes bother you", "Look in Display for motion blur and effect-intensity controls, and in Camera for shake, bobbing and sway. High-contrast shaders can separate important figures from the environment. Rockstar also documents an option that replaces a bright flashbang effect with a dark one."),
            ("Make route cues easier to notice", "Use the visual GPS turn indicator, spoken directions or a tone. The UI also offers adjustments for colour perception, including a separate visual aid for Focus Trails."),
            ("Adjust the audio to suit your setup", "The Audio settings include mono output, separate volume controls and a way to reduce ringing effects. Rockstar lists narration for most menus and descriptions for cinematic content, and notes that these two toggle settings are available only in English."),
            ("If an interaction is the barrier", "Try the input assistance and simplified minigame options in Gameplay. If driving itself is the difficulty, Rockstar documents Auto Drive through the cinematic camera and a less restrictive setting for more driving situations."),
            ("Restore or try another setting", "Open Settings from the pause menu whenever you want to make a change. If a change does not help, use the restore choices shown at the bottom of the settings screen."),
        ], [SETTINGS, ACCESS], ["controls", INSTALL_ID],
    )
    comfort["items"][2] = "For a more compact reading experience on the Hub, open a text-based index such as missions or trophies."

    update(
        "troubleshooting-checklist",
        public["troubleshooting-checklist"]["summary"],
        [
            ("Separate an install problem from a game error", "If the download or installation fails, start with the console-specific instructions in the installation guide. If the game starts and displays an error, use the platform error lookup linked by Rockstar instead."),
        ], [INSTALL, ERRORS], [INSTALL_ID],
    )

    # Link the two player-facing routes to the specific publisher changelog
    # already in the HUB, not to a duplicate patch article.
    if GPS_FIXES in public:
        patch = public[GPS_FIXES]
        comfort["setup_sections"].append((
            "When route guidance is wrong, not just hard to read",
            "A larger minimap can make a route easier to follow, but it does not correct a wrong destination. "
            "Check the selected waypoint in the game and repeat a short route. If the voice calls the turn too "
            "early or the line still does not appear, use the map and interface patch notes below before "
            "resetting your accessibility settings.",
        ))
        comfort["setup_refs"].append(GPS_FIXES)
        add_evidence(comfort, sources=patch["sources"])
        troubleshooting = public["troubleshooting-checklist"]
        troubleshooting["setup_sections"].append((
            "Check a bad GPS cue without resetting everything",
            "Rockstar's November 30 notes address early spoken directions, incorrect destinations and a missing "
            "minimap route line. Check that the console has the update, then retry with a newly selected waypoint. "
            "If the issue persists, note whether the destination, route line or spoken cue is wrong when reporting it.",
        ))
        troubleshooting["setup_refs"].extend(["best-settings", GPS_FIXES])
        add_evidence(troubleshooting, sources=patch["sources"])

    assert INSTALL_ID not in {e["slug"] for e in entries}
    entries.append(record(
        "guias", INSTALL_ID, "Install GTA VI on PS5 or Xbox",
        "Check storage before downloading GTA VI and find official help for an installation that will not finish. An install error and a crash after launch are different problems.",
        "guide", "Console setup", "official", path="/guides/" + INSTALL_ID,
        published=True, spoiler=False, order=1394, checked_at="2026-12-07",
        sources=[SPACE, INSTALL, ERRORS, PS5, XBOX],
        setup_sections=[
            ("Check free space before downloading", "Rockstar lists up to 212 GB of available console space, depending on the device. That is a storage allowance, not a promise that both versions use the same amount or that you must download 212 GB."),
            ("If the installation stops", "Use the PlayStation 5 or Xbox Series X|S instructions linked below. Start by noting the exact error code and whether it happens while downloading or when the console tries to install."),
            ("If the game installs but will not play", "Use the platform’s error-code guide linked from Rockstar’s troubleshooting page. The Hub’s Bugs & fixes page is a separate reference for issues that Rockstar has already addressed in a game update."),
        ],
        setup_refs=["troubleshooting-checklist", "best-settings", "controls"],
    ))
    for key in ("best-settings", "troubleshooting-checklist"):
        row = public[key]
        row["setup_refs"] = [*row["setup_refs"], REMOTE_ID]
        add_evidence(row, sources=[PLATFORMS, PS_PORTAL, XBOX_STREAM])
        row["checked_at"] = "2026-12-07"
    install = entries[-1]
    assert install["slug"] == INSTALL_ID
    install["setup_refs"].append(REMOTE_ID)
    install["setup_sections"].append((
        "Not installing locally?",
        "Remote Play still needs the game installed on the console you connect to. Cloud streaming runs the game on the provider’s hardware and is a separate option; check the platform-specific guide first.",
    ))
    add_evidence(install, sources=[PLATFORMS, PS_GAME, XBOX_STREAM])
    install["checked_at"] = "2026-12-07"
    assert REMOTE_ID not in {e["slug"] for e in entries}
    entries.append(record(
        "guias", REMOTE_ID, "Play GTA VI on PlayStation Portal, Remote Play or the cloud",
        "Your own PS5 or Xbox Series X|S can stream GTA VI to another device. Cloud streaming is different: it runs on the provider’s hardware, with separate access requirements.",
        "guide", "Console setup", "official", path="/guides/" + REMOTE_ID, published=True, order=1394,
        spoiler=False, checked_at="2026-12-07",
        sources=[PLATFORMS, PS_GAME, PS_PORTAL, PS_PORTAL_DEVICE, PS_CLOUD, XBOX_STREAM],
        dossier_subject_still="gta-vi-cloud-xbox-wire", setup_label="Choose how to stream",
        setup_sections=[
            ("PlayStation Portal connected to your PS5", "Install GTA VI on your PS5. In Settings → System → Remote Play, enable Remote Play, then use the same PlayStation account on the Portal. To connect in rest mode, enable internet access and network wake in the PS5’s rest-mode settings. PlayStation Plus is not required for Remote Play itself."),
            ("PlayStation Cloud Streaming without your PS5", "PlayStation’s Portuguese GTA VI listing confirms cloud streaming on PS5 and PS Portal with PlayStation Plus Premium. Open the Cloud Streaming tab on a supported account and look for the eligible digital game. Check that the eligible digital game is listed for the account you are using. The Portal is a streaming device, not a local install target."),
            ("Xbox cloud on Xbox One or Series X|S", "Xbox Wire confirms cloud play from Xbox One as well as Series X|S; that is not an Xbox One installation. Sign in with an eligible Game Pass plan and a GTA VI copy from the Xbox Store, then open the owned game’s listing and choose Play With Cloud. Cloud sessions use Series S graphics settings. The Xbox screenshot is an example, not a price quote or a playtime allowance for every account."),
            ("Xbox Remote Play from your own Series X|S", "Install GTA VI on your Series X or S, enable remote features under Devices & connections in Xbox Settings, then connect to that console. Xbox Wire documents play.xbox.com/remoteplay for phones and the Xbox app for PC or ROG Ally. Run Test remote play on the console before relying on it away from home."),
            ("If streaming looks worse than playing on the TV", "For Remote Play, start by testing on your home network. Try Ethernet for the console if possible and reduce other heavy network traffic. If only cloud streaming fails, check the service, region and account eligibility before changing the console’s install."),
        ], setup_refs=[INSTALL_ID, "best-settings", "troubleshooting-checklist"],
    ))
    return entries

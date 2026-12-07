"""Practical introductions for GTA VI console setup and publisher support."""
from mission_guides import add_evidence

SETTINGS = "https://support.rockstargames.com/articles/4jUHNdP22SmaKSF8DWqhXC/how-to-change-grand-theft-auto-vi-settings"
ACCESS = "https://support.rockstargames.com/articles/5g5CmDTne3WcpK7nsWsMR8/grand-theft-auto-vi-accessibility-features"
SPACE = "https://support.rockstargames.com/articles/M6h7B5fJZMwG1dnzQkt4Z/grand-theft-auto-vi-installation-requirements"
INSTALL = "https://support.rockstargames.com/articles/3t8W3cKfObijZuwZuqT2eM/issues-installing-grand-theft-auto-vi"
ERRORS = "https://support.rockstargames.com/articles/28kSeQ3zMV0PtXdGOoD8Jo/grand-theft-auto-vi-error-troubleshooting"
PS5 = "https://www.playstation.com/support/games/troubleshoot-downloaded-playstation-game/"
XBOX = "https://support.xbox.com/help/games-apps/troubleshooting/troubleshoot-game-or-app-installation-problems-on-xbox-one"
INSTALL_ID = "install-gta-vi-on-console"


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
    return entries

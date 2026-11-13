#!/usr/bin/env python3
"""Generates the declarativeNetRequest rulesets in rules/.

  rules/sounds.json       - all chess.com sounds except check -> lichess sounds
  rules/check-<name>.json - one ruleset per check sound choice; background.js enables
                            at most one of them (choice "chesscom" = none, chess.com's own sound plays)

Chrome compiles every regexFilter with RE2 and drops rules over 2KB of compiled memory,
so each rule matches a single sound name with a short pattern, and hosts are restricted
via requestDomains instead of the regex.

The ruleset ids must match manifest.json (declarative_net_request.rule_resources).
"""
import json
import pathlib

RULES_DIR = pathlib.Path(__file__).resolve().parent.parent / "rules"

# chess.com sound name -> lichess file in assets/sounds/
MAPPING = {
    "Move.mp3": ["move-self", "move-opponent", "castle", "promote"],
    "Capture.mp3": ["capture"],
    "GenericNotify.mp3": [
        "notify", "game-start", "game-end", "game-win", "game-win-long",
        "game-lose", "game-lose-long", "game-draw", "draw-offer",
    ],
    "LowTime.mp3": ["tenseconds"],
    "Silence.mp3": ["premove", "illegal"],  # lichess plays nothing for these
}

CHECK_NAMES = ["move-check", "move-self-check", "move-opponent-check"]

# Check sound choices (lichess "standard" has no check sound of its own):
#   robot - lichess "robot" set check (that set uses standard sounds for everything else)
#   sfx   - lichess "sfx" set check
#   move  - same as a normal move, exactly like lichess standard
CHECK_SOUNDS = {"robot": "Check-robot.mp3", "sfx": "Check-sfx.mp3", "move": "Move.mp3"}

# Matches e.g. .../sounds/_MP3_/default/move-self.mp3
#          and .../sounds/game-actions/move-self-618f465.mp3
PATTERN = r"/sounds/.*/{name}(-[0-9a-f]{{7}})?\.(mp3|ogg|webm|wav)"


def ruleset(mapping):
    rules = []
    for target, names in mapping.items():
        for name in names:
            rules.append({
                "id": len(rules) + 1,
                "priority": 1,
                "action": {"type": "redirect", "redirect": {"extensionPath": f"/assets/sounds/{target}"}},
                "condition": {
                    "regexFilter": PATTERN.format(name=name),
                    "requestDomains": ["chess.com", "chesscomfiles.com"],
                    "resourceTypes": ["media", "xmlhttprequest", "other"],
                },
            })
    return rules


def write(name, rules):
    path = RULES_DIR / f"{name}.json"
    path.write_text(json.dumps(rules, indent=2) + "\n")
    print(f"wrote {len(rules):2} rules to {path.relative_to(RULES_DIR.parent)}")


if __name__ == "__main__":
    RULES_DIR.mkdir(exist_ok=True)
    write("sounds", ruleset(MAPPING))
    for choice, target in CHECK_SOUNDS.items():
        write(f"check-{choice}", ruleset({target: CHECK_NAMES}))

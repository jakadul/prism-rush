"""Takes the repository's screenshots from the running game: python3 tools/take_shots.py [port]

Each scene is the real game, played by the autopilot in game/src/bot.js up to a moment worth keeping
(see game/src/shots.js). Start `node serve.ts` first. Names sort so the play scene is the cover.
"""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

PORT = sys.argv[1] if len(sys.argv) > 1 else "8080"
OUT = Path(__file__).resolve().parent.parent / "screenshots"
SCENES = [
    ("1-play.jpg", "play", 12),
    ("2-boss.jpg", "boss", 5),
    ("3-gameover.jpg", "over", 3),
    ("4-title.jpg", "title", 1),
]

OUT.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 960, "height": 600})
    page.on("pageerror", lambda e: print("PAGE ERROR", e))
    page.on("console", lambda m: print("console", m.type, m.text) if m.type == "error" else None)
    for name, scene, seed in SCENES:
        page.goto(f"http://localhost:{PORT}/?shot={scene}&seed={seed}")
        page.wait_for_function("window.__shotReady === true", timeout=120000)
        page.locator("#game").screenshot(path=str(OUT / name), type="jpeg", quality=82)
        print("saved", name)
    browser.close()

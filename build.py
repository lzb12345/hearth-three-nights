"""Build the self-contained game used by the static website."""
import argparse
import base64
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
GAME = ROOT / "game"
OUTPUT = ROOT / "site" / "play" / "index.html"


def read(relative):
    return (GAME / relative).read_text(encoding="utf-8-sig")


def image(name):
    raw = (GAME / "assets" / name).read_bytes()
    return "data:image/png;base64," + base64.b64encode(raw).decode("ascii")


def render():
    data = {
        "rooms": json.loads(read("lib/rooms.json")),
        "map": image("户型手绘底图.png"),
        "hero": image("室内设计师_四向行走.png"),
    }
    libraries = (
        "lib/fixtures.js", "lib/room-scenes.js", "lib/room-walk-space.js",
        "lib/story-art.js", "lib/fixture-art.js", "lib/room-walk-art.js",
        "lib/ending-art.js", "rules.js", "hearth-art.js", "stage-ui.js", "editor.js",
    )
    story = ("home.js", "game.js", "workbench.js", "furnish.js", "notebook.js", "progress.js", "play.js")
    scripts = [
        *map(read, libraries), "(()=>{'use strict';",
        "const ASSETS=" + json.dumps(data, ensure_ascii=False) + ";",
        *map(read, story), "})();",
    ]
    replacements = {
        "/*__STAGE_CSS__*/": "\n".join(map(read, ("stage.css", "paper.css", "editor.css"))),
        "/*__STAGE_JS__*/": "\n".join(scripts).replace("</script", r"<\/script"),
    }
    page = read("stage.html")
    for marker, source in replacements.items():
        if page.count(marker) != 1:
            raise ValueError(f"Expected one template marker {marker}")
        page = page.replace(marker, source)
    # The release candidate used CRLF. Emit the same bytes on every OS.
    return page.replace("\n", "\r\n").encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verify the checked-in release without changing it.")
    args = parser.parse_args()
    data = render()
    if args.check:
        if not OUTPUT.is_file() or OUTPUT.read_bytes() != data:
            parser.exit(1, "Published game differs from its sources. Run python build.py.\n")
    else:
        OUTPUT.parent.mkdir(parents=True, exist_ok=True)
        OUTPUT.write_bytes(data)
    print(f"{OUTPUT.relative_to(ROOT)}  {len(data)} bytes  SHA256 {hashlib.sha256(data).hexdigest()}")


if __name__ == "__main__":
    main()

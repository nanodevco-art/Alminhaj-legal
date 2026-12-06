"""Builds the public HTML pages from the Markdown sources.

Run from the repository root:  python tool/build_html.py

Each page gets its own direction (Arabic pages are right-to-left), a viewport
tag for phones, and a small stylesheet, so the pages look the same in a
browser and inside the app.
"""

from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parent.parent

PAGES = [
    "PRIVACY_POLICY",
    "TERMS_AND_CONDITIONS",
]
LANGUAGES = {"ar": "rtl", "en": "ltr"}

STYLE = """
body { margin: 0; padding: 20px 18px 40px; background: #fff; color: #1d1d1f;
       font-family: "Noto Naskh Arabic", "Noto Sans Arabic", "Segoe UI", Roboto, sans-serif;
       font-size: 17px; line-height: 1.9; }
main { max-width: 760px; margin: 0 auto; }
h1 { font-size: 1.6em; line-height: 1.5; margin: 0.6em 0 0.4em; }
h2 { font-size: 1.25em; margin-top: 1.6em; border-bottom: 1px solid #e5e5ea; padding-bottom: 0.2em; }
p, li { margin: 0.5em 0; }
ul { padding-inline-start: 1.4em; }
a { color: #0a6e4f; word-break: break-all; }
hr { border: 0; border-top: 1px solid #e5e5ea; margin: 1.2em 0; }
"""


def render(name: str, lang: str, direction: str) -> str:
    source = (ROOT / f"{name}.{lang}.md").read_text(encoding="utf-8")
    body = markdown.markdown(source, extensions=["extra"])
    title = source.splitlines()[0].lstrip("# ").strip()
    return f"""<!DOCTYPE html>
<html lang="{lang}" dir="{direction}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<style>{STYLE}</style>
</head>
<body>
<main>
{body}
</main>
</body>
</html>
"""


def main() -> None:
    for name in PAGES:
        for lang, direction in LANGUAGES.items():
            html = render(name, lang, direction)
            out = ROOT / f"{name}.{lang}.html"
            out.write_text(html, encoding="utf-8", newline="\n")
            print("wrote", out.name)


if __name__ == "__main__":
    main()

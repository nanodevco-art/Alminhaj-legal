"""Writes version.json: a fingerprint of the four legal HTML pages.

The app reads this file to know when to download a new set of pages.
Run it after build_html.py, then publish the changed files.
"""
import hashlib
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = [
    "PRIVACY_POLICY.ar.html",
    "PRIVACY_POLICY.en.html",
    "TERMS_AND_CONDITIONS.ar.html",
    "TERMS_AND_CONDITIONS.en.html",
]

digest = hashlib.sha256()
for name in PAGES:
    digest.update(name.encode("utf-8"))
    digest.update((ROOT / name).read_bytes())
version = digest.hexdigest()[:16]
(ROOT / "version.json").write_text(json.dumps({"version": version}), encoding="utf-8")
print("version", version)

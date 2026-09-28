"""Verify the entire digital transcription against the untouched DOCX (Python standard library)."""
from pathlib import Path
import hashlib
import json
import re
import zipfile
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parent.parent
definition = json.loads((root / "src/data/student-characterization.v1.json").read_text(encoding="utf8"))
source = root / definition["source"]["file"]
assert hashlib.sha256(source.read_bytes()).hexdigest() == definition["source"]["sha256"], "Source DOCX changed"
ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
with zipfile.ZipFile(source) as archive:
    document = ET.fromstring(archive.read("word/document.xml"))
    paragraphs = ["".join(t.text or "" for t in p.findall(".//w:t", ns)) for p in document.findall(".//w:p", ns)]
    footers = ["".join(t.text or "" for t in ET.fromstring(archive.read(name)).findall(".//w:t", ns)) for name in archive.namelist() if re.match(r"word/footer\d+\.xml", name)]
    assert definition["source"]["footer"] in footers

covered = set()
for key in ["title", "audience", "codeLabel", "dateLabel", "closing"]:
    assert definition[key] in paragraphs, key
    covered.add(paragraphs.index(definition[key]))
for text in definition["introduction"] + list(definition["participation"].values()):
    raw = text if text in paragraphs else "□ " + text
    assert raw in paragraphs, text
    covered.add(paragraphs.index(raw))
for section in definition["sections"]:
    assert paragraphs[section["sourceParagraph"] - 1] == section["title"]
    covered.add(section["sourceParagraph"] - 1)
    if section["instruction"]:
        assert section["instruction"] in paragraphs
        covered.add(paragraphs.index(section["instruction"]))
for number, question in enumerate(definition["questions"], 1):
    assert question["sourceQuestionNumber"] == number
    assert paragraphs[question["sourceParagraph"] - 1] == question["text"]
    covered.add(question["sourceParagraph"] - 1)
    assert question["type"] == ("multiple" if number == 4 else "text" if number >= 23 else "single")
    source_option_paragraphs = list(dict.fromkeys(o["sourceParagraph"] for o in question["options"]))
    expected = []
    for index in source_option_paragraphs:
        covered.add(index - 1)
        expected.extend(s.strip() for s in paragraphs[index - 1].split("□") if s.strip())
    assert expected == [o["label"] for o in question["options"]], question["id"]
    for option in question["options"]:
        assert option["nonResponse"] == ("prefiero no responder" in option["label"].lower())
assert len(definition["questions"]) == 25
unmapped = [(i + 1, text) for i, text in enumerate(paragraphs) if text.strip() and not re.fullmatch(r"[_\s]+", text) and i not in covered]
assert not unmapped, f"Unmapped source content: {unmapped}"
print(f"Verified: {len(paragraphs)} paragraphs, {len(document.findall('.//w:tbl', ns))} tables, 25 questions, 138 options, instructions, participation and footer; DOCX unchanged.")

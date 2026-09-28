"""Check every substantive paragraph of the family source; never modify the DOCX."""
from pathlib import Path
import hashlib
import json
import re
import zipfile
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parent.parent
definition = json.loads((root / "src/data/family-characterization.v1.json").read_text(encoding="utf8"))
source = root / definition["source"]["file"]
expected_hash = "cbcd8b66323172fb2cdc2181a9f3ee94e6ee3cf69897219d399bbc6f46d63388"
assert hashlib.sha256(source.read_bytes()).hexdigest() == definition["source"]["sha256"] == expected_hash
ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
with zipfile.ZipFile(source) as archive:
    document = ET.fromstring(archive.read("word/document.xml"))
    paragraphs = ["".join(t.text or "" for t in p.findall(".//w:t", ns)) for p in document.findall(".//w:p", ns)]
    for name in archive.namelist():
        if re.match(r"word/(header|footer|footnotes|endnotes).*\.xml$", name):
            content = "".join(t.text or "" for t in ET.fromstring(archive.read(name)).findall(".//w:t", ns))
            assert not content.strip() or content == definition["source"]["footer"], f"Unmapped content: {name}"
assert len(paragraphs) == 144
assert len(document.findall(".//w:tbl", ns)) == 21
assert definition["participation"] is None and definition["closing"] is None
covered = set()
for key in ["title", "audience", "codeLabel", "dateLabel"]:
    assert definition[key] in paragraphs
    covered.add(paragraphs.index(definition[key]))
for text in definition["introduction"]:
    assert text in paragraphs
    covered.add(paragraphs.index(text))
assert [s["id"] for s in definition["sections"]] == list("ABCD")
for section in definition["sections"]:
    assert paragraphs[section["sourceParagraph"] - 1] == section["title"]
    covered.add(section["sourceParagraph"] - 1)
    if section["instruction"]:
        assert section["instruction"] in paragraphs
        covered.add(paragraphs.index(section["instruction"]))
for number, question in enumerate(definition["questions"], 1):
    assert question["sourceQuestionNumber"] == number and question["id"] == f"q{number:02}"
    assert paragraphs[question["sourceParagraph"] - 1] == question["text"]
    covered.add(question["sourceParagraph"] - 1)
    assert question["type"] == ("multiple" if number in (2, 5, 23) else "text" if number >= 24 else "single")
    assert question["sectionId"] == ("A" if number <= 6 else "B" if number <= 14 else "C" if number <= 22 else "D")
    expected = []
    for index in dict.fromkeys(o["sourceParagraph"] for o in question["options"]):
        covered.add(index - 1)
        expected.extend(s.strip() for s in paragraphs[index - 1].split("□") if s.strip())
    assert expected == [o["label"] for o in question["options"]], question["id"]
    for index, option in enumerate(question["options"], 1):
        assert option["id"] == f"{question['id']}_o{index:02}"
        assert option["allowsText"] == ("___" in option["label"])
        # The combined uncertainty/reservation option is preserved as an explicit category.
        assert option["nonResponse"] == option["label"].lower().startswith("prefiero no responder")
assert len(definition["questions"]) == 25
assert sum(len(q["options"]) for q in definition["questions"]) == 149
unmapped = [(i + 1, text) for i, text in enumerate(paragraphs) if text.strip() and not re.fullmatch(r"[_\s]+", text) and i not in covered]
assert not unmapped, f"Unmapped source content: {unmapped}"
print("Verified family survey: 144 paragraphs, 21 tables, 25 questions, 149 options, instructions and footer; DOCX unchanged.")

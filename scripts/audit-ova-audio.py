"""Read-only audio inventory, including archived sources. Run from repository root."""
import hashlib
import json
from pathlib import Path
import subprocess
import zipfile

root = Path(__file__).resolve().parents[1]
paths = subprocess.check_output(["rg", "--files", "public", "docs", "src"], cwd=root).decode("utf-8").splitlines()
extensions = {".mp3", ".wav", ".ogg", ".m4a", ".aac", ".flac", ".webm"}
loose = []
archives = []
for relative in paths:
    file = root / relative
    if file.suffix.lower() in extensions:
        loose.append({"path": file.relative_to(root).as_posix(), "bytes": file.stat().st_size})
    if file.suffix.lower() != ".zip":
        continue
    with zipfile.ZipFile(file) as archive:
        audio = [entry for entry in archive.infolist() if Path(entry.filename).suffix.lower() in extensions]
        if not audio:
            continue
        entries = []
        for entry in audio:
            item = {"path": entry.filename, "bytes": entry.file_size}
            marker = "/01_LISTO_PARA_CODEX/"
            if marker in entry.filename:
                public_path = root / entry.filename.split(marker, 1)[1]
                item["matchesInstalled"] = public_path.exists() and hashlib.sha256(archive.read(entry)).digest() == hashlib.sha256(public_path.read_bytes()).digest()
            entries.append(item)
        archives.append({"archive": file.relative_to(root).as_posix(), "entries": entries})
print(json.dumps({"loose": loose, "archives": archives}, ensure_ascii=True, indent=2))

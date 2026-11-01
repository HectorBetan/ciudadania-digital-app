"""Auditable, idempotent import of supplied packages; never modifies originals.

Run extract PHASE, read its instructions, then install PHASE (00..06 or audio).
Only the explicit public subtree is installed. References/backups stay in staging.
"""
import hashlib
import json
import pathlib
import re
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'docs/guardianes-digitales'
REPORT = SOURCE / 'INTEGRACION_GENERAL'
STAGING = ROOT / '.guardianes-staging'

def sha(data):
    return hashlib.sha256(data).hexdigest()

def run(action, phase):
    assert phase in ['00', '01', '02', '03', '04', '05', '06', 'audio']
    pattern = '*AUDIO*.zip' if phase == 'audio' else f'*Fase{phase}*.zip'
    packages = list(SOURCE.glob(pattern))
    assert len(packages) == 1, packages
    package = packages[0]
    destination = (STAGING / f'phase{phase}').resolve()
    with zipfile.ZipFile(package) as archive:
        for entry in archive.infolist():
            target = (destination / entry.filename).resolve()
            assert target.is_relative_to(destination), entry.filename
            assert not re.match(r'^[A-Za-z]:', entry.filename)
            assert (entry.external_attr >> 16) & 0o170000 != 0o120000, entry.filename
        assert archive.testzip() is None, 'ZIP CRC mismatch'
        if action == 'extract':
            archive.extractall(destination)
            print(f'{phase}: CRC and paths OK; extracted {len(archive.infolist())} entries to {destination}')
            return
        assert action == 'install' and destination.exists()
        installed = []
        for entry in archive.infolist():
            marker = '02_STAGING_WEBP_NO_AUTOINSTALAR/public/' if phase == '00' else ('01_LISTO_PARA_CODEX/public/' if phase == 'audio' else '01_RECURSOS_PARA_CODEX/public/')
            if marker not in entry.filename or entry.is_dir():
                continue
            relative = entry.filename.split(marker, 1)[1]
            assert relative.startswith('ova/assets/')
            if phase == '00':
                assert pathlib.Path(relative).stem in ['global_logo', 'global_mapa', 'global_mascota', 'global_personajes']
            content = (destination / entry.filename).read_bytes()
            assert content == archive.read(entry), 'Staging differs from original'
            target = ROOT / 'public' / relative
            if target.exists():
                assert target.read_bytes() == content, f'Refusing to overwrite changed asset {target}'
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(content)
            installed.append({'id': target.stem, 'url': '/' + relative, 'source': entry.filename, 'sha256': sha(content), 'bytes': len(content)})
        assert installed
        if phase == 'audio':
            assert len(installed) == 24 and all(item['url'].endswith('.mp3') for item in installed)
        REPORT.mkdir(parents=True, exist_ok=True)
        report = {'phase': phase, 'package': package.name, 'sha256': sha(package.read_bytes()), 'crc': 'verified', 'safePaths': True, 'files': installed}
        (REPORT / f'paquete-{phase}.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        media = {}
        for path in sorted(REPORT.glob('paquete-*.json')):
            for item in json.loads(path.read_text(encoding='utf-8'))['files']:
                media[item['id']] = {'url': item['url'], 'sha256': item['sha256'], 'bytes': item['bytes'], 'package': path.stem}
        (ROOT / 'src/lib/ova/media.generated.json').write_text(json.dumps(media, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        print(f'{phase}: installed and verified {len(installed)} files ({sum(x["bytes"] for x in installed)} bytes)')

if __name__ == '__main__':
    run(*sys.argv[1:])

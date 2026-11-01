"""Verify supplied hashes and describe all 132 canonical resources honestly."""
import hashlib
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
STAGING = ROOT / '.guardianes-staging'
REPORT = ROOT / 'docs/guardianes-digitales/INTEGRACION_GENERAL'
sha = lambda path: hashlib.sha256(path.read_bytes()).hexdigest()

def write(name, data):
    (REPORT / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

checks = []
for path in STAGING.rglob('*'):
    if not path.is_file() or not ('SHA256' in path.name or 'INTEGRIDAD' in path.name):
        continue
    if path.suffix == '.txt':
        entries = [(match[2], match[1]) for line in path.read_text(encoding='utf-8').splitlines() if (match := re.match(r'^([a-f0-9]{64})  (.+)$', line))]
    else:
        data = json.loads(path.read_text(encoding='utf-8'))
        entries = list(data.items()) if isinstance(data, dict) else [(item.get('path', item.get('ruta', item.get('archivo'))), item['sha256']) for item in data]
    checked, absent, mismatches = 0, [], []
    for name, expected in entries:
        target = path.parent.parent / name
        if target.is_file():
            checked += 1
            if sha(target) != expected:
                mismatches.append(name)
        else:
            absent.append(name)
    checks.append({'manifest': path.relative_to(ROOT).as_posix(), 'checked': checked, 'absentInLightPackage': absent, 'mismatches': mismatches})
write('VERIFICACION_HASHES_ORIGINALES.json', checks)
assert not any(row['mismatches'] for row in checks), 'Source hash mismatch'

master = json.loads((ROOT / 'docs/GUARDIANES_DIGITALES_CODEX_JUEGO_OVA/OVA_MAESTRO_6_SESIONES_DUA_ADDIE_V5.json').read_text(encoding='utf-8'))
media = json.loads((ROOT / 'src/lib/ova/media.generated.json').read_text(encoding='utf-8'))
implementations = {
    'global_iconos': 'src/components/ova/OvaWorld.tsx',
    'global_progreso': 'src/components/ova/OvaWorld.tsx',
    'global_sfx_click': 'src/lib/ova/effects.ts',
    'global_sfx_decision': 'src/lib/ova/effects.ts',
    'global_accessibility': 'src/components/ova/OvaPlayer.tsx',
    'global_tipografia_lectura': 'src/components/ova/ova.css',
    'global_subtitulos': 'src/components/ova/OvaNarration.tsx',
    'global_lectura_facil': 'src/lib/ova/reading.ts',
    'global_low_motion': 'src/components/ova/ova.css',
    'global_narrative_safety': 'src/components/ova/OvaPlayer.tsx',
    'global_modo_grupal': 'src/components/ova/OvaPlayer.tsx',
    'global_byn_print': 'src/components/ova/OvaPrint.tsx',
}
suffixes = {
    'route': 'src/components/ova/OvaLab.tsx', 'cards': 'src/lib/ova/games.ts',
    'game': 'src/components/ova/OvaWorkshop.tsx', 'branches': 'src/lib/ova/catalog.ts',
    'feedback': 'src/components/ova/OvaLab.tsx', 'worksheet': 'src/components/ova/OvaPrint.tsx',
    'teacher': 'src/components/ova/OvaPrint.tsx', 'badge': 'src/components/ova/OvaPlayer.tsx',
    'transcript': 'src/lib/ova/transcripts.generated.json', 'easyread': 'src/lib/ova/reading.ts',
    'accesscards': 'src/components/ova/OvaPrint.tsx',
}
resources = []
for resource in master['catalogo_recursos']['elementos']:
    identifier = resource['asset_id']
    entry = {'id': identifier, 'title': resource['titulo'], 'review': 'Revisión docente pendiente', 'files': []}
    if identifier in media:
        entry.update(status='proporcionado_integrado', files=[media[identifier]])
        if identifier in ['global_mascota', 'global_personajes'] or identifier.endswith('_portraits'):
            entry['usage'] = 'Hoja de identidad / apoyo contextual; no sprite ni animación'
    elif identifier.endswith(('_intro_audio', '_case_audio')):
        variants = [media[f'{identifier}_{voice}'] for voice in ['masculina', 'femenina']]
        entry.update(status='proporcionado_integrado', files=variants, implementation='src/components/ova/OvaNarration.tsx', review='Escucha humana de cortes y pronunciación pendiente')
    elif identifier in ['global_ambient', 'global_intro_voice'] or identifier.endswith('_motion'):
        entry.update(status='pendiente_de_contenido_opcional', usage='No suministrado; no se simula archivo ni impide jugar')
    else:
        implementation = implementations.get(identifier) or suffixes.get(identifier[4:])
        assert implementation and (ROOT / implementation).is_file(), identifier
        entry.update(status='implementado_o_reutilizado', implementation=implementation)
        if identifier.endswith(('_worksheet', '_teacher', '_accesscards')):
            kind = 'secuencia_docente' if identifier.endswith('_teacher') else 'fichas_laboratorio' if identifier.endswith('_accesscards') else 'cuaderno_estudiante'
            entry['route'] = f'/ova/imprimir/{identifier[:3].upper()}?tipo={kind}'
            entry['usage'] = 'HTML imprimible; PDF mediante diálogo del navegador. No archivo PDF ficticio.'
        if identifier.endswith('_badge'):
            entry['usage'] = 'Insignia HTML de misión completada; reconoce participación, no elección moral'
    resources.append(entry)
assert len(resources) == 132
for item in media.values():
    target = ROOT / 'public' / item['url'].lstrip('/')
    assert target.is_file() and sha(target) == item['sha256'], item['url']
write('MANIFIESTO_RECURSOS_INTEGRADOS.json', {'version': 'guardianes-2026-10-31-v11', 'canonicalCount': 132, 'physicalFileCount': len(media), 'resources': resources, 'auxiliaryFiles': [dict(id=key, **value) for key, value in media.items() if key not in {r['id'] for r in resources}]})
print(f'{sum(row["checked"] for row in checks)} source hashes verified; {len(media)} installed files; 132 canonical resources accounted for.')

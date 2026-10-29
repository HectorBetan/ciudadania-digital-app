#!/usr/bin/env python3
"""Auditor estructural de entrada sin dependencia externa. Ejecutar python scripts/validar_paquete.py"""
from pathlib import Path
from collections import Counter
import json
ROOT=Path(__file__).resolve().parents[1]
m=json.loads((ROOT/'OVA_MAESTRO_6_SESIONES_DUA_ADDIE_V5.json').read_text(encoding='utf8'))
assert len(m['sesiones'])==6, 'Deben ser seis misiones'
assert m['catalogo_recursos']['total']==132, 'No alterar manifiesto multimodal'
assert len(set(x['asset_id'] for x in m['catalogo_recursos']['elementos']))==132
assert len(m['printing_v4']['print_assets'])==36
assert len(set(z['print_asset_id'] for z in m['printing_v4']['print_assets']))==36
assert all(s['fuente_integra_sin_modificacion']['sesion']['numero']==i for i,s in enumerate(m['sesiones'],1))
for i,s in enumerate(m['sesiones'],1):
    src=s['fuente_integra_sin_modificacion']['sesion']
    assert src['titulo']==s['titulo_original']
    assert src['duracion_minutos']==60
    assert len(s['secuencia_original'])==7
    assert sum(item['duracion_minutos'] for item in s['secuencia_original'])==60
    assert s['dilema_original']['texto']==(src.get('dilema') or src.get('caso_integrador'))['texto']
    assert len(s['sistema_imprimible_v4']['moments'])==7
    assert len(s['sistema_imprimible_v4']['print_assets'])==6
    assert len(s['experiencia_interactiva_propuesta']['mapeo_dua_7_momentos'])==7
    d=ROOT/'ejemplos_imprimibles'/f'sesion-{i:02d}'
    for name in ('secuencia_docente','cuaderno_estudiante','relato','tarjetas_consecuencias','fichas_laboratorio','registro_docente'):
        file=d/(name+'.html')
        assert file.exists() and file.stat().st_size>1000, str(file)
    stu=(d/'cuaderno_estudiante.html').read_text('utf8')
    assert 'Primera decisión' in stu and 'Segunda decisión' in stu
    assert 'Una consecuencia posible (escenario ficticio)' not in stu
    assert 'Una consecuencia posible (escenario ficticio)' in (d/'tarjetas_consecuencias.html').read_text('utf8')
    assert s['dilema_original']['texto'].replace('&','&amp;').replace('<','&lt;') in stu
print('OK: 6 sesiones, 42 momentos, 360 min, 132 activos multimedia, 36 documentos imprimibles, fuentes originales coherentes y revelación diferida en cuaderno.')

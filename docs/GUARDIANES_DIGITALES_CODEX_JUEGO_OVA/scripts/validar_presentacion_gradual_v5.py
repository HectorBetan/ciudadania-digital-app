from pathlib import Path
import json
p=Path(__file__).resolve().parents[1]/'OVA_MAESTRO_6_SESIONES_DUA_ADDIE_V5.json'
a=json.loads(p.read_text(encoding='utf-8'))
assert len(a['sesiones'])==6
assert sum(len(s['presentacion_progresiva_dua_v5']['vista_por_momento']) for s in a['sesiones'])==42
assert all(sum(int(m['duracion_minutos']) for m in s['secuencia_original'])==60 for s in a['sesiones'])
assert a['politica_presentacion_progresiva_DUA_v5']['narraciones']['modos_exclusivos']==['audio','texto']
assert a['politica_presentacion_progresiva_DUA_v5']['narraciones']['modo_predeterminado_con_audio_disponible']=='audio'
assert a['printing_v4']['print_asset_count']==36
assert a['catalogo_recursos']['total']==132
for s in a['sesiones']:
 assert s['fuente_integra_sin_modificacion']['sesion']['numero']==s['orden']
 assert len(s['presentacion_progresiva_dua_v5']['vista_por_momento'])==7
print('VALIDADO V5: 6 sesiones, 42 momentos, 132 recursos, 36 imprimibles y norma DUA progresiva.')

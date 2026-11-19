"""Generate the embedded bundle from the catalog; --check never writes files."""
from pathlib import Path
import json, sys, re
ROOT = Path(__file__).resolve().parents[1]
def rounded(value):
    if isinstance(value, float): return round(value, 6)
    if isinstance(value, list): return [rounded(v) for v in value]
    if isinstance(value, dict): return {k: rounded(v) for k, v in value.items()}
    return value
catalog = (ROOT / 'app/js/config/layers.js').read_text(encoding='utf-8')
layers = [{'id': id, 'arquivo': file} for id, file in re.findall(r"id: '([^']+)', nome: '[^']+', arquivo: '([^']+)'", catalog)]
if len(layers) != len({layer['id'] for layer in layers}) or not layers:
    raise ValueError('Catálogo vazio ou IDs duplicados')
data = {}
for layer in layers:
    source = json.loads((ROOT / 'app/data/standard' / layer['arquivo']).read_text(encoding='utf-8-sig'))
    if source.get('type') != 'FeatureCollection': raise ValueError(layer['id'])
    data[layer['id']] = rounded(source)
target = ROOT / 'app/data/generated/camadas-data.js'
if '--check' in sys.argv:
    existing = target.read_text(encoding='utf-8')
    actual = json.loads(existing[existing.index('{'):].strip().removesuffix(';'))
    if actual != data:
        print('DivergÃªncia entre fontes e pacote:', ', '.join(k for k in data if data[k] != actual.get(k)))
        sys.exit(1)
    print(f'{len(data)} camadas: fontes e pacote equivalentes.')
else:
    target.write_text('// Gerado por npm run data:build. NÃ£o editar manualmente.\nwindow.IDE_CAMADAS_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8', newline='\n')
    print(f'{len(data)} camadas empacotadas.')

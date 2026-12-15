const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const app = path.join(root, 'app');
const read = file => fs.readFileSync(path.join(app, file), 'utf8');
const dist = path.join(root, 'dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
let count = 0;
function test(name, fn) { fn(); count++; console.log('OK', name); }
async function main() {
globalThis.window = {};
globalThis.L = {};
globalThis.fetch = async () => { throw Error('Unexpected fetch'); };
await import('../app/data/generated/camadas-data.js');
const webgis = await import('../app/js/webgis.js');
const { LayerManager, UIController, IDELayers, LocalLayerSource: source } = webgis;
const { composeFeatures } = await import('../app/js/core/compose-features.js');

test('Referências HTML locais existem', () => {
  for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const url = m[1];
    if (url.startsWith('#')) continue;
    assert.doesNotMatch(url, /^(?:https?:)?\/\//);
    assert.ok(fs.existsSync(path.join(dist, decodeURIComponent(url.split('?')[0]))), url);
  }
});
test('Distribuição local com dados, fontes e recursos de impressão', () => {
  for (const file of ['data/generated/camadas-data.js', 'vendor/leaflet/images/marker-icon.png',
    'assets/images/Logo_governo estado.png', 'licenses/bundle.txt']) {
    assert.ok(fs.existsSync(path.join(dist, file)), file);
  }
  assert.ok(fs.readdirSync(path.join(dist, 'assets')).some(name => name.endsWith('.woff2')));
  assert.ok(!fs.existsSync(path.join(dist, 'node_modules')));
});
test('API pública original preservada', () => {
  const api = require('./public-api.json');
  for (const [cls, names] of Object.entries(api)) {
    const actual = Object.getOwnPropertyNames(webgis[cls].prototype).sort();
    assert.deepEqual(actual, names);
  }
});
test('Catálogo: 21 IDs únicos e fontes GeoJSON válidas', () => {
  const layers = [...IDELayers.poligonos, ...IDELayers.pontos];
  assert.equal(layers.length, 21);
  assert.equal(new Set(layers.map(c=>c.id)).size, 21);
  for (const layer of layers) {
    const file = `data/standard/${layer.arquivo}`;
    const original = read(file);
    assert.ok(original === fs.readFileSync(path.join(dist, file), 'utf8'), file);
    const data = JSON.parse(original);
    assert.equal(data.type, 'FeatureCollection');
    assert.equal(data.features.length, window.IDE_CAMADAS_DATA[layer.id].features.length);
  }
});
test('Sem credenciais padrão no código de aplicação', () => {
  assert.equal(window.IDEConfig.raster.apiKeyPadrao, '');
  assert.equal(window.IDEConfig.raster.chaveGeoServicoPadrao, '');
  for (const name of fs.readdirSync(path.join(app, 'js'), { recursive: true })) {
    if (!name.endsWith('.js')) continue;
    const file = path.join('js', name);
    assert.ok(!/PLAK[a-zA-Z0-9]{20,}|-----BEGIN (?:RSA |OPENSSH )?PRIVATE KEY-----/.test(read(file)), file);
  }
});
test('Método duplicado mantém a última implementação original', () => {
  assert.equal(UIController.prototype.formatarLabel('nome_risp'), 'Nome Risp');
  assert.equal(UIController.prototype.formatarLabel(null), '');
});
test('Composição rejeita sobrescrita acidental', () => {
  assert.throws(()=>composeFeatures(class A { x() {} }, class B { x() {} }), /duplicado/);
});
assert.equal(await source.load({id:'risp'}), window.IDE_CAMADAS_DATA.risp);
let requested;
globalThis.fetch = async url => { requested=url; return {ok:true,json:async()=>({type:'FeatureCollection',features:[]})}; };
assert.equal((await source.load({id:'test',arquivo:'teste.geojson'})).type,'FeatureCollection');
assert.equal(requested,'data/standard/teste.geojson');
globalThis.fetch = async () => ({ok:false,status:404});
await assert.rejects(source.load({id:'test',arquivo:'ausente.geojson'}),/404/);
console.log('OK Fonte local: pacote, fallback e erro HTTP'); count++;
const manager = Object.create(LayerManager.prototype);
const requests=[];
globalThis.fetch=async url=>{requests.push(url);return {ok:true,json:async()=>({type:'FeatureCollection',features:[]})};};
L.geoJSON = data => ({data,getBounds:()=>({isValid:()=>false})});
manager.camadasInstancias={}; manager.map={addLayer(){}}; manager.salvarEstadoCamadas=()=>{};
const external=await manager.adicionarCamadaExternaWFS('Teste','https://example.test/ows?service=WFS','teste:camada');
assert.equal(external.isWFS,true); assert.match(requests[0],/typeName=teste%3Acamada/);
globalThis.fetch=async()=>{throw Error('CORS simulado');};
manager.adicionarCamadaExternaWMS=()=>({isWMS:true});
assert.equal((await manager.adicionarCamadaExternaWFS('Teste','https://example.test/ows','teste:camada')).modoFallback,true);
console.log('OK WFS: resposta controlada e fallback WMS existente'); count++;
console.log(`${count} grupos de verificações aprovados.`);
}
main().catch(error=>{console.error(error);process.exitCode=1;});

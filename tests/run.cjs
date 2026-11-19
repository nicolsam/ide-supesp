const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const app = path.join(root, 'app');
const read = file => fs.readFileSync(path.join(app, file), 'utf8');
const html = read('index.html');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(s => !s.startsWith('https:'));
const context = vm.createContext({console, window:{}, document:{addEventListener(){}}, L:{}, fetch: async () => {throw Error('Unexpected fetch');}});
let count = 0;
function test(name, fn) { fn(); count++; console.log('OK', name); }
async function main() {
test('Referências HTML locais existem', () => {
  for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|#)/.test(url)) continue;
    assert.ok(fs.existsSync(path.join(app, decodeURIComponent(url.split('?')[0]))), url);
  }
});
test('Scripts carregam na ordem publicada e sem colisões', () => {
  for (const file of scripts) {
    if (file.startsWith('vendor/') || file.endsWith('tailwind-config.js')) continue;
    vm.runInContext(read(file), context, {filename:file});
  }
});
test('API pública original preservada', () => {
  const api = require('./public-api.json');
  for (const [cls, names] of Object.entries(api)) {
    const actual = vm.runInContext(`Object.getOwnPropertyNames(${cls}.prototype).sort()`, context);
    assert.deepEqual(Array.from(actual), names);
  }
});
test('Catálogo: 21 IDs únicos e fontes GeoJSON válidas', () => {
  const layers = vm.runInContext('[...IDELayers.poligonos, ...IDELayers.pontos]', context);
  assert.equal(layers.length, 21);
  assert.equal(new Set(layers.map(c=>c.id)).size, 21);
  for (const layer of layers) {
    const data = JSON.parse(read(`data/standard/${layer.arquivo}`));
    assert.equal(data.type, 'FeatureCollection');
    assert.equal(data.features.length, context.window.IDE_CAMADAS_DATA[layer.id].features.length);
  }
});
test('Sem credenciais padrão no código de aplicação', () => {
  assert.equal(context.window.IDEConfig.raster.apiKeyPadrao, '');
  assert.equal(context.window.IDEConfig.raster.chaveGeoServicoPadrao, '');
  for (const file of scripts.filter(s=>s.startsWith('js/'))) {
    assert.ok(!/PLAK[a-zA-Z0-9]{20,}|-----BEGIN (?:RSA |OPENSSH )?PRIVATE KEY-----/.test(read(file)), file);
  }
});
test('Método duplicado mantém a última implementação original', () => {
  assert.equal(vm.runInContext("UIController.prototype.formatarLabel('nome_risp')", context), 'Nome Risp');
  assert.equal(vm.runInContext('UIController.prototype.formatarLabel(null)', context), '');
});
test('Composição rejeita sobrescrita acidental', () => {
  assert.throws(()=>vm.runInContext('class A { x() {} }; class B { x() {} }; composeFeatures(A,B)',context), /duplicado/);
});
const source = vm.runInContext('LocalLayerSource', context);
assert.equal(await source.load({id:'risp'}), context.window.IDE_CAMADAS_DATA.risp);
let requested;
context.fetch = async url => { requested=url; return {ok:true,json:async()=>({type:'FeatureCollection',features:[]})}; };
assert.equal((await source.load({id:'test',arquivo:'teste.geojson'})).type,'FeatureCollection');
assert.equal(requested,'data/standard/teste.geojson');
context.fetch = async () => ({ok:false,status:404});
await assert.rejects(source.load({id:'test',arquivo:'ausente.geojson'}),/404/);
console.log('OK Fonte local: pacote, fallback e erro HTTP'); count++;
const manager = vm.runInContext('Object.create(LayerManager.prototype)',context);
const requests=[];
context.fetch=async url=>{requests.push(url);return {ok:true,json:async()=>({type:'FeatureCollection',features:[]})};};
context.L.geoJSON = data => ({data,getBounds:()=>({isValid:()=>false})});
manager.camadasInstancias={}; manager.map={addLayer(){}}; manager.salvarEstadoCamadas=()=>{};
const external=await manager.adicionarCamadaExternaWFS('Teste','https://example.test/ows?service=WFS','teste:camada');
assert.equal(external.isWFS,true); assert.match(requests[0],/typeName=teste%3Acamada/);
context.fetch=async()=>{throw Error('CORS simulado');};
manager.adicionarCamadaExternaWMS=()=>({isWMS:true});
assert.equal((await manager.adicionarCamadaExternaWFS('Teste','https://example.test/ows','teste:camada')).modoFallback,true);
console.log('OK WFS: resposta controlada e fallback WMS existente'); count++;
console.log(`${count} grupos de verificações aprovados.`);
}
main().catch(error=>{console.error(error);process.exitCode=1;});

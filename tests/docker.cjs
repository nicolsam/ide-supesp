// Execute na raiz do repositório com o contêiner publicado apenas em loopback.
const assert = require('node:assert/strict');
const { readFileSync, readdirSync } = require('node:fs');
const { join, relative, sep } = require('node:path');

const port = Number(process.argv[2] || 8080);
const base = new URL(`http://127.0.0.1:${port}/`);
const get = (path, headers = {}) => fetch(new URL(path, base), {
  redirect: 'error',
  headers: { 'Accept-Encoding': 'gzip', ...headers },
  signal: AbortSignal.timeout(60000)
});

async function main() {
  const health = await get('/healthz');
  assert.equal(health.status, 200);
  assert.ok(Buffer.from(await health.arrayBuffer()).equals(readFileSync('dist/index.html')), '/healthz');
  const files = readdirSync('dist', { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => join(entry.parentPath, entry.name));
  assert.ok(files.includes(join('dist', 'index.html')));
  for (const file of files) {
    const name = relative('dist', file).split(sep).map(encodeURIComponent).join('/');
    const path = name === 'index.html' ? '/' : '/' + name;
    const response = await get(path);
    assert.equal(response.status, 200, path);
    assert.ok(Buffer.from(await response.arrayBuffer()).equals(readFileSync(file)), path);
    if (file.endsWith('.geojson')) {
      assert.match(response.headers.get('content-type'), /^application\/geo\+json\b/, path);
    }
    if (file.endsWith('camadas-data.js')) {
      assert.equal(response.headers.get('content-encoding'), 'gzip');
      assert.equal(response.headers.get('cache-control'), 'no-cache');
      const etag = response.headers.get('etag');
      assert.ok(etag, 'ETag do pacote ausente');
      assert.equal((await get(path, { 'If-None-Match': etag })).status, 304, path);
    }
  }
  for (const path of ['/data/standard/ausente.geojson', '/.env', '/.git/config',
    '/README.md', '/docs/operacao.md', '/docker/default.conf', '/app/index.html', '/package.json', '/js/bootstrap.js', '/50x.html']) {
    const response = await get(path);
    assert.equal(response.status, 404, path);
    await response.body.cancel();
  }
  console.log(`OK HTTP, gzip, GeoJSON, 404 e conteúdo de ${files.length} arquivos de dist/.`);
}

main().catch(error => { console.error(error); process.exitCode = 1; });

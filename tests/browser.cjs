// Browser regression. Optional BASELINE_URL compares the same states against the original.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'test-results');
fs.mkdirSync(out,{recursive:true});
const fixture={type:'FeatureCollection',features:[{type:'Feature',properties:{nome:'Camada teste',risp:'RISP SUL'},geometry:{type:'Point',coordinates:[-39.3,-5.2]}}]};
const report={runs:[],comparisons:[]};
const remoteCache=new Map();
async function inspect(browser,url,label) {
  const context=await browser.newContext({viewport:{width:1440,height:900},locale:'pt-BR'});
  const page=await context.newPage();
  const errors=[],failedLocal=[],dialogs=[],externalAssets=[];
  page.on('request', request => {
    if (['script','stylesheet','font'].includes(request.resourceType()) &&
        new URL(request.url()).origin !== new URL(url).origin) externalAssets.push(request.url());
  });
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',async d=>{dialogs.push(d.message());await d.dismiss();});
  page.on('response',r=>{if(r.url().startsWith(url)&&r.status()>=400)failedLocal.push(r.url());});
  // Cache third-party scripts/fonts/tiles for identical before/after inputs.
  await page.route('https://**/*',async route=>{
    const request=route.request(), key=request.url();
    if(key.startsWith('https://fixtures.test/')) {
      const u=new URL(key);
      if(u.searchParams.get('request')==='GetCapabilities') {
        await route.fulfill({contentType:'text/xml',body:'<WFS_Capabilities><FeatureTypeList><FeatureType><Name>test:points</Name><Title>Pontos de teste</Title></FeatureType></FeatureTypeList></WFS_Capabilities>'});
      } else await route.fulfill({contentType:'application/json',body:JSON.stringify(fixture)});
      return;
    }
    // A suíte padrão independe da disponibilidade de mapas-base e CDNs.
    if (!process.env.BASELINE_URL) return route.abort();
    try {
      if(!remoteCache.has(key)) {
        const response=await route.fetch();
        remoteCache.set(key,{status:response.status(),headers:response.headers(),body:await response.body()});
      }
      await route.fulfill(remoteCache.get(key));
    } catch {await route.abort();}
  });
  await page.goto(url,{waitUntil:'load'});
  await page.waitForFunction(()=>window.app?.layerManager&&Object.keys(app.layerManager.camadasInstancias).length===21, null,{timeout:60000});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(1500);
  const snapshot=async name=>{
    await page.waitForFunction(()=>Object.values(app.layerManager.map._layers).every(l=>!l.isLoading || !l.isLoading()),null,{timeout:30000});
    await page.waitForTimeout(300);
    await page.screenshot({path:path.join(out,`${label}-${name}.png`),animations:'disabled'});
  };
  await snapshot('initial');
  const initial=await page.evaluate(()=>({
    layers:Object.fromEntries(Object.entries(app.layerManager.camadasInstancias).map(([id,l])=>[id,{count:l.toGeoJSON().features.length,active:app.layerManager.map.hasLayer(l)}])),
    center:app.layerManager.map.getCenter(),zoom:app.layerManager.map.getZoom(),
    controls:[...document.querySelectorAll('button,input,select')].map(e=>({id:e.id,text:e.textContent.trim(),type:e.type})),
    storageKeys:Object.keys(localStorage)
  }));
  await page.locator('#btn-toggle-sidebar').click();await page.waitForTimeout(400);await snapshot('collapsed');
  await page.locator('#btn-open-sidebar').click();await page.waitForTimeout(400);
  await page.evaluate(()=>app.uiController.mostrarMetadados('risp'));await snapshot('metadata');
  await page.evaluate(()=>document.getElementById('modal-metadados').remove());
  const selected=await page.evaluate(()=>{
    const l=app.layerManager.camadasInstancias.risp.getLayers()[0];
    l.fire('click',{latlng:l.getBounds().getCenter(),originalEvent:new MouseEvent('click')});
    return app.layerManager.elementosSelecionados.size;
  });assert.equal(selected,1);
  await page.evaluate(()=>app.layerManager.limparSelecao());
  const filtered=await page.evaluate(()=>{
    app.layerManager.alternarCamada('risp',true);
    app.layerManager.filtrarCamadas({risp:['RISP SUL'],ais:[],forca:'',termo:''});
    return app.layerManager.camadasInstancias.risp.getLayers().filter(l=>!l._isFilteredOut).length;
  });assert.equal(filtered,1);
  await page.evaluate(()=>{app.layerManager.limparFiltro();app.layerManager.map.setView([-5.2,-39.33],7,{animate:false});});
  for(const kind of ['GeoJSON','CSV','KML','SHP']) {
    const download=page.waitForEvent('download',{timeout:20000});
    await page.evaluate(kind=>app.layerManager['exportar'+kind]('risp'),kind);
    const file=await download;await file.saveAs(path.join(out,`${label}-${file.suggestedFilename()}`));
    assert.ok(fs.statSync(path.join(out,`${label}-${file.suggestedFilename()}`)).size>0);
  }
  const imports=await page.evaluate(async fixture=>{
    const manager=app.layerManager;
    const imported=await manager.adicionarCamadaExternaArquivo(new File([JSON.stringify(fixture)],'teste.geojson',{type:'application/json'}));
    const n=manager.camadasInstancias[imported.id].toGeoJSON().features.length;
    manager.removerCamadaExterna(imported.id);
    const capabilities=await manager.consultarGetCapabilities('https://fixtures.test/ows','WFS');
    const wfs=await manager.adicionarCamadaExternaWFS('Teste','https://fixtures.test/ows','test:points');
    const wfsCount=manager.camadasInstancias[wfs.id].toGeoJSON().features.length;
    manager.removerCamadaExterna(wfs.id);
    const wms=manager.adicionarCamadaExternaWMS('Teste WMS','https://fixtures.test/ows','test:points');
    const isWMS=manager.camadasInstancias[wms.id] instanceof L.TileLayer.WMS;
    manager.removerCamadaExterna(wms.id);
    // A real image overlay with explicit geographic extent exercises raster controls.
    const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;
    const raster=await manager.adicionarImagemRaster('Teste',canvas.toDataURL(),null,'EPSG:4326',[-5.3,-39.4,-5.1,-39.2]);
    manager.setOpacidadeRasterExterna(raster.id,0.4);
    manager.toggleVisibilidadeRasterExterna(raster.id,false);
    manager.toggleVisibilidadeRasterExterna(raster.id,true);
    manager.removerCamadaRasterExterna(raster.id);
    return {n,wfsCount,isWMS,capabilities:capabilities.total,rasterRemoved:!manager.camadasRasterExternas[raster.id]};
  },fixture);
  assert.deepEqual(imports,{n:1,wfsCount:1,isWMS:true,capabilities:1,rasterRemoved:true});
  await page.waitForTimeout(800);
  await page.evaluate(()=>{app.layerManager.map.stop();app.layerManager.map.setView([-5.2,-39.33],7,{animate:false});});
  await page.waitForTimeout(500);
  await page.evaluate(()=>app.uiController.entrarModoImpressao());
  await page.waitForTimeout(600);await snapshot('print');
  assert.equal(await page.evaluate(()=>document.body.classList.contains('modo-impressao')),true);
  await page.evaluate(()=>app.uiController.sairModoImpressao());await page.waitForTimeout(300);
  await page.evaluate(()=>{app.layerManager.alternarCamada('risp',false);app.layerManager.salvarEstadoCamadas();});
  await page.reload();await page.waitForFunction(()=>Object.keys(app.layerManager.camadasInstancias).length===21);
  assert.equal(await page.evaluate(()=>app.layerManager.map.hasLayer(app.layerManager.camadasInstancias.risp)),false);
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(500);
  await page.evaluate(()=>{app.layerManager.map.stop();app.layerManager.map.setView([-5.2,-39.33],7,{animate:false});});
  await page.waitForTimeout(500);await snapshot('mobile');
  if (label === 'refactored') {
    const formats = await page.evaluate(async fixture => {
      const manager = app.layerManager;
      const kml = '<kml xmlns="http://www.opengis.net/kml/2.2"><Placemark><Point><coordinates>-39.3,-5.2</coordinates></Point></Placemark></kml>';
      const zip = await window.shpwrite.zip(fixture, { outputType:'blob', compression:'DEFLATE' });
      const counts = [];
      for (const file of [new File([kml], 'teste.kml'), new File([zip], 'teste.zip')]) {
        const {id} = await manager.adicionarCamadaExternaArquivo(file);
        counts.push(manager.camadasInstancias[id].toGeoJSON().features.length);
        manager.removerCamadaExterna(id);
      }
      return counts;
    }, fixture);
    assert.deepEqual(formats, [1,1]);
    assert.deepEqual(externalAssets, []);
  }
  assert.deepEqual(failedLocal,[]);assert.deepEqual(errors,[]);assert.deepEqual(dialogs,[]);
  await context.close();
  return {label,initial,imports,filtered,errors,failedLocal,dialogs};
}
(async()=>{
  const { preview } = await import('vite');
  const server = await preview({ preview: { port: 0 } });
  let browser;
  try {
    browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true});
    if(process.env.BASELINE_URL) report.runs.push(await inspect(browser,process.env.BASELINE_URL,'original'));
    report.runs.push(await inspect(browser,`http://127.0.0.1:${server.httpServer.address().port}/`,'refactored'));
    if(report.runs.length===2) {
      assert.deepEqual(report.runs[0].initial,report.runs[1].initial);
      for(const state of ['initial','collapsed','metadata','print','mobile']) {
        const equal=fs.readFileSync(path.join(out,`original-${state}.png`)).equals(fs.readFileSync(path.join(out,`refactored-${state}.png`)));
        report.comparisons.push({state,pngBytesEqual:equal});
      }
    }
    report.success=true;console.log(JSON.stringify({success:true,runs:report.runs.map(r=>({label:r.label,layers:Object.keys(r.initial.layers).length,errors:r.errors,failedLocal:r.failedLocal})),comparisons:report.comparisons},null,2));
  } finally {
    fs.writeFileSync(path.join(out,'browser-report.json'),JSON.stringify(report,null,2));
    if(browser)await browser.close();await server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});

/** LayerManager: import. */
export class LayerManagerImport {
    async adicionarCamadaExternaArquivo(file) {
        return new Promise((resolve, reject) => {
            const id = 'ext_' + Date.now();
            const config = { id: id, nome: file.name, cor: '#8b5cf6', isExterna: true, weight: 2.5, fillOpacity: 0.25 };
            const ext = file.name.split('.').pop().toLowerCase();

            const renderizarGeoJSON = (dados) => {
                const layer = L.geoJSON(dados, {
                    pane: 'paneTerritorialPolygons',
                    style: { color: config.cor, weight: config.weight, fillColor: config.cor, fillOpacity: config.fillOpacity },
                    pointToLayer: (f, ll) => L.circleMarker(ll, { pane: 'paneOperationalPoints', radius: 7, fillColor: config.cor, color: '#ffffff', weight: 2, fillOpacity: 1 }),
                    onEachFeature: (f, l) => this.configurarInteracao(l, f, config, f.geometry && (f.geometry.type === 'Point' || f.geometry.type === 'MultiPoint'))
                });

                layer.ideConfig = config;
                this.camadasInstancias[id] = layer;
                this.map.addLayer(layer);

                if (layer.getBounds && layer.getBounds().isValid()) {
                    this.map.fitBounds(layer.getBounds());
                }
                this.salvarEstadoCamadas();
                resolve(config);
            };

            try {
                if (ext === 'gpkg') {
                    const reader = new FileReader();
                    reader.onload = async (e) => {
                        try {
                            const buf = e.target.result;
                            const u8 = new Uint8Array(buf);
                            const openFn = (window.GeoPackage && window.GeoPackage.GeoPackageAPI && window.GeoPackage.GeoPackageAPI.open)
                                        || (window.GeoPackage && window.GeoPackage.open);
                            if (!openFn) {
                                throw new Error("Biblioteca GeoPackage não está carregada no navegador.");
                            }
                            const gpkg = await openFn(u8);
                            const tables = gpkg.getFeatureTables();
                            if (!tables || tables.length === 0) {
                                throw new Error("Nenhuma tabela de feições vetoriais encontrada no GeoPackage.");
                            }
                            const features = [];
                            for (const table of tables) {
                                const iterator = gpkg.iterateGeoJSONFeatures(table);
                                for (const feat of iterator) {
                                    features.push(feat);
                                }
                            }
                            if (features.length === 0) {
                                throw new Error("Nenhuma feição geográfica encontrada nas tabelas do GeoPackage.");
                            }
                            const geojson = {
                                type: "FeatureCollection",
                                features: features
                            };
                            renderizarGeoJSON(geojson);
                        } catch (err) {
                            console.error("Erro ao processar GeoPackage (.gpkg):", err);
                            reject(err);
                        }
                    };
                    reader.readAsArrayBuffer(file);
                } else if (ext === 'zip') {
                    const reader = new FileReader();
                    reader.onload = async (e) => {
                        try {
                            const { default: shp } = await import('shpjs');
                            const geojson = await shp(e.target.result);
                            renderizarGeoJSON(geojson);
                        } catch (err) {
                            console.error("Erro ao processar Shapefile", err);
                            reject(err);
                        }
                    };
                    reader.readAsArrayBuffer(file);
                } else if (ext === 'kml') {
                    const reader = new FileReader();
                    reader.onload = async (e) => {
                        try {
                            const { kml } = await import('@tmcw/togeojson');
                            const dom = new DOMParser().parseFromString(e.target.result, 'text/xml');
                            const geojson = kml(dom);
                            renderizarGeoJSON(geojson);
                        } catch (err) {
                            reject(err);
                        }
                    };
                    reader.readAsText(file);
                } else {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        try {
                            const geojson = JSON.parse(e.target.result);
                            renderizarGeoJSON(geojson);
                        } catch (err) {
                            reject(err);
                        }
                    };
                    reader.readAsText(file);
                }
            } catch (err) {
                reject(err);
            }
        });
    }
}

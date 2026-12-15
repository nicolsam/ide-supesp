import { IDEConfig } from '../config/app-config.js';

/** LayerManager: export. */
export class LayerManagerExport {
    async exportarSHP(idCamada) {
        const layerGroup = this.camadasInstancias[idCamada];
        if (!layerGroup) return alert("Camada não encontrada.");

        try {
            if (typeof window.shpwrite === 'undefined') {
                throw new Error("Biblioteca de geração de Shapefile (shpwrite) não carregada.");
            }

            const geojson = layerGroup.toGeoJSON();
            if (!geojson || !geojson.features || geojson.features.length === 0) {
                return alert("A camada não possui feições disponíveis para exportação.");
            }

            // Descobrir o nome de arquivo amigável da configuração oficial
            let nomeBase = idCamada;
            const todasCamadas = [
                ...(typeof IDEConfig !== 'undefined' && IDEConfig.camadas?.poligonos ? IDEConfig.camadas.poligonos : []),
                ...(typeof IDEConfig !== 'undefined' && IDEConfig.camadas?.pontos ? IDEConfig.camadas.pontos : [])
            ];
            const cfg = todasCamadas.find(c => c.id === idCamada);
            if (cfg && cfg.arquivo) {
                nomeBase = cfg.arquivo.replace(/\.geojson$/i, '').replace(/\.json$/i, '');
            } else if (cfg && cfg.nome) {
                nomeBase = cfg.nome.replace(/[^a-zA-Z0-9_-]/g, '_');
            }

            const options = {
                outputType: 'blob',
                compression: 'DEFLATE',
                types: {
                    point: nomeBase,
                    polygon: nomeBase,
                    polyline: nomeBase
                }
            };

            const blob = await window.shpwrite.zip(geojson, options);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${nomeBase}_shp.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch(e) {
            console.error("Erro ao exportar Shapefile ZIP:", e);
            alert("Erro ao exportar camada em conjunto SHP zipado: " + (e.message || e));
        }
    }

    exportarGeoJSON(idCamada) {
        const layerGroup = this.camadasInstancias[idCamada];
        if (!layerGroup) return alert("Camada não encontrada.");

        try {
            const geojson = layerGroup.toGeoJSON();
            const jsonStr = JSON.stringify(geojson, null, 2);
            const blob = new Blob([jsonStr], { type: "application/geo+json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${idCamada}_ide_supesp.geojson`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch(e) {
            console.error("Erro ao exportar GeoJSON:", e);
            alert("Erro ao exportar camada em GeoJSON.");
        }
    }

    exportarCSV(idCamada) {
        const layerGroup = this.camadasInstancias[idCamada];
        if (!layerGroup) return alert("Camada não encontrada.");

        try {
            const geojson = layerGroup.toGeoJSON();
            if (!geojson.features || !geojson.features.length) {
                return alert("Nenhuma feição disponível para exportação.");
            }

            const chaves = Object.keys(geojson.features[0].properties || {});
            const cabecalho = ['latitude', 'longitude', ...chaves].join(';');

            const linhas = geojson.features.map(f => {
                let lat = '', lng = '';
                if (f.geometry && f.geometry.type === 'Point') {
                    lng = f.geometry.coordinates[0];
                    lat = f.geometry.coordinates[1];
                }
                const valores = chaves.map(k => {
                    const v = f.properties[k] !== undefined && f.properties[k] !== null ? String(f.properties[k]) : '';
                    return `"${v.replace(/"/g, '""')}"`;
                });
                return [lat, lng, ...valores].join(';');
            });

            const csvContent = "\uFEFF" + [cabecalho, ...linhas].join("\r\n");
            const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${idCamada}_ide_supesp.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch(e) {
            console.error("Erro ao exportar CSV:", e);
            alert("Erro ao exportar camada em CSV.");
        }
    }

    exportarKML(idCamada) {
        const layerGroup = this.camadasInstancias[idCamada];
        if (!layerGroup) return alert("Camada não encontrada.");

        try {
            const geojson = layerGroup.toGeoJSON();
            const config = layerGroup.ideConfig || { nome: idCamada };

            let placemarks = '';
            geojson.features.forEach(f => {
                const props = f.properties || {};
                const nome = props.nm_unid || props.nome || props.nome_ais || props.nome_risp || config.nome;
                let desc = '<![CDATA[<table border="1">';
                for (let k in props) {
                    desc += `<tr><td><b>${k}</b></td><td>${props[k]}</td></tr>`;
                }
                desc += '</table>]]>';

                let geomKml = '';
                if (f.geometry.type === 'Point') {
                    geomKml = `<Point><coordinates>${f.geometry.coordinates[0]},${f.geometry.coordinates[1]},0</coordinates></Point>`;
                } else if (f.geometry.type === 'Polygon') {
                    const coords = f.geometry.coordinates[0].map(c => `${c[0]},${c[1]},0`).join(' ');
                    geomKml = `<Polygon><outerBoundaryIs><LinearRing><coordinates>${coords}</coordinates></LinearRing></outerBoundaryIs></Polygon>`;
                } else if (f.geometry.type === 'MultiPolygon') {
                    geomKml = `<MultiGeometry>` + f.geometry.coordinates.map(poly => {
                        const coords = poly[0].map(c => `${c[0]},${c[1]},0`).join(' ');
                        return `<Polygon><outerBoundaryIs><LinearRing><coordinates>${coords}</coordinates></LinearRing></outerBoundaryIs></Polygon>`;
                    }).join('') + `</MultiGeometry>`;
                }

                placemarks += `
                    <Placemark>
                        <name>${nome}</name>
                        <description>${desc}</description>
                        ${geomKml}
                    </Placemark>`;
            });

            const kmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${config.nome} - IDE-SUPESP</name>
    ${placemarks}
  </Document>
</kml>`;

            const blob = new Blob([kmlContent], { type: "application/vnd.google-earth.kml+xml" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${idCamada}_ide_supesp.kml`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch(e) {
            console.error("Erro ao exportar KML:", e);
            alert("Erro ao exportar camada em KML.");
        }
    }

    /**
     * Ajusta dinamicamente a simbologia dos marcadores de pontos para impressão em alta definição (A4)
     * e restaura o tamanho original de tela ao sair do modo de relatório.
     * @param {boolean} modoImpressao - True para ampliar ícones para impressão; False para restaurar tamanho de tela.
     */
}

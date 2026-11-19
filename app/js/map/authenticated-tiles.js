/**
 * Gerenciador de Camadas
 * Responsável por carregar dados assincronamente, aplicar hierarquia visual estrita,
 * gerenciar seleção e executar filtragem territorial/atributos.
 */

// Extensões Leaflet para suportar Autenticação HTTP (Basic Auth / Bearer) em Geo Serviços
if (typeof L !== 'undefined') {
    if (L.TileLayer && !L.TileLayer.Auth) {
        L.TileLayer.Auth = L.TileLayer.extend({
            createTile: function(coords, done) {
                const tile = document.createElement('img');
                L.DomEvent.on(tile, 'load', L.Util.bind(this._tileOnLoad, this, done, tile));
                L.DomEvent.on(tile, 'error', L.Util.bind(this._tileOnError, this, done, tile));
                if (this.options.crossOrigin || (this.options.headers && Object.keys(this.options.headers).length > 0)) {
                    tile.crossOrigin = '';
                }
                const url = this.getTileUrl(coords);
                if (this.options.headers && Object.keys(this.options.headers).length > 0) {
                    fetch(url, { headers: this.options.headers })
                        .then(res => {
                            if (!res.ok) {
                                if (res.status === 401 && this.options.onAuthRequired && !this._authPrompted) {
                                    this._authPrompted = true;
                                    this.options.onAuthRequired(url);
                                }
                                throw new Error('HTTP ' + res.status);
                            }
                            return res.blob();
                        })
                        .then(blob => {
                            tile.src = URL.createObjectURL(blob);
                            tile._blobUrl = tile.src;
                        })
                        .catch(err => done(err, tile));
                } else {
                    tile.src = url;
                }
                return tile;
            },
            _tileOnLoad: function(done, tile) {
                done(null, tile);
            }
        });
        L.tileLayer.auth = function(url, options) { return new L.TileLayer.Auth(url, options); };
    }

    if (L.TileLayer && L.TileLayer.WMS && !L.TileLayer.WMS.Auth) {
        L.TileLayer.WMS.Auth = L.TileLayer.WMS.extend({
            createTile: function(coords, done) {
                const tile = document.createElement('img');
                L.DomEvent.on(tile, 'load', L.Util.bind(this._tileOnLoad, this, done, tile));
                L.DomEvent.on(tile, 'error', L.Util.bind(this._tileOnError, this, done, tile));
                if (this.options.crossOrigin || (this.options.headers && Object.keys(this.options.headers).length > 0)) {
                    tile.crossOrigin = '';
                }
                const url = this.getTileUrl(coords);
                if (this.options.headers && Object.keys(this.options.headers).length > 0) {
                    fetch(url, { headers: this.options.headers })
                        .then(res => {
                            if (!res.ok) {
                                if (res.status === 401 && this.options.onAuthRequired && !this._authPrompted) {
                                    this._authPrompted = true;
                                    this.options.onAuthRequired(url);
                                }
                                throw new Error('HTTP ' + res.status);
                            }
                            return res.blob();
                        })
                        .then(blob => {
                            tile.src = URL.createObjectURL(blob);
                            tile._blobUrl = tile.src;
                        })
                        .catch(err => done(err, tile));
                } else {
                    tile.src = url;
                }
                return tile;
            },
            _tileOnLoad: function(done, tile) {
                done(null, tile);
            }
        });
        L.tileLayer.wms.auth = function(url, options) { return new L.TileLayer.WMS.Auth(url, options); };
    }
}

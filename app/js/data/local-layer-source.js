/** Institutional data: embedded bundle first, source GeoJSON as fallback. */
export const LocalLayerSource = {
    url(config) { return `data/standard/${config.arquivo}`; },
    async load(config) {
        const embedded = window.IDE_CAMADAS_DATA && window.IDE_CAMADAS_DATA[config.id];
        if (embedded) return embedded;
        const response = await fetch(this.url(config));
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
    }
};

import { MapCore, LayerManager, UIController, IDELayers, LocalLayerSource } from './webgis.js';

// Preserve as interfaces usadas pelos controles HTML e integrações existentes.
Object.assign(window, { MapCore, LayerManager, UIController, IDELayers, LocalLayerSource });
window.app = {};
const app = window.app;

document.addEventListener('DOMContentLoaded', async () => {
    try {
        // 1. Inicializar Mapa, Basemaps e Ferramentas Cartográficas
        app.mapCore = new MapCore('map');

        // 2. Inicializar Gerenciador de Camadas (Carrega dados em background)
        app.layerManager = new LayerManager(app.mapCore);

        // 3. Inicializar Controlador de UI (Painel Lateral, Filtros, Busca, Modais)
        app.uiController = new UIController(app.layerManager, app.mapCore);

        // 4. Inicia carregamento das camadas (Assíncrono)
        await app.layerManager.initLayers();

        console.log("IDE-SUPESP: Inicialização concluída com sucesso.");
    } catch (error) {
        console.error("IDE-SUPESP: Erro fatal na inicialização:", error);
    }
});

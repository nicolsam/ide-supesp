import { defineConfig } from 'vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

export default defineConfig({
  root: 'app',
  publicDir: false,
  appType: 'mpa',
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
  css: {
    postcss: { plugins: [tailwindcss('./tailwind.config.cjs'), autoprefixer()] }
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    // Mantenha os valores de transparência originais do mapa e dos painéis.
    cssMinify: false,
    license: { fileName: 'licenses/bundle.txt' }
  },
  plugins: [
    viteStaticCopy({
      targets: [
        // Preserve os caminhos usados pelo catálogo, pelos plugins e pela impressão.
        { src: ['data/generated/camadas-data.js', 'data/standard/*.geojson',
                'assets/images/*.{png,jpg,ico}', 'vendor/*.js'], dest: '.' },
        {
          src: '../node_modules/leaflet/dist/{leaflet.js,leaflet.css}',
          dest: 'vendor/leaflet',
          rename: { stripBase: true }
        },
        {
          src: '../node_modules/leaflet/dist/images/*.png',
          dest: 'vendor/leaflet/images',
          rename: { stripBase: true }
        },
        ...['leaflet', 'tailwindcss', '@fontsource-variable/inter'].map(name => ({
          src: `../node_modules/${name}/LICENSE`,
          dest: 'licenses',
          rename: { stripBase: true, name: `${name.split('/').pop()}.txt` }
        }))
      ]
    })
  ]
});

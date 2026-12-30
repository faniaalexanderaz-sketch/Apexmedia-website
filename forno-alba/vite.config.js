import { htmlPagina, htmlMenu } from './src/scene.js';
import misure from './src/misure.json' with { type: 'json' };

export default {
  base: './',
  build: { assetsInlineLimit: 0 },
  plugins: [{
    name: 'pagina-nel-html',
    transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<!--pagina-->', htmlPagina(misure)).replace('<!--menu-->', htmlMenu()) },
  }],
};

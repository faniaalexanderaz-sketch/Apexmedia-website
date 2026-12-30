/* Una pagina sola. Le sezioni scritte da src/render.js (dai dati) entrano in index.html
   al posto dei segnaposto <!--@nome-->: così il contenuto c'è anche senza JavaScript. */
import { PEZZI } from './src/render.js';

const pezzi = () => ({
  name: 'marengo-pezzi',
  transformIndexHtml: {
    order: 'pre',
    handler: html => html.replace(/<!--@(\w+)-->/g, (m, k) => {
      if (!PEZZI[k]) throw new Error('Segnaposto sconosciuto in index.html: ' + k);
      return PEZZI[k]();
    })
  }
});

export default {
  base: './',
  plugins: [pezzi()],
  build: { assetsInlineLimit: 0 }
};

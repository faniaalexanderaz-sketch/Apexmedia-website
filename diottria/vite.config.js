/* La pagina si scrive dentro index.html al build (e in dev) partendo da src/data.js:
   così i contenuti restano in un posto solo e si leggono anche senza JavaScript. */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const paginaStatica = () => ({
  name: 'pagina-statica',
  transformIndexHtml: {
    order: 'post',
    async handler(html) {
      const url = pathToFileURL(resolve(import.meta.dirname, 'src/pagine.js')).href + '?t=' + Date.now();
      const { costruisciPagina, vociTestata } = await import(url);
      return html.replace('<!--VOCI-->', vociTestata()).replace('<!--PAGINA-->', costruisciPagina());
    }
  }
});

export default { base: './', build: { assetsInlineLimit: 0 }, plugins: [paginaStatica()] };

import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/* La pagina (src/pagina.js, dai dati di src/data.js) viene scritta dentro index.html alla build:
   il contenuto si legge anche se JavaScript non parte. */
const paginaNelHtml = {
  name: 'colata-pagina',
  async transformIndexHtml(html, ctx) {
    const mod = ctx.server
      ? await ctx.server.ssrLoadModule('/src/pagina.js')
      : await import(pathToFileURL(resolve('src/pagina.js')).href);
    return html.replace('<!--pagina-->', mod.pagina());
  }
};

export default { base: './', build: { assetsInlineLimit: 0 }, plugins: [paginaNelHtml] };

# Antica Fioreria del Centro: rifacimento

Rifacimento della parte visibile di anticafioreriadelcentro.it (composizioni di fiori artificiali fatte a mano
ad Alessandria, spedite in tutta Italia). Il sito in produzione resta in `../fioreria/` e non va toccato finché
il titolare non dà il via libera.

## A che punto siamo

**Fase 1, tavola di stile.** Esiste solo la pagina `/stile` (più `/stile/hero`, l'hero da solo), non indicizzata.
Il sito vero non è stato costruito: serve il via libera del titolare su carattere dei titoli (A Boska, B Mazius
Display), neve nell'hero (sì o no) e architettura (Next.js oppure struttura attuale).

Regole fisse del brief:

- Non cambiare e non mostrare le chiavi di pagamento. Non passare da modalità di prova a modalità reale.
- Database solo Postgres dallo Storage di Vercel. Niente Supabase.
- Si pubblica solo in anteprima, mai sul dominio vero senza via libera.
- Mai inventare un dato: dove manca si scrive `[DA CONFERMARE]`.
- Mai rigenerare un prodotto con l'AI né modificarne forma, vaso o fiori.
- Niente pannello di amministrazione in questa fase. L'assistente automatico va tolto dalla vista senza
  cancellarne il codice.

## Anteprima

Progetto Vercel separato `antica-fioreria-anteprima`, senza variabili d'ambiente (quindi senza chiavi di
pagamento e senza database): il progetto del sito vero ha le variabili valide anche per le anteprime e non va
usato per le prove. Online su https://antica-fioreria-anteprima.vercel.app/stile (non indicizzata).

Si pubblica con `create_deployment` sul progetto `antica-fioreria-anteprima` (gitSource github, ramo e SHA
completo del commit, `target: "production"`): il progetto non è collegato a GitHub, quindi un push non pubblica
niente. Gli altri indirizzi `...-projects.vercel.app` chiedono l'accesso a Vercel: il link da mandare è il primo.

```bash
npm run anteprima
```

Apre `http://localhost:4173/stile`. Parametri utili: `?carattere=b`, `?stagione=base`, `?neve=no`.

## Dove sta cosa

- `public/css/variabili.css`: colori, caratteri, scala, spazi. Unica fonte.
- `public/css/base.css`: caratteri ospitati in locale, caratteri di riserva con le stesse proporzioni, testi.
- `public/css/componenti.css`: pulsanti, oggetto ritagliato con le due ombre, cartellino, scheda, selettore
  delle taglie, testata, hero, luci, neve.
- `public/stile/`: la tavola (`index.html`, `stile.css`, `stile.js`) e l'hero (`hero.html`).
- `public/ritagli/`: i 39 ritagli in AVIF e WebP a 480, 960 px e a misura piena.
- `public/foto/`: foto originali usate come riserva quando il ritaglio non è pulito.
- `scripts/ritagli/`: come sono fatti i ritagli e le misure di ogni ritaglio (`ritagli.json`).
- `scripts/caratteri.mjs`: scarica Boska e Switzer a ogni build.

## Caratteri

Boska Medium (titoli) e Switzer Regular e Medium (testi, interfaccia, prezzi) vengono da Fontshare. La licenza
(ITF Free Font License 2.0) permette di ospitarli sul proprio sito, ma vieta di ridurli (niente subset), di
convertirli e di ridistribuirli in un archivio pubblico. Questo repository è pubblico, quindi:

- i file non sono nel repository (vedi `.gitignore`);
- `scripts/caratteri.mjs` scarica il pacchetto ufficiale a ogni build ed estrae i tre woff2 così come sono;
- se le impronte cambiano, il build avvisa: vanno ricontrollate le misure dei caratteri di riserva in `base.css`.

Mazius Display (opzione B) ha licenza OFL ed è nel repository con la sua licenza.

Switzer non ha la funzione `tnum`: le sue cifre hanno già tutte la stessa larghezza.

## Ritagli

Fatti in locale con rembg (modello `birefnet-general`) e pymatting, un processo per foto: due foto nello stesso
processo esauriscono la memoria.

```bash
pip install "rembg[cpu]" pymatting "pillow>=11.3"
python scripts/ritagli/ritaglia.py ../fioreria/foto/p-cuore-rose.jpg ritagli-png
python scripts/ritagli/prepara.py ritagli-png prodotti.json public/ritagli
```

`prodotti.json` è il catalogo di `../fioreria/prodotti.js` esportato in JSON. `prepara.py` rinomina per slug, esporta AVIF e WebP e scrive in `ritagli.json` larghezza, altezza e posizione
della base (`baseC`, `baseL`), che servono alle ombre.

Prima verifica del 28/12/2026 (elenco e note nella tavola): 26 puliti, 6 usabili con riserva (la foto taglia
un pezzo della composizione), 7 da rifare (Brezza di Provenza, Cappello Fiorito, Autunno in Tavola, Mezzanotte
in Fiore, Nautilus d'Ambra, Pino Bonsai Premium, La Regina del Capo). Quelli da rifare vanno nel sito con la
foto originale in un riquadro netto.

Elementi stagionali (rami d'abete, pigne, bacche, nastro di velluto): `[DA FORNIRE]`, solo foto vere.

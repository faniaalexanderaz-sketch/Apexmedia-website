// L'organo del profumiere: tutte le materie sui tre gradini (testa davanti, cuore in mezzo, fondo dietro).
// Le schede insegnano cosa sono davvero: naturali, molecole o accordi ricostruiti in laboratorio.
// Attività inventata: niente numeri di vendita o recensioni.

export type Gradino = "testa" | "cuore" | "fondo";
export type Famiglia = "agrumi" | "erbe" | "spezie" | "fiori" | "legni" | "resine" | "muschi" | "minerali";
export type Tipo = "naturale" | "molecola" | "accordo";

export type Materia = {
  id: string;
  nome: string;
  gradino: Gradino;
  famiglia: Famiglia;
  tipo: Tipo;
  sa: string; // a cosa somiglia, in parole semplici
  come: string; // da dove viene / come si fa
  liquido: Liquido; // colore della boccetta sull'organo
};

export type Liquido = "chiaro" | "oro" | "ambra" | "verde" | "scuro" | "latte";

export const FAMIGLIE: Record<Famiglia, { nome: string; spiega: string }> = {
  agrumi: { nome: "Agrumi e frutti", spiega: "Le prime cose che senti e le prime che se ne vanno: luce, succo, buccia." },
  erbe: { nome: "Erbe e foglie", spiega: "Il verde: erba tagliata, foglie bagnate, semi aromatici. Danno freschezza e un po' di amaro." },
  spezie: { nome: "Spezie", spiega: "Pizzicano il naso all'inizio e scaldano la pelle dopo. Poche gocce cambiano tutto." },
  fiori: { nome: "Fiori", spiega: "Il cuore di quasi ogni profumo. Molti fiori non si possono distillare: si ricostruiscono." },
  legni: { nome: "Legni e radici", spiega: "Lo scheletro del profumo: secchi, terrosi o fumosi, restano sulla pelle per ore." },
  resine: { nome: "Resine e balsami", spiega: "Lacrime di alberi, semi e foglie stagionate: dolci, caldi, lenti a svanire." },
  muschi: { nome: "Muschi e note morbide", spiega: "L'odore di pelle pulita, di tessuto, di carta. Tengono insieme tutto il resto." },
  minerali: { nome: "Minerali e accordi d'aria", spiega: "Pietra, terra, gelo: odori che in natura non si possono raccogliere in un flacone." },
};

export const TIPI: Record<Tipo, string> = {
  naturale: "Naturale",
  molecola: "Molecola",
  accordo: "Accordo",
};

export const SPIEGA_TIPI: Record<Tipo, string> = {
  naturale: "Estratta da una pianta: distillata, spremuta o lasciata in solvente.",
  molecola: "Un singolo odore costruito in laboratorio: pulito, stabile, spesso più sostenibile.",
  accordo: "Più materie mescolate per ricreare un odore che non si può estrarre.",
};

export const MATERIE: Materia[] = [
  // ---------- testa ----------
  { id: "aldeidi", nome: "aldeidi", gradino: "testa", famiglia: "minerali", tipo: "molecola", liquido: "chiaro", sa: "Sapone, lenzuola stirate, l'aria fredda appena apri la finestra.", come: "Molecole di sintesi rese famose dai profumi degli anni Venti. Ne bastano tracce." },
  { id: "pera-acerba", nome: "pera acerba", gradino: "testa", famiglia: "agrumi", tipo: "accordo", liquido: "verde", sa: "La buccia verde e croccante, prima che la pera diventi dolce.", come: "La pera non si distilla: è un accordo di note fruttate e verdi." },
  { id: "pepe-nero", nome: "pepe nero", gradino: "testa", famiglia: "spezie", tipo: "naturale", liquido: "scuro", sa: "Pizzica e asciuga, come il pepe appena macinato.", come: "Olio essenziale distillato dai grani secchi." },
  { id: "menta-secca", nome: "menta secca", gradino: "testa", famiglia: "erbe", tipo: "naturale", liquido: "verde", sa: "Più tisana che chewing-gum: fresca ma polverosa.", come: "Olio di menta distillato dalle foglie, ammorbidito con note di erba secca." },
  { id: "foglie-bagnate", nome: "foglie bagnate", gradino: "testa", famiglia: "erbe", tipo: "accordo", liquido: "verde", sa: "Un viale di pioppi dopo la pioggia.", come: "Accordo verde: la molecola dell'erba tagliata con assoluta di foglia di violetta." },
  { id: "bergamotto", nome: "bergamotto", gradino: "testa", famiglia: "agrumi", tipo: "naturale", liquido: "oro", sa: "Agrume elegante, meno dolce del limone, con un fondo di tè.", come: "Olio spremuto a freddo dalla buccia; quasi tutto quello del mondo viene dalla Calabria." },
  { id: "violetta", nome: "violetta", gradino: "testa", famiglia: "fiori", tipo: "molecola", liquido: "latte", sa: "Polvere di cipria, caramella di una volta.", come: "Il fiore non si estrae: il suo odore si ricostruisce con molecole chiamate iononi." },
  { id: "cardamomo", nome: "cardamomo", gradino: "testa", famiglia: "spezie", tipo: "naturale", liquido: "chiaro", sa: "Spezia fresca, quasi canforata, che ricorda il caffè arabo.", come: "Olio distillato dai semi dei baccelli verdi." },
  { id: "buccia-arancia", nome: "buccia d'arancia", gradino: "testa", famiglia: "agrumi", tipo: "naturale", liquido: "oro", sa: "Le dita dopo aver sbucciato un'arancia.", come: "Olio spremuto a freddo dalle bucce, come si fa da secoli in Sicilia." },
  { id: "finocchio", nome: "finocchio selvatico", gradino: "testa", famiglia: "erbe", tipo: "naturale", liquido: "chiaro", sa: "Anice, liquirizia leggera, bordo dei fossi d'estate.", come: "Olio distillato dai semi." },
  { id: "ginepro", nome: "ginepro", gradino: "testa", famiglia: "spezie", tipo: "naturale", liquido: "chiaro", sa: "Resina fresca e bacche: lo stesso odore del gin.", come: "Olio distillato dalle bacche mature." },
  { id: "pera-fredda", nome: "pera fredda", gradino: "testa", famiglia: "agrumi", tipo: "accordo", liquido: "chiaro", sa: "Una pera presa dal frigo: succosa e appena acquosa.", come: "Accordo di note fruttate con molecole fredde, quasi metalliche." },
  // riserva dell'organo (non in collezione)
  { id: "limone", nome: "limone", gradino: "testa", famiglia: "agrumi", tipo: "naturale", liquido: "oro", sa: "Acido, brillante, svanisce in pochi minuti.", come: "Olio spremuto a freddo dalla buccia. In bottega, non in questa collezione." },
  { id: "lavanda", nome: "lavanda", gradino: "testa", famiglia: "erbe", tipo: "naturale", liquido: "chiaro", sa: "Armadio pulito, erba aromatica, un po' di legno.", come: "Distillata dai fiori in estate. In bottega, non in questa collezione." },
  { id: "galbano", nome: "galbano", gradino: "testa", famiglia: "erbe", tipo: "naturale", liquido: "verde", sa: "Il verde più amaro che esista: gambo spezzato.", come: "Resina di una pianta iraniana. In bottega, non in questa collezione." },
  { id: "chiodi-garofano", nome: "chiodi di garofano", gradino: "testa", famiglia: "spezie", tipo: "naturale", liquido: "ambra", sa: "Spezia calda, da vin brulé.", come: "Olio distillato dai boccioli secchi. In bottega, non in questa collezione." },

  // ---------- cuore ----------
  { id: "iris", nome: "iris", gradino: "cuore", famiglia: "fiori", tipo: "naturale", liquido: "latte", sa: "Cipria, carota cruda, pelle fresca.", come: "Viene dalle radici, non dal fiore: si lasciano seccare tre anni prima di distillarle. Una delle materie più care." },
  { id: "riso", nome: "riso", gradino: "cuore", famiglia: "muschi", tipo: "accordo", liquido: "latte", sa: "Amido, vapore di pentola, la camicia appena stirata.", come: "Accordo morbido ispirato alle risaie intorno a Vercelli e Novara." },
  { id: "pietra-bagnata", nome: "pietra bagnata", gradino: "cuore", famiglia: "minerali", tipo: "accordo", liquido: "chiaro", sa: "Il muro dei bastioni dopo la notte.", come: "Accordo minerale: note fredde e salate con una traccia di terra." },
  { id: "incenso", nome: "incenso", gradino: "cuore", famiglia: "resine", tipo: "naturale", liquido: "oro", sa: "Chiesa vuota, pietra e fumo leggero.", come: "Resina di olibano raccolta incidendo la corteccia degli alberi di Boswellia." },
  { id: "vetiver", nome: "vetiver", gradino: "cuore", famiglia: "legni", tipo: "naturale", liquido: "ambra", sa: "Radici, terra umida, un filo di fumo.", come: "Olio distillato dalle radici di un'erba alta; il più noto viene da Haiti." },
  { id: "giunco", nome: "giunco", gradino: "cuore", famiglia: "erbe", tipo: "accordo", liquido: "verde", sa: "Canne lungo il fiume, acqua ferma.", come: "Accordo verde e acquatico costruito in bottega." },
  { id: "feltro", nome: "feltro", gradino: "cuore", famiglia: "muschi", tipo: "accordo", liquido: "latte", sa: "Lana calda, vapore delle presse, la fodera di un cappello.", come: "Accordo di Nebbia: muschi, una traccia di cuoio e note di lana." },
  { id: "tabacco", nome: "tabacco biondo", gradino: "cuore", famiglia: "resine", tipo: "naturale", liquido: "ambra", sa: "Foglie seccate, miele, fieno. Non è l'odore della sigaretta.", come: "Assoluta estratta dalle foglie di tabacco stagionate." },
  { id: "basilico", nome: "basilico", gradino: "cuore", famiglia: "erbe", tipo: "naturale", liquido: "verde", sa: "Cassette del mercato, foglia strofinata tra le dita.", come: "Olio distillato dalle foglie fresche." },
  { id: "fieno", nome: "fieno", gradino: "cuore", famiglia: "erbe", tipo: "naturale", liquido: "oro", sa: "Erba secca al sole, un po' di mandorla.", come: "Assoluta di fieno, ricca di cumarina, la stessa molecola della fava tonka." },
  { id: "neve", nome: "neve", gradino: "cuore", famiglia: "minerali", tipo: "accordo", liquido: "chiaro", sa: "Il naso freddo, l'aria pulita di una mattina gelata.", come: "Accordo di aldeidi e note fredde: la neve non ha un odore da estrarre." },
  { id: "fiori-arancio", nome: "fiori d'arancio", gradino: "cuore", famiglia: "fiori", tipo: "naturale", liquido: "oro", sa: "Fiore bianco, miele, acqua di fiori dei dolci di Pasqua.", come: "Distillati dai fiori dell'arancio amaro: l'olio si chiama neroli." },
  // riserva
  { id: "rosa", nome: "rosa", gradino: "cuore", famiglia: "fiori", tipo: "naturale", liquido: "oro", sa: "Petalo, miele, un po' di limone.", come: "Servono circa 4 tonnellate di petali per un chilo di olio. In bottega, non in questa collezione." },
  { id: "gelsomino", nome: "gelsomino", gradino: "cuore", famiglia: "fiori", tipo: "naturale", liquido: "ambra", sa: "Fiore bianco notturno, intenso.", come: "Fiori raccolti all'alba. In bottega, non in questa collezione." },
  { id: "mirra", nome: "mirra", gradino: "cuore", famiglia: "resine", tipo: "naturale", liquido: "ambra", sa: "Resina amara, fungo, chiesa antica.", come: "Resina di un arbusto del Corno d'Africa. In bottega, non in questa collezione." },
  { id: "patchouli", nome: "patchouli", gradino: "cuore", famiglia: "legni", tipo: "naturale", liquido: "scuro", sa: "Terra, cantina, cioccolato amaro.", come: "Foglie fermentate e distillate. In bottega, non in questa collezione." },

  // ---------- fondo ----------
  { id: "muschio-bianco", nome: "muschio bianco", gradino: "fondo", famiglia: "muschi", tipo: "molecola", liquido: "latte", sa: "Pelle pulita, bucato.", come: "Molecole di sintesi: il muschio animale non si usa più da decenni." },
  { id: "terra-bagnata", nome: "terra bagnata", gradino: "fondo", famiglia: "minerali", tipo: "molecola", liquido: "scuro", sa: "La prima pioggia dopo giorni di secco.", come: "Geosmina: il naso la sente anche in quantità minuscole, per questo se ne usa pochissima." },
  { id: "cedro", nome: "cedro", gradino: "fondo", famiglia: "legni", tipo: "naturale", liquido: "oro", sa: "Matita appena temperata, cassetto di legno.", come: "Olio distillato dal legno e dagli scarti di segheria." },
  { id: "cuoio", nome: "cuoio", gradino: "fondo", famiglia: "resine", tipo: "accordo", liquido: "scuro", sa: "Sella, guanti, una borsa vecchia.", come: "Accordo affumicato: betulla e molecole che ricordano la pelle conciata." },
  { id: "muschio-quercia", nome: "muschio di quercia", gradino: "fondo", famiglia: "legni", tipo: "naturale", liquido: "verde", sa: "Sottobosco, corteccia umida, inchiostro.", come: "È un lichene. Le regole europee ne limitano la dose: se ne usa una versione depurata." },
  { id: "legno-bagnato", nome: "legno bagnato", gradino: "fondo", famiglia: "legni", tipo: "accordo", liquido: "ambra", sa: "Un tronco nell'acqua del Tanaro.", come: "Accordo di legni con note acquatiche e un po' di terra." },
  { id: "tonka", nome: "fava tonka", gradino: "fondo", famiglia: "resine", tipo: "naturale", liquido: "ambra", sa: "Mandorla, fieno, vaniglia leggera.", come: "Semi di un albero del Sud America, ricchi di cumarina." },
  { id: "ambra", nome: "ambra", gradino: "fondo", famiglia: "resine", tipo: "accordo", liquido: "ambra", sa: "Caldo, dolce, resinoso: la pelle d'inverno.", come: "Non è la pietra: è un accordo di labdano, benzoino e vaniglia." },
  { id: "carta", nome: "carta", gradino: "fondo", famiglia: "muschi", tipo: "accordo", liquido: "latte", sa: "Carta da pacchi, quaderno nuovo.", come: "Accordo asciutto di muschi, iris e un legno chiaro." },
  { id: "muschio", nome: "muschio", gradino: "fondo", famiglia: "muschi", tipo: "molecola", liquido: "latte", sa: "Morbido, caldo, vicino alla pelle.", come: "Muschi di sintesi più caldi del muschio bianco." },
  { id: "legni-chiari", nome: "legni chiari", gradino: "fondo", famiglia: "legni", tipo: "molecola", liquido: "chiaro", sa: "Tavola di abete, legno trasparente, quasi aria.", come: "Molecole legnose leggere che danno volume senza pesare." },
  { id: "ambretta", nome: "ambretta", gradino: "fondo", famiglia: "muschi", tipo: "naturale", liquido: "oro", sa: "Muschio vegetale, pera, pelle tiepida.", come: "Semi di un ibisco: l'unico muschio che viene da una pianta." },
  // riserva
  { id: "sandalo", nome: "sandalo", gradino: "fondo", famiglia: "legni", tipo: "naturale", liquido: "oro", sa: "Legno cremoso, latte, burro.", come: "Legno di alberi coltivati per decenni. In bottega, non in questa collezione." },
  { id: "vaniglia", nome: "vaniglia", gradino: "fondo", famiglia: "resine", tipo: "naturale", liquido: "scuro", sa: "Dolce, ma nel profumo meno di quanto pensi.", come: "Baccelli di un'orchidea fatti fermentare. In bottega, non in questa collezione." },
  { id: "benzoino", nome: "benzoino", gradino: "fondo", famiglia: "resine", tipo: "naturale", liquido: "ambra", sa: "Caramello, incenso dolce.", come: "Resina di un albero del Laos. In bottega, non in questa collezione." },
  { id: "labdano", nome: "labdano", gradino: "fondo", famiglia: "resine", tipo: "naturale", liquido: "scuro", sa: "Resina scura, cuoio, miele bruciato.", come: "Resina del cisto, un arbusto mediterraneo. In bottega, non in questa collezione." },
];

// Collega ogni nota dei profumi (scritta nel testo) alla sua materia.
const ALIAS: Record<string, string> = {
  "buccia d'arancia": "buccia-arancia",
  "finocchio selvatico": "finocchio",
  "tabacco biondo": "tabacco",
  "fiori d'arancio": "fiori-arancio",
  "fava tonka": "tonka",
};

export function materiaDaNota(nota: string): Materia | undefined {
  const id = ALIAS[nota] ?? nota.replace(/ /g, "-").replace(/'/g, "");
  return MATERIE.find((m) => m.id === id || m.nome === nota);
}

export function perGradino(g: Gradino) {
  return MATERIE.filter((m) => m.gradino === g);
}

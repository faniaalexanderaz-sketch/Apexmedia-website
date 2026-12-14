/* =============================================================
   BAGNARINO COWORKING — test del modello dei contenuti
   Il file api/_modello-coworking.json è l'elenco di tutto quello che
   la titolare può cambiare dall'app. Lo genera strumenti/modello.js
   leggendo le pagine: se una pagina cambia e il modello non viene
   rigenerato, questo test lo dice.
   ============================================================= */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const M = require('../strumenti/modello');

const TIPI = ['testo', 'testo-lungo', 'foto', 'interruttore'];
const VIETATE = /\b(hero|cta|seo|slug|footer|header|placeholder|tag|link|url|form|banner|meta)\b/i;

function campi(modello) {
  const tutti = [];
  modello.pagine.forEach(p => p.sezioni.forEach(s => s.campi.forEach(c => tutti.push(c))));
  return tutti;
}

test('il modello salvato è quello che esce dalle pagine di oggi', () => {
  const salvato = fs.readFileSync(M.USCITA, 'utf8');
  assert.equal(M.scritto(M.genera()), salvato,
    'Le pagine sono cambiate: rigenera il modello con "node strumenti/modello.js"');
});

test('ogni chiave compare una volta sola', () => {
  const viste = new Set();
  campi(M.genera()).forEach(c => {
    assert.ok(!viste.has(c.chiave), 'chiave doppia: ' + c.chiave);
    viste.add(c.chiave);
  });
  assert.ok(viste.size > 300, 'troppo pochi campi: ' + viste.size);
});

test('ogni campo ha tipo, etichetta e aiuto in parole semplici', () => {
  campi(M.genera()).forEach(c => {
    assert.ok(/^[a-z0-9]+\.[a-z0-9]+\.[a-z0-9_]+$/.test(c.chiave), 'chiave scritta male: ' + c.chiave);
    assert.ok(TIPI.includes(c.tipo), c.chiave + ': tipo ' + c.tipo);
    assert.ok(c.etichetta && c.aiuto, c.chiave + ': manca etichetta o aiuto');
    assert.ok(!VIETATE.test(c.etichetta + ' ' + c.aiuto), c.chiave + ': parola tecnica nell\'etichetta');
    if (c.tipo === 'foto') {
      assert.ok(c.base && c.base.url && typeof c.base.alt === 'string', c.chiave + ': foto senza base');
    } else {
      assert.equal(typeof c.base, 'string', c.chiave + ': base');
      assert.ok(c.max >= 20 && c.max % 10 === 0, c.chiave + ': max ' + c.max);
      assert.ok(c.base.length <= c.max, c.chiave + ': il testo di oggi supera il massimo');
      assert.ok(!/[<>]/.test(c.base), c.chiave + ': HTML nel testo');
    }
  });
});

test('pagine, sezioni ed elenchi sono completi', () => {
  const m = M.genera();
  assert.deepEqual(m.pagine.map(p => p.id), ['home', 'prenota', 'prenotazione', 'card', 'errore', 'tutte']);
  m.pagine.forEach(p => p.sezioni.forEach(s => {
    assert.ok(s.nome && s.spiegazione, p.id + '.' + s.id + ': manca nome o spiegazione');
    assert.ok(s.campi.length > 0, p.id + '.' + s.id + ': sezione vuota');
  }));
  assert.deepEqual(m.elenchi.map(e => e.id).sort(), ['faq', 'passi', 'servizi']);
  m.elenchi.forEach(e => {
    assert.ok(e.nome && e.spiegazione && e.voce && e.max >= e.base.length, e.id);
    const ids = new Set();
    e.base.forEach(v => {
      assert.ok(v.id && !ids.has(v.id), e.id + ': voce senza nome o doppia');
      ids.add(v.id);
      assert.equal(typeof v.visibile, 'boolean');
      e.campi.forEach(c => assert.equal(typeof v[c.chiave], 'string', e.id + '.' + v.id + '.' + c.chiave));
    });
  });
  assert.deepEqual(m.prezzi, []);
});

test('i segnaposto usati nei testi esistono tutti', () => {
  const m = M.genera();
  const noti = new Set(m.segnaposto.map(s => s.nome));
  /* quelli che valgono solo dentro una frase scritta dal programma */
  const locali = ['quando', 'numero', 'nome', 'giorno', 'scadenza', 'inizio', 'fine', 'whatsapp', 'prezzo', 'ora'];
  campi(m).forEach(c => {
    if (typeof c.base !== 'string') return;
    (c.base.match(/\{[^{}]+\}/g) || []).forEach(s => {
      const nome = s.slice(1, -1);
      assert.ok(noti.has(nome) || locali.includes(nome), c.chiave + ': segnaposto sconosciuto ' + s);
    });
  });
});

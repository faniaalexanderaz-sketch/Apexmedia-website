// Link wa.me con messaggio già scritto e personalizzato.
// I contatti finti della demo non hanno un numero vero: per loro il link apre WhatsApp
// col messaggio pronto e lascia scegliere il destinatario (così non scriviamo a sconosciuti).
// Il numero viene usato solo quando l'ha inserito una persona nella demo (telefonoVero).

import { CORSI, NOME_ABBONAMENTO, PREZZO_ABBONAMENTO } from "@/data/catalogo";
import { dataBreve } from "@/lib/date";
import type { Iscritto, Lead } from "@/lib/tipi";

function numero(tel: string) {
  let n = tel.replace(/[^\d+]/g, "");
  if (n.startsWith("+")) n = n.slice(1);
  else if (n.startsWith("00")) n = n.slice(2);
  else if (n.length <= 10) n = "39" + n;
  return n;
}

export function linkWhatsApp(testo: string, tel?: string, vero?: boolean) {
  const t = encodeURIComponent(testo);
  return vero && tel ? `https://wa.me/${numero(tel)}?text=${t}` : `https://wa.me/?text=${t}`;
}

const primo = (nome: string) => nome.trim().split(" ")[0];

export function messaggioLead(l: Lead, firma: string) {
  const corso = l.corsoInteresse ? CORSI[l.corsoInteresse].nome : "Functional";
  const giorno = l.giornoPreferito ? l.giornoPreferito.toLowerCase() : "questa settimana";
  switch (l.fase) {
    case "nuovo":
      return `Ciao ${primo(l.nome)}, sono ${firma} di Kinetica. Ho visto la tua richiesta per la prova gratuita di ${corso}. Ti andrebbe bene ${giorno}? Dimmi tu l'orario: alla prova ti seguiamo noi per tutta la lezione.`;
    case "contattato":
      return `Ciao ${primo(l.nome)}, sono ${firma} di Kinetica. Ti scrivo per fissare la prova gratuita di ${corso}: ${giorno} ho ancora qualche posto. Quale orario preferisci?`;
    case "prova":
      return `Ciao ${primo(l.nome)}, ti aspettiamo alla prova di ${corso}! Porta scarpe da ginnastica pulite, un asciugamano e una borraccia. Arriva 10 minuti prima così ti mostriamo lo spogliatoio. ${firma}, Kinetica`;
    case "provaFatta":
      return `Ciao ${primo(l.nome)}, com'è andata la prova di ${corso}? Se vuoi continuare, con il trimestrale spendi 70 € al mese e hai una seduta di valutazione con il trainer. Ti tengo il posto? ${firma}, Kinetica`;
    case "iscritto":
      return `Ciao ${primo(l.nome)}, ti diamo il benvenuto in Kinetica! Dall'area clienti prenoti i corsi e trovi il QR per entrare. Per qualsiasi cosa scrivimi qui. ${firma}`;
    case "perso":
      return `Ciao ${primo(l.nome)}, sono ${firma} di Kinetica. Abbiamo aggiunto nuovi orari: se ti va di riprovare, la prova gratuita è sempre valida.`;
  }
}

export function messaggioRinnovo(m: Iscritto, firma: string) {
  const a = m.abbonamento;
  return `Ciao ${m.nome}, sono ${firma} di Kinetica. Il tuo abbonamento ${NOME_ABBONAMENTO[a.tipo].toLowerCase()} scade il ${dataBreve(a.scadenza)}. Per rinnovarlo bastano due tocchi dall'app (Profilo > Rinnova), oppure passa al banco. Il ${NOME_ABBONAMENTO[a.tipo].toLowerCase()} costa ${PREZZO_ABBONAMENTO[a.tipo]} €. A presto in sala!`;
}

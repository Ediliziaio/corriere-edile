import type { Block } from "@/data/fullArticles";

/**
 * Richiami: una frase del testo ripresa a margine, come si fa sui giornali di carta,
 * per dare respiro agli articoli lunghi. La frase è già nell'articolo, parola per parola:
 * qui la si sceglie soltanto, e in pagina entra da un attributo, così il testo non si duplica.
 *
 * Restituisce { indice del blocco davanti a cui va messa → frase }.
 */
const INIZI_NO =
  /^(quest[oaie]|quell[oaie]|ess[aeio]|ciò|tale|tali|inoltre|infine|poi|anche|ma|però|così|invece|quindi|perciò|per questo|in questo|in tal|allo stesso|nello stesso|lo stesso|la stessa|dopo|qui|si |è |sono |ha |il primo|il secondo|la prima|la seconda|altr[oaie]|entrambi|una volta|per esempio|ad esempio|nell['’]esempio|l['’]esempio|l['’]altr|in particolare|in pratica|nel caso|quando quel|se una parte|le riportiamo|ciascun|chi legge|immagina|domanda |nel prospetto|se a un certo|se ci sono|se in azienda|tieni|classifica|individua|indica |e |o |né )/i;

/** Rimandi a qualcosa detto prima, o numeri dell'esempio: fuori dal testo non si capiscono. */
const RIMANDI =
  /\b(quell?[oaie]?|quest[oaie]|il caso|che seguono|esempio|ipotetic\w+|quindi|entrambi|ne|\w+(ar|er|ir)(l[oaie]|ne)|\w+(al|il)o|euro|dossier|foglio|quattro|va poi|secondo campo|secondo percorso|obiettivo|seconda persona)\b/i;
/** «Non usare…» è un consiglio e si legge da solo; «Non propone…» ha il soggetto altrove. */
const NON_SENZA_SOGGETTO = /^non (?!\w+(are|ere|ire)\b|tutt|occorre )/i;

const pulita = (t: string) => t.replace(/\*\*/g, "").trim();

function frasi(testo: string): string[] {
  return pulita(testo).split(/(?<=[a-zà-ù0-9»”)][.?!])\s+(?=[A-ZÀ-Ù«“])/);
}

/** Più alto è, meglio regge da sola: una regola secca, con un verbo che decide. */
function voto(f: string): number {
  if (f.length < 60 || f.length > 135 || INIZI_NO.test(f) || RIMANDI.test(f) || NON_SENZA_SOGGETTO.test(f) || /[[\]():;]|€|\d{3,}|n\. |art\. /.test(f) || !f.endsWith(".")) return 0;
  let v = 1;
  if (/\bnon\b/i.test(f)) v += 2;
  if (/\b(prima|deve|devono|serve|basta|occorre|significa|cambia|va|vanno|può)\b/i.test(f)) v += 1;
  if (f.length >= 75 && f.length <= 115) v += 1;
  if ((f.match(/,/g) ?? []).length > 1) v -= 1;
  return v;
}

export function richiami(body: Block[], massimo = 3): Map<number, string> {
  const esito = new Map<number, string>();
  if (body.filter((b) => b.type === "p").length < 14) return esito;
  const inizi = body.flatMap((b, i) => (b.type === "h2" ? [i] : []));
  let ultima = -2;
  inizi.forEach((inizio, n) => {
    if (esito.size >= massimo || n - ultima < 2) return;
    const fine = inizi[n + 1] ?? body.length;
    const sezione = body.slice(inizio, fine);
    // Dove c'è già una tabella, una citazione o un elenco il muro è spezzato
    if (sezione.some((b) => b.type === "table" || b.type === "quote" || b.type === "list")) return;
    const par = sezione.flatMap((b, k) => (b.type === "p" ? [{ k, testo: b.text }] : []));
    if (par.length < 2) return;
    const scelta = par
      .flatMap(({ k, testo }) => frasi(testo).map((f) => ({ k, f, v: voto(f) })))
      .sort((a, b) => b.v - a.v)[0];
    if (!scelta || scelta.v < 3) return;
    // Mai sopra il titolo: al più presto davanti al secondo paragrafo della sezione
    esito.set(inizio + Math.max(par[1].k, Math.min(scelta.k, par[par.length - 1].k)), scelta.f);
    ultima = n;
  });
  return esito;
}

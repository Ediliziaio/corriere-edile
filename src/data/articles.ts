/**
 * Dati editoriali statici — Corriere Edile
 * Le news/card ora derivano dai 20 articoli reali in ./fullArticles.
 * Qui restano categorie di navigazione e le FAQ istituzionali della homepage.
 */

export const CATEGORIES = [
  "Attualità",
  "Normativa",
  "Bonus & Fisco",
  "Mercato",
  "Prodotti & Materiali",
  "Progetti",
  "Cantieri",
  "Eventi & Fiere",
];

/** FAQ homepage — con markup FAQPage JSON-LD (AEO: risposte dirette estraibili dagli answer engine) */
export const HOME_FAQS = [
  {
    "q": "Come verificare i bonus per lavori previsti nel 2027?",
    "a": "Identifica intervento, immobile, anno di spesa e soggetto che sostiene il costo. Controlla la data della guida e confronta requisiti e documenti con le fonti ufficiali dell’Agenzia delle Entrate e di ENEA. Una proposta o un annuncio non equivale a una misura già applicabile: fai verificare il caso prima di assumere impegni basati su una detrazione."
  },
  {
    "q": "Quali informazioni preparare prima di chiedere un preventivo edile?",
    "a": "Descrivi il lavoro, la località e i vincoli conosciuti. Raccogli fotografie ed elaborati già disponibili, distinguendo dati verificati e aspetti da approfondire durante il sopralluogo. Chiedi che la proposta separi lavorazioni comprese, esclusioni, alternative e informazioni ancora da confermare."
  },
  {
    "q": "Come confrontare due preventivi di ristrutturazione?",
    "a": "Verifica che riguardino lo stesso perimetro di lavori e le stesse condizioni. Confronta materiali, attività, documenti richiamati, esclusioni e passaggi ancora aperti. Se una voce non è chiara, chiedi una spiegazione collegata alla versione della proposta, invece di confrontare soltanto i totali."
  },
  {
    "q": "Come scegliere serramenti e materiali senza fermarsi al marchio?",
    "a": "Parti dalle esigenze dell’intervento e dalla configurazione proposta. Chiedi documenti del prodotto, chiarimenti sulla posa e indicazioni su uso e manutenzione. Fotografie e nomi dei materiali aiutano il confronto, ma non sostituiscono le verifiche del progetto e dei professionisti incaricati."
  }
];

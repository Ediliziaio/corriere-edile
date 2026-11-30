/**
 * Mappa categorie editoriali → slug URL e intro SEO.
 * Usata da Header, Footer, CategoryPage, breadcrumb articolo e sitemap.
 */
import { CATEGORIES } from "@/data/articles";

export interface CategoryInfo {
  name: string;
  slug: string;
  seoTitle: string;
  description: string;
  introduction: string;
  reviewedAt: string;
}

export const CATEGORY_LIST: CategoryInfo[] = [
  {
    "name": "Attualità",
    "slug": "attualita",
    "seoTitle": "Notizie edilizia: imprese, materiali e cantieri",
    "description": "Notizie sull’edilizia e guide per collegare tecnologie, materiali e decisioni di cantiere ai dati e ai documenti del proprio lavoro.",
    "introduction": "Notizie e letture operative per imprese, artigiani e professionisti. Parti dal cambiamento che interessa il tuo lavoro, confronta i riferimenti disponibili e scegli la guida che aiuta a formulare la prossima domanda.",
    "reviewedAt": "2026-11-30"
  },
  {
    "name": "Normativa",
    "slug": "normativa",
    "seoTitle": "Normativa edilizia: documenti e verifiche",
    "description": "Guide sulla normativa edilizia, sui documenti di progetto e sulle forniture: riferimenti da preparare per il confronto con il tecnico.",
    "introduction": "Il confronto su una norma richiede il caso concreto e i documenti che lo descrivono. Queste letture collegano rilievo, progetto, prodotti e modifiche di cantiere ai riferimenti da portare al professionista incaricato.",
    "reviewedAt": "2026-11-30"
  },
  {
    "name": "Bonus & Fisco",
    "slug": "bonus-fisco",
    "seoTitle": "Bonus edilizi: guide, spese e documenti",
    "description": "Bonus edilizi e fisco: guide e documenti per descrivere interventi, spese e questioni da verificare con tecnico e consulente.",
    "introduction": "Letture su incentivi, spese e documentazione dei lavori. Per pianificare un intervento nel 2027, raccogli le date previste, la descrizione dell’immobile e le domande da chiarire con tecnico e consulente. Ogni articolo storico resta riferito al proprio periodo.",
    "reviewedAt": "2026-11-30"
  },
  {
    "name": "Mercato",
    "slug": "mercato",
    "seoTitle": "Mercato edilizia: commesse, forniture e imprese",
    "description": "Mercato delle costruzioni, ricerca di commesse e confronto delle forniture. Guide per leggere i dati e preparare richieste più precise.",
    "introduction": "Dati di mercato, ricerca di opportunità e confronto delle forniture. Collega ogni analisi al suo periodo e al tipo di lavoro che stai organizzando; per le decisioni commerciali raccogli proposte e condizioni riferite al tuo progetto.",
    "reviewedAt": "2026-11-30"
  },
  {
    "name": "Prodotti & Materiali",
    "slug": "prodotti-materiali",
    "seoTitle": "Prodotti e materiali edili: scelta e documenti",
    "description": "Prodotti e materiali edili: guide per confrontare configurazioni, prestazioni dichiarate e documenti delle forniture prima della scelta.",
    "introduction": "Serramenti, isolanti e materiali da costruzione si confrontano partendo dall’impiego previsto. Raccogli configurazione, documenti e attività comprese nell’offerta, poi porta al tecnico le differenze che incidono sulla scelta e sulla posa.",
    "reviewedAt": "2026-11-30"
  },
  {
    "name": "Progetti",
    "slug": "progetti",
    "seoTitle": "Progetti edili: rilievi, disegni e lavorazioni",
    "description": "Progetti e ristrutturazioni: guide per collegare rilievo, tavole, revisioni e descrizione delle lavorazioni prima del confronto con l’impresa.",
    "introduction": "Dal rilievo alla descrizione delle lavorazioni: letture per mettere in relazione stato dei luoghi, disegni e scelte del progetto. Identifica i riferimenti prima di discutere misure, materiali, preventivi o modifiche.",
    "reviewedAt": "2026-11-30"
  },
  {
    "name": "Cantieri",
    "slug": "cantieri",
    "seoTitle": "Cantieri edili: organizzazione e controlli",
    "description": "Organizzazione del cantiere, sicurezza, posa e strumenti digitali. Guide per raccogliere dati, documentare chiarimenti e seguire le lavorazioni.",
    "introduction": "Organizzazione delle lavorazioni, documenti, sicurezza e strumenti digitali. Scegli il passaggio da chiarire e collega la domanda a un riferimento preciso: disegno, fornitura, attività prevista o dato da raccogliere durante il lavoro.",
    "reviewedAt": "2026-11-30"
  },
  {
    "name": "Eventi & Fiere",
    "slug": "eventi-fiere",
    "seoTitle": "Fiere edilizia: preparare visite e incontri",
    "description": "Fiere e incontri della filiera edile: archivio degli eventi e guide per preparare domande, documenti e confronti con i fornitori.",
    "introduction": "Appuntamenti e letture per preparare incontri con la filiera delle costruzioni. Le notizie sulle edizioni passate restano in archivio; per una visita nel 2027 verifica i dati dell’edizione sul sito dell’organizzatore e prepara le domande per gli espositori.",
    "reviewedAt": "2026-11-30"
  },
];

export function categoryUrl(nameOrSlug: string): string {
  const c = CATEGORY_LIST.find((c) => c.name === nameOrSlug || c.slug === nameOrSlug);
  return `/categoria/${c ? c.slug : nameOrSlug}/`;
}

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return CATEGORY_LIST.find((c) => c.slug === slug);
}

export function getCategoryByName(name: string): CategoryInfo | undefined {
  return CATEGORY_LIST.find((c) => c.name === name);
}

/** Verifica coerenza: tutte le categorie editoriali devono avere uno slug. */
if (process.env.NODE_ENV !== "production") {
  for (const c of CATEGORIES) {
    if (!getCategoryByName(c)) console.warn(`Categoria senza slug: ${c}`);
  }
}

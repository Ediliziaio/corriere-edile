/**
 * Registro redazione — base E-E-A-T del sito.
 *
 * Su contenuti YMYL (fisco, detrazioni, normativa tecnica) Google valuta
 * *chi* firma prima ancora di *cosa* è scritto. Una firma non cliccabile e
 * priva di entità verificabile è il punto debole tipico dei siti editoriali
 * che restano in "scansionata ma non indicizzata": il contenuto è buono ma
 * non è attribuibile a nessuno.
 *
 * Ogni autore qui diventa: una pagina /autore/<slug>/ indicizzabile, un
 * Person JSON-LD con @id stabile riferito da ogni articolo, e un archivio
 * delle firme che dà profondità di crawl al sito.
 */
import { SITE } from "@/lib/site";
import { ALL_ARTICLES } from "@/data/fullArticles";
import type { FullArticle } from "@/data/fullArticles/types";

export interface AuthorProfile {
  slug: string;
  name: string;
  role: string;
  bio: string;
  /** Aree di competenza — alimentano knowsAbout nel Person schema */
  expertise: string[];
  /** Titoli/qualifiche verificabili — alimentano hasCredential */
  credentials?: string[];
  /** Profili esterni verificati. Lasciare vuoto finché non esistono davvero:
   *  un sameAs verso un URL inesistente indebolisce l'entità invece di rafforzarla. */
  sameAs?: string[];
}

// Gli articoli sono firmati dalla redazione: nessun profilo personale
// finché non ci sono persone reali e verificabili da presentare.
export const AUTHORS: AuthorProfile[] = [];

/** URL canonico della pagina autore (sempre con trailing slash). */
export function authorUrl(slug: string): string {
  return `/autore/${slug}/`;
}

/** @id stabile dell'entità Person: riferito dagli articoli via author: { "@id": ... }. */
export function authorId(slug: string): string {
  return `${SITE.url}/autore/${slug}/#person`;
}

export function getAuthorBySlug(slug: string): AuthorProfile | undefined {
  return AUTHORS.find((a) => a.slug === slug);
}

/** Risolve la firma testuale presente nei dati articolo verso il profilo redazione. */
export function getAuthorByName(name: string): AuthorProfile | undefined {
  return AUTHORS.find((a) => a.name === name);
}

/** Articoli firmati da un autore, dal più recente. */
export function getArticlesByAuthor(name: string): FullArticle[] {
  return ALL_ARTICLES.filter((a) => a.author.name === name).sort(
    (x, y) => +new Date(y.published) - +new Date(x.published),
  );
}

/** Person JSON-LD completo — usato nella pagina autore. */
export function personJsonLd(a: AuthorProfile) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": authorId(a.slug),
    name: a.name,
    url: `${SITE.url}${authorUrl(a.slug)}`,
    jobTitle: a.role,
    description: a.bio,
    knowsAbout: a.expertise,
    ...(a.credentials?.length
      ? {
          hasCredential: a.credentials.map((c) => ({
            "@type": "EducationalOccupationalCredential",
            name: c,
          })),
        }
      : {}),
    ...(a.sameAs?.length ? { sameAs: a.sameAs } : {}),
    worksFor: { "@id": `${SITE.url}/#organization` },
  };
}

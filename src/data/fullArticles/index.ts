import { ccnlEquivalenza } from "./ccnl-equivalenza";
import { fornituraPieOpera } from "./fornitura-pie-opera";
import { revisionePrezziTol } from "./revisione-prezzi-tol";
import { costoSaggiCapitolatoGaraLavori } from "./costo-saggi-capitolato-gara-lavori";
import { noloCaldoGaraLavori } from "./nolo-a-caldo-gara-lavori-verifica-prezzo";
import { avvalimentoGaraLavori } from "./avvalimento-gara-lavori-verifica-risorse";
import { conferimentoRifiutiDemolizioneGara } from "./conferimento-rifiuti-demolizione-gara";
import { corpoMisuraOfferta } from "./corpo-misura-offerta";
import { manodoperaGaraOre } from "./manodopera-gara-ore";
import { programmaGaraLombardia } from "./programma-gara-lombardia";
import { rettificaGaraLavori } from "./rettifica-gara-lavori";
import { sopralluogoGaraLavori } from "./sopralluogo-gara-lavori";
import { fideiussioneDigitale } from "./fideiussione-digitale";
import { garaLavoriLotti } from "./gara-lavori-lotti";
import { consegnaParzialeLavori } from "./consegna-parziale-lavori";
import { klimahouseVisita2027 } from "./klimahouse-2027-visita";
import { soccorsoChiarimenti } from "./soccorso-chiarimenti";
import { baseAstaQuadro } from "./base-asta-quadro";
import { fascicoloSubappalto } from "./fascicolo-subappalto";
import { applyEditorialRevisions } from "./revisions-20261127";
import { condono2027 } from "./condono-2027";
import { ecobonus2027Manovra } from "./ecobonus-2027-manovra";
import { ecobonus2027PompeCalore } from "./ecobonus-2027-pompe-calore";
import { contoTermicoPortaltermicoCorrettivo } from "./conto-termico-portaltermico-correttivo";
import { scadenzeBonus2026 } from "./scadenze-bonus-2026";
import { editorialNative } from "./editorial-native";
/**
 * Indice dati articoli completi — Corriere Edile
 * Unisce le quattro raccolte in ALL_ARTICLES (ordinati per data pubblicazione desc)
 * ed espone helper di lookup usati da homepage, articolo e sidebar.
 */
import type { FullArticle } from "./types";
import { ARTICLES_01_10 } from "./articles-01-10";
import { ARTICLES_11_20 } from "./articles-11-20";
import { ARTICLES_21_26 } from "./articles-21-26";
import { ARTICLES_27_32 } from "./articles-27-32";
import { ARTICLES_33_40 } from "./articles-33-40";

export * from "./types";

/** Tutti gli articoli, dal più recente al più vecchio (per `published`). */
export const ALL_ARTICLES: FullArticle[] = [
  ...ccnlEquivalenza,
  ...fornituraPieOpera,
  ...revisionePrezziTol,
  ...costoSaggiCapitolatoGaraLavori,
  ...noloCaldoGaraLavori,
  ...avvalimentoGaraLavori,
  ...corpoMisuraOfferta,
  ...conferimentoRifiutiDemolizioneGara,
  ...manodoperaGaraOre,
  ...programmaGaraLombardia,
  ...contoTermicoPortaltermicoCorrettivo,
  ...rettificaGaraLavori,
  ...sopralluogoGaraLavori,
  ...fideiussioneDigitale,
  ...garaLavoriLotti,
  ...consegnaParzialeLavori,
  ...klimahouseVisita2027,
  ...soccorsoChiarimenti,
  ...baseAstaQuadro,
  ...fascicoloSubappalto,
  ...ecobonus2027PompeCalore,
  ...scadenzeBonus2026,
  ...ecobonus2027Manovra,
  ...condono2027,
  ...editorialNative,
  ...ARTICLES_01_10,
  ...ARTICLES_11_20,
  ...ARTICLES_21_26,
  ...ARTICLES_27_32,
  ...ARTICLES_33_40,
].map(applyEditorialRevisions).sort((a, b) => new Date(b.published).getTime() - new Date(a.published).getTime());

/** Articolo in evidenza: il più recente in assoluto. */
export const FEATURED_ARTICLE: FullArticle = ALL_ARTICLES[0];

export function getArticleBySlug(slug: string): FullArticle | undefined {
  return ALL_ARTICLES.find((a) => a.slug === slug);
}

export function getArticlesByCategory(category: string): FullArticle[] {
  return ALL_ARTICLES.filter((a) => a.category === category);
}

/** Gli N articoli più recenti, opzionalmente escludendo slug (es. quello corrente). */
export function getLatestArticles(count: number, excludeSlug?: string): FullArticle[] {
  return ALL_ARTICLES.filter((a) => a.slug !== excludeSlug).slice(0, count);
}

/** Correlati risolti da slug a oggetti articolo (ignora slug mancanti). */
export function getRelatedArticles(slugs: string[]): FullArticle[] {
  return slugs
    .map((s) => getArticleBySlug(s))
    .filter((a): a is FullArticle => Boolean(a));
}

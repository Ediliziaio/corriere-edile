import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import { EIC_BOX, EIC_INFEED, EIC_STRIP, EIC_HALFPAGE } from "@/lib/adv";
import ArticleCard, {
  ArticleMeta,
  Copertina,
  Linguetta,
  Occhiello,
  Registro,
  RigaArticolo,
  articleUrl,
  conFoto,
} from "@/components/ArticleCard";
import { NewsletterBox, ProssimeFiere } from "@/components/Sidebar";
import FaqItem from "@/components/FaqAccordion";
import { jsonLd, absUrl } from "@/lib/site";
import { categoryUrl } from "@/lib/categories";
import { CATEGORIES, HOME_FAQS } from "@/data/articles";
import {
  ALL_ARTICLES,
  FEATURED_ARTICLE,
  getArticlesByCategory,
  type FullArticle,
} from "@/data/fullArticles";

/*
  FAQPage JSON-LD: le risposte dirette qui sotto diventano eleggibili
  per rich results e per l'estrazione da parte di answer engine / AI Overview (AEO/GEO).
  Title/description/canonical della home ereditati dal layout (metadata default).
*/
/*
  ItemList della home: dichiara esplicitamente l'ordine editoriale delle
  ultime notizie. Serve a Google per capire quale contenuto e' primario in
  homepage e ai motori generativi per estrarre "cosa c'e' di nuovo" sul sito.
*/
function homeItemList(items: { slug: string; title: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Ultime notizie — Corriere Edile",
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    numberOfItems: items.length,
    itemListElement: items.map((a, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absUrl(`/articolo/${a.slug}`),
      name: a.title,
    })),
  };
}

const FAQ_JSONLD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

/** Prima quelli con la foto, a parità di ordine: servono dove la foto regge il blocco. */
const primaConFoto = (l: FullArticle[]) => [...l.filter(conFoto), ...l.filter((a) => !conFoto(a))];

export default function Home() {
  // Ultime notizie nei dati strutturati: tutti gli articoli, in ordine di data
  const latest = ALL_ARTICLES;

  /*
    Ogni articolo compare UNA volta: apertura, spalla, notizie, focus, guide e
    infine il registro, che raccoglie tutti gli altri. Così la home resta corta
    ma continua a collegare ogni articolo pubblicato.
  */
  const usati = new Set<string>();
  const prendi = (lista: FullArticle[], n: number) => {
    const scelti = lista.filter((a) => !usati.has(a.slug)).slice(0, n);
    scelti.forEach((a) => usati.add(a.slug));
    return scelti;
  };

  const featured = FEATURED_ARTICLE;
  usati.add(featured.slug);
  const spalla = prendi(ALL_ARTICLES, 2);
  const colonna = prendi(ALL_ARTICLES, 5);
  const notizie = prendi(ALL_ARTICLES, 8);
  // Focus Normativa & Bonus: articoli reali delle due categorie fiscali/normative
  const focus = prendi(
    primaConFoto([...getArticlesByCategory("Normativa"), ...getArticlesByCategory("Bonus & Fisco")]),
    5
  );
  // Guide & Approfondimenti: contenuti evergreen (Progetti + Prodotti & Materiali)
  const guides = prendi(
    primaConFoto([...getArticlesByCategory("Progetti"), ...getArticlesByCategory("Prodotti & Materiali")]),
    3
  );
  const registro = CATEGORIES.map((c) => ({
    sezione: c,
    articoli: getArticlesByCategory(c).filter((a) => !usati.has(a.slug)),
  })).filter((g) => g.articoli.length > 0);
  const [focusApertura, ...focusAltri] = focus;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd([FAQ_JSONLD, homeItemList(latest)]) }}
      />

      {/* ============ Prima pagina ============ */}
      <section aria-labelledby="in-evidenza" className="pagina pt-5">
        <h1 id="in-evidenza" className="sr-only">
          Corriere Edile: imprese di costruzione, gare d'appalto e codice dei contratti
        </h1>
        <div className="grid gap-y-6 lg:grid-cols-12 lg:gap-y-0">
          {/* Apertura */}
          <article className="lg:col-span-6 lg:pr-6">
            {/* LCP: l'immagine di apertura non va mai lazy-loadata */}
            {conFoto(featured) && <Copertina article={featured} larghezza={1200} priority className="mb-4" />}
            <Occhiello article={featured} />
            <h2 className="titolo mt-1 text-[31px] leading-[35px] tracking-[-0.005em] sm:text-[42px] sm:leading-[46px]">
              <Link href={articleUrl(featured.slug)}>{featured.title}</Link>
            </h2>
            <p className="mt-3 text-[18px] leading-[27px] text-ink-2">{featured.excerpt}</p>
            <div className="mt-2.5">
              <ArticleMeta date={featured.published} readingTime={featured.readingTime} />
            </div>
          </article>

          {/* Spalla: due articoli con foto */}
          <div className="grid content-start gap-5 border-t border-filo pt-5 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-1 lg:border-l lg:border-t-0 lg:px-6 lg:pt-0">
            {spalla.map((a, i) => (
              <div key={a.slug} className={i > 0 ? "border-t border-filo pt-5 sm:border-t-0 sm:pt-0 lg:border-t lg:pt-5" : ""}>
                <ArticleCard article={a} sommario={false} priority={i === 0} />
              </div>
            ))}
          </div>

          {/* Colonna dei titoli */}
          <div className="border-t border-filo lg:col-span-3 lg:border-l lg:border-t-0 lg:pl-6">
            {colonna.map((a, i) => (
              <article key={a.slug} className={`border-filo py-3.5 ${i > 0 ? "border-t" : "lg:pt-0"} ${i === colonna.length - 1 ? "pb-0" : ""}`}>
                <Occhiello article={a} />
                <h3 className="titolo mt-0.5 text-[19px] leading-[24px]">
                  <Link href={articleUrl(a.slug)}>{a.title}</Link>
                </h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* AD: striscia dopo la prima pagina */}
      <AdSlot
        format="leaderboard"
        id="home_billboard_top"
        className="mt-8 px-4"
        creative={EIC_STRIP("home_billboard_top")}
        creativeMobile={EIC_INFEED("home_billboard_top")}
      />

      {/* ============ Ultime Notizie + colonna ============ */}
      <section aria-labelledby="ultime-notizie" className="pagina mt-10">
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div>
            <Linguetta id="ultime-notizie" titolo="Ultime Notizie">
              <Link href="/archivio" className="linguetta-link"><span className="sm:hidden">Archivio</span><span className="hidden sm:inline">Archivio completo: {latest.length} articoli</span></Link>
            </Linguetta>
            <div className="divide-y divide-filo">
              {notizie.map((a) => (
                <div key={a.slug} className="py-5">
                  <RigaArticolo article={a} />
                </div>
              ))}
            </div>
          </div>

          <aside aria-label="Contenuti correlati" className="grid content-start gap-8 sm:grid-cols-2 lg:grid-cols-1">
            <AdSlot format="mpu" id="home_mpu_sidebar" creative={EIC_BOX("home_mpu_sidebar")} />
            <ProssimeFiere />
            <NewsletterBox />
            {/* Mezza pagina 300×600 solo nella colonna del computer: sul telefono riempiva lo schermo */}
            <AdSlot format="halfpage" id="home_halfpage_sidebar" className="hidden lg:block" creative={EIC_HALFPAGE("home_halfpage_sidebar")} />
          </aside>
        </div>
      </section>

      {/* ============ Focus Normativa & Bonus — articoli reali delle due categorie ============ */}
      <section aria-labelledby="focus-normativa" className="pagina mt-10">
        <Linguetta id="focus-normativa" titolo={<>Focus Normativa &amp; Bonus</>}>
          <p className="hidden gap-5 sm:flex">
            <Link href={categoryUrl("Normativa")} className="linguetta-link">Tutta la Normativa</Link>
            <Link href={categoryUrl("Bonus & Fisco")} className="linguetta-link">Bonus &amp; Fisco</Link>
          </p>
        </Linguetta>
        <p className="pb-4 pt-3 text-[16px] leading-6 text-ink-2">
          Norme, aliquote e adempimenti: le guide aggiornate per imprese e professionisti.
        </p>
        <div className="grid gap-y-6 lg:grid-cols-12">
          {focusApertura && (
            <div className="lg:col-span-5 lg:pr-6">
              <ArticleCard article={focusApertura} />
            </div>
          )}
          <div className="grid content-start gap-x-6 gap-y-5 sm:grid-cols-2 lg:col-span-7 lg:border-l lg:border-filo lg:pl-6">
            {focusAltri.map((a) => (
              <article key={a.slug} className="border-t border-filo pt-4 lg:[&:nth-child(-n+2)]:border-t-0 lg:[&:nth-child(-n+2)]:pt-0">
                <Occhiello article={a} />
                <h3 className="titolo mt-0.5 text-[20px] leading-[25px]">
                  <Link href={articleUrl(a.slug)}>{a.title}</Link>
                </h3>
                <p className="mt-1.5 line-clamp-4 text-[16px] leading-[23px] text-ink-2">{a.excerpt}</p>
                <div className="mt-1.5"><ArticleMeta date={a.published} readingTime={a.readingTime} /></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Guide & Approfondimenti — evergreen (GEO) ============ */}
      <section aria-labelledby="guide" className="pagina mt-10">
        <Linguetta id="guide" titolo={<>Guide &amp; Approfondimenti</>}>
          <Link href={categoryUrl("Progetti")} className="linguetta-link"><span className="hidden sm:inline">Tutti i </span>Progetti</Link>
        </Linguetta>
        <div className="grid gap-y-6 pt-5 md:grid-cols-3">
          {guides.map((a, i) => (
            <div key={a.slug} className={`border-filo ${i > 0 ? "border-t pt-6 md:border-l md:border-t-0 md:pl-6 md:pt-0" : ""} ${i < guides.length - 1 ? "md:pr-6" : ""}`}>
              <ArticleCard article={a} />
            </div>
          ))}
        </div>
      </section>

      {/* ============ Registro: tutti gli altri articoli, per sezione e data ============ */}
      <section aria-labelledby="registro" className="pagina mt-10">
        <Linguetta id="registro" titolo="Il registro degli articoli">
          <Link href="/archivio" className="linguetta-link">Archivio<span className="hidden sm:inline"> completo</span></Link>
        </Linguetta>
        <div className="gap-x-10 pt-1 md:columns-2 xl:columns-3">
          {registro.map((g) => (
            <section key={g.sezione} aria-label={g.sezione} className="pt-4">
              <h3 className="break-after-avoid font-serif text-[19px] font-bold leading-6 text-navy">
                <Link href={categoryUrl(g.sezione)} className="hover:underline">{g.sezione}</Link>
              </h3>
              <Registro articles={g.articoli} livello="h4" />
            </section>
          ))}
        </div>
      </section>

      {/* ============ FAQ homepage ============ */}
      <section aria-labelledby="faq-home" className="pagina mt-10">
        <Linguetta id="faq-home" titolo="Domande frequenti sul mondo dell'edilizia" />
        <div className="gap-x-10 md:columns-2">
          {HOME_FAQS.map((f, i) => (
            <div key={i} className="break-inside-avoid"><FaqItem q={f.q} a={f.a} /></div>
          ))}
        </div>
      </section>

      {/* AD: leaderboard prima del footer */}
      <AdSlot
        format="leaderboard"
        id="home_leaderboard_footer"
        className="mt-10 px-4"
        creative={EIC_STRIP("home_leaderboard_footer")}
        creativeMobile={EIC_BOX("home_leaderboard_footer")}
      />
    </>
  );
}

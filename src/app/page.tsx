import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import { EIC_BOX, EIC_INFEED, EIC_STRIP, EIC_HALFPAGE } from "@/lib/adv";
import {
  ArticleMeta,
  Breve,
  Copertina,
  Linguetta,
  Occhiello,
  Registro,
  RigaArticolo,
  articleUrl,
  conFoto,
  conFotoLarga,
  fotoDi,
} from "@/components/ArticleCard";
import { renderRichText } from "@/lib/richText";
import { NewsletterBox, ProssimeFiere } from "@/components/Sidebar";
import FaqItem from "@/components/FaqAccordion";
import { jsonLd, absUrl } from "@/lib/site";
import { categoryUrl } from "@/lib/categories";
import { CATEGORIES, HOME_FAQS } from "@/data/articles";
import {
  ALL_ARTICLES,
  FEATURED_ARTICLE,
  getArticlesByCategory,
  type Block,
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

type Tabella = Extract<Block, { type: "table" }>;
const tabellaDi = (a: FullArticle) => a.body.find((b): b is Tabella => b.type === "table");

/** Lunghezza media delle celle: una tabella di numeri si legge anche in prima pagina, una di frasi no. */
const densita = (t: Tabella) => t.rows.flat().join("").length / t.rows.flat().length;

/** Il pezzo forte di una sezione, con foto larga. */
function Forte({ article, priority = false }: { article: FullArticle; priority?: boolean }) {
  return (
    <article>
      <Copertina article={article} larghezza={1200} priority={priority} className="mb-4" />
      <Occhiello article={article} data sezione={false} />
      <h3 className="titolo mt-1 text-[27px] leading-[32px] sm:text-[34px] sm:leading-[39px]">
        <Link href={articleUrl(article.slug)}>{article.title}</Link>
      </h3>
      <p className="mt-2.5 text-[18px] leading-[27px] text-ink-2">{article.excerpt}</p>
    </article>
  );
}

export default function Home() {
  // Ultime notizie nei dati strutturati: tutti gli articoli, in ordine di data
  const latest = ALL_ARTICLES;

  /*
    Ogni articolo compare UNA volta. L'apertura e le sezioni si riempiono da sole: il più
    recente apre, ogni sezione prende i suoi e sceglie il pezzo forte fra quelli con la foto.
    Chi non trova posto finisce nel registro in fondo, quindi resta sempre raggiungibile.
    I contenuti a pagamento stanno insieme, dichiarati, e non occupano i posti delle notizie.
  */
  const usati = new Set<string>();
  const redazionali = ALL_ARTICLES.filter((a) => !a.sponsor);
  const prendi = (lista: FullArticle[], n: number, filtro: (a: FullArticle) => boolean = () => true) => {
    const scelti = lista.filter((a) => !usati.has(a.slug) && filtro(a)).slice(0, n);
    scelti.forEach((a) => usati.add(a.slug));
    return scelti;
  };
  const sezione = (...nomi: string[]) => redazionali.filter((a) => nomi.includes(a.category));

  // Prima pagina: il più recente, poi un pezzo della stessa sezione e uno di un'altra
  const featured = FEATURED_ARTICLE;
  usati.add(featured.slug);
  const spalla = [
    ...prendi(redazionali, 1, (a) => conFotoLarga(a) && a.category === featured.category),
    ...prendi(redazionali, 1, (a) => conFotoLarga(a) && a.category !== featured.category),
  ];
  // Colonna: i più recenti, al massimo due per sezione, così la prima pagina non parla di una cosa sola
  const perSezione = new Map<string, number>();
  const colonna = prendi(redazionali, 4, (a) => {
    const n = perSezione.get(a.category) ?? 0;
    if (n >= (a.category === featured.category ? 1 : 2)) return false;
    perSezione.set(a.category, n + 1);
    return true;
  });

  const norme = sezione("Normativa");
  const [normaForte] = prendi(norme, 1, conFotoLarga);
  const normeMedie = prendi(norme, 3, conFoto);
  const normeBrevi = prendi(norme, 4);

  // Bonus: al posto della foto, il pezzo forte porta la tabella delle aliquote del suo articolo
  const bonus = sezione("Bonus & Fisco");
  const [bonusForte] = prendi(
    bonus.filter((a) => !usati.has(a.slug) && tabellaDi(a)).slice(0, 2)
      .sort((a, b) => densita(tabellaDi(a)!) - densita(tabellaDi(b)!)),
    1
  );
  const quadro = bonusForte && tabellaDi(bonusForte);
  const bonusMedi = prendi(bonus, 3, conFoto);
  const bonusBrevi = prendi(bonus, 1);

  const cantieri = sezione("Cantieri");
  const [cantiereForte] = prendi(cantieri, 1, (a) => Boolean(fotoDi(a)?.verticale));
  const cantieriMedi = prendi(cantieri, 3, conFoto);
  const cantieriBrevi = prendi(cantieri, 2);
  const mercato = sezione("Mercato");
  const [mercatoForte] = prendi(mercato, 1, (a) => Boolean(fotoDi(a)?.verticale));
  const mercatoMedi = prendi(mercato, 3, conFoto);
  const mercatoBrevi = prendi(mercato, 2);

  const vetrina = prendi(sezione("Prodotti & Materiali", "Progetti"), 4, (a) => Boolean(fotoDi(a)?.verticale));
  const vetrinaBrevi = prendi(sezione("Prodotti & Materiali", "Progetti"), 4);

  const attualita = sezione("Attualità");
  const [attualitaForte] = prendi(attualita, 1, (a) => Boolean(fotoDi(a)?.verticale));
  const attualitaMedi = [...prendi(attualita, 3), ...prendi(sezione("Eventi & Fiere"), 1, conFoto)];

  const sponsorizzati = prendi(ALL_ARTICLES, 6, (a) => Boolean(a.sponsor) && conFoto(a));

  const registro = CATEGORIES.map((c) => ({
    sezione: c,
    articoli: getArticlesByCategory(c).filter((a) => !usati.has(a.slug)),
  })).filter((g) => g.articoli.length > 0);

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
            <Copertina article={featured} larghezza={1200} formato="aspect-[16/9]" priority className="mb-4" />
            <Occhiello article={featured} />
            <h2 className="titolo mt-1 text-[32px] leading-[36px] tracking-[-0.005em] sm:text-[42px] sm:leading-[46px]">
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
              <article key={a.slug} className={`grid grid-cols-[116px_minmax(0,1fr)] gap-x-4 sm:block ${i > 0 ? "border-t border-filo pt-5 sm:border-t-0 sm:pt-0 lg:border-t lg:pt-5" : ""}`}>
                <Copertina article={a} priority={i === 0} formato="aspect-[4/3] sm:aspect-[16/9]" className="mt-1 sm:mb-3 sm:mt-0" />
                <div>
                  <Occhiello article={a} />
                  <h3 className="titolo mt-0.5 text-[20px] leading-[25px] sm:text-[21px] sm:leading-[26px]">
                    <Link href={articleUrl(a.slug)}>{a.title}</Link>
                  </h3>
                </div>
              </article>
            ))}
          </div>

          {/* Colonna dei titoli */}
          <div className="border-t border-filo lg:col-span-3 lg:border-l lg:border-t-0 lg:pl-6">
            {colonna.map((a, i) => (
              <article key={a.slug} className={`border-filo py-4 ${i > 0 ? "border-t" : "lg:pt-0"} ${i === colonna.length - 1 ? "pb-0" : ""}`}>
                <Occhiello article={a} />
                <h3 className="titolo mt-0.5 text-[20px] leading-[25px]">
                  <Link href={articleUrl(a.slug)}>{a.title}</Link>
                </h3>
                {i === 0 && <p className="mt-1.5 text-[16px] leading-[23px] text-ink-2">{a.excerpt}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* AD: striscia dopo la prima pagina */}
      <AdSlot
        format="leaderboard"
        id="home_billboard_top"
        className="mt-9 px-4"
        creative={EIC_STRIP("home_billboard_top")}
        creativeMobile={EIC_INFEED("home_billboard_top")}
      />

      {/* ============ Normativa: pezzo forte a sinistra, tre medi a destra, quattro brevi sotto ============ */}
      {normaForte && (
        <section aria-labelledby="normativa" className="pagina mt-10">
          <Linguetta id="normativa" titolo="Normativa e gare">
            <Link href={categoryUrl("Normativa")} className="linguetta-link">Tutta la Normativa</Link>
          </Linguetta>
          <div className="grid gap-x-8 gap-y-6 pt-4 lg:grid-cols-12">
            <div className="lg:col-span-7"><Forte article={normaForte} /></div>
            <div className="lg:col-span-5 lg:border-l lg:border-filo lg:pl-8">
              {normeMedie.map((a, i) => (
                <div key={a.slug} className={`border-filo ${i > 0 ? "mt-5 border-t pt-5" : "border-t pt-5 lg:border-t-0 lg:pt-0"}`}>
                  <RigaArticolo article={a} sezione={false} />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-6 grid gap-x-8 border-filo sm:grid-cols-2 lg:grid-cols-4 lg:border-t">
            {normeBrevi.map((a) => (
              <div key={a.slug} className="border-t border-filo py-4 lg:border-t-0 lg:pb-0"><Breve article={a} /></div>
            ))}
          </div>
        </section>
      )}

      {/* ============ Bonus: la tabella vera al posto della foto, su carta ocra ============ */}
      {bonusForte && quadro && (
        <section aria-labelledby="bonus" className="mt-10 bg-ocra-carta pb-9 pt-7">
          <div className="pagina">
            <Linguetta id="bonus" titolo={<>Bonus &amp; Fisco</>}>
              <Link href={categoryUrl("Bonus & Fisco")} className="linguetta-link">Tutti i bonus</Link>
            </Linguetta>
            <div className="grid gap-x-10 gap-y-7 pt-4 lg:grid-cols-[minmax(0,1fr)_300px]">
              <div className="min-w-0">
                <article>
                  <Occhiello article={bonusForte} data sezione={false} />
                  <h3 className="titolo mt-1 max-w-[26ch] text-[27px] leading-[32px] sm:max-w-none sm:text-[34px] sm:leading-[39px]">
                    <Link href={articleUrl(bonusForte.slug)}>{bonusForte.title}</Link>
                  </h3>
                  <p className="mt-2.5 text-[18px] leading-[27px] text-ink-2">{bonusForte.excerpt}</p>
                  <div className="quadro quadro-pagina mt-4 bg-white">
                    <table>
                      <caption className="px-3">{quadro.caption && renderRichText(quadro.caption)}</caption>
                      <thead><tr>{quadro.head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
                      <tbody>
                        {quadro.rows.slice(0, 5).map((r, i) => (
                          <tr key={i}>{r.map((c, j) => j === 0 ? <th key={j} scope="row">{renderRichText(c)}</th> : <td key={j}>{renderRichText(c)}</td>)}</tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>
              </div>
              <div className="colonna flex flex-col gap-6">
                <AdSlot format="mpu" id="home_mpu_sidebar" className="order-last lg:order-none" creative={EIC_BOX("home_mpu_sidebar")} />
                {bonusBrevi.map((a) => (
                  <div key={a.slug} className="border-t border-filo-2 pt-4"><Breve article={a} sommario /></div>
                ))}
              </div>
            </div>
            <div className="mt-7 grid gap-x-8 gap-y-5 border-t border-filo-2 pt-6 md:grid-cols-3">
              {bonusMedi.map((a) => (
                <article key={a.slug} className="grid grid-cols-[116px_minmax(0,1fr)] gap-x-4 lg:grid-cols-[132px_minmax(0,1fr)]">
                  <Copertina article={a} formato="aspect-[4/5]" className="mt-1 self-start" />
                  <div>
                    <Occhiello article={a} data sezione={false} />
                    <h3 className="titolo mt-0.5 text-[20px] leading-[25px]"><Link href={articleUrl(a.slug)}>{a.title}</Link></h3>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ Cantieri e Mercato: fascia scura, foto in piedi ============ */}
      <section aria-label="Cantieri e Mercato" className="fascia pb-10 pt-8">
        <div className="pagina grid gap-x-10 gap-y-10 lg:grid-cols-2">
          {[
            { nome: "Cantieri", forte: cantiereForte, medi: cantieriMedi, brevi: cantieriBrevi },
            { nome: "Mercato", forte: mercatoForte, medi: mercatoMedi, brevi: mercatoBrevi },
          ].map(({ nome, forte, medi, brevi }) => (
            <section key={nome} aria-labelledby={`sez-${nome}`}>
              <Linguetta id={`sez-${nome}`} titolo={nome}>
                <Link href={categoryUrl(nome)} className="linguetta-link">Tutta la sezione</Link>
              </Linguetta>
              {forte && (
                <article className="grid gap-x-6 pt-4 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
                  <Copertina article={forte} larghezza={560} formato="aspect-[4/3] sm:aspect-[4/5]" className="mb-3 sm:mb-0" />
                  <div>
                    <Occhiello article={forte} data sezione={false} />
                    <h3 className="titolo mt-1 text-[27px] leading-[32px] lg:text-[30px] lg:leading-[35px]">
                      <Link href={articleUrl(forte.slug)}>{forte.title}</Link>
                    </h3>
                    <p className="mt-2.5 text-[17px] leading-[26px]">{forte.excerpt}</p>
                  </div>
                </article>
              )}
              <div className="mt-6">
                {medi.map((a) => (
                  <article key={a.slug} className="grid grid-cols-[116px_minmax(0,1fr)] gap-x-4 border-t border-white/20 py-4">
                    <Copertina article={a} formato="aspect-[4/3]" className="mt-1 self-start" />
                    <div>
                      <Occhiello article={a} data sezione={false} />
                      <h3 className="titolo mt-0.5 text-[20px] leading-[25px]"><Link href={articleUrl(a.slug)}>{a.title}</Link></h3>
                    </div>
                  </article>
                ))}
                {brevi.map((a) => (
                  <div key={a.slug} className="border-t border-white/20 py-4"><Breve article={a} /></div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      {/* ============ Prodotti e Progetti: vetrina di quattro foto in piedi ============ */}
      <section aria-labelledby="vetrina" className="pagina mt-10">
        <Linguetta id="vetrina" titolo="Prodotti, materiali e progetti">
          <p className="hidden gap-5 sm:flex">
            <Link href={categoryUrl("Prodotti & Materiali")} className="linguetta-link">Prodotti &amp; Materiali</Link>
            <Link href={categoryUrl("Progetti")} className="linguetta-link">Progetti</Link>
          </p>
        </Linguetta>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 pt-4 sm:gap-x-6 lg:grid-cols-4">
          {vetrina.map((a) => (
            <article key={a.slug}>
              <Copertina article={a} formato="aspect-[4/5]" className="mb-3" />
              <Occhiello article={a} />
              <h3 className="titolo mt-0.5 text-[18px] leading-[23px] sm:text-[21px] sm:leading-[26px]"><Link href={articleUrl(a.slug)}>{a.title}</Link></h3>
            </article>
          ))}
        </div>
        <div className="mt-6 grid gap-x-8 border-filo sm:grid-cols-2 lg:grid-cols-4 lg:border-t">
          {vetrinaBrevi.map((a) => (
            <div key={a.slug} className="border-t border-filo py-4 lg:border-t-0 lg:pb-0"><Breve article={a} /></div>
          ))}
        </div>
      </section>

      {/* ============ Attualità, fiere e redazione ============ */}
      <section aria-labelledby="attualita" className="pagina mt-10">
        <div className="grid gap-x-10 gap-y-9 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div>
            <Linguetta id="attualita" titolo="Attualità e fiere">
              <Link href={categoryUrl("Attualità")} className="linguetta-link">Tutta la sezione</Link>
            </Linguetta>
            <div className="grid gap-x-8 gap-y-5 pt-4 md:grid-cols-2">
              {attualitaForte && (
                <article>
                  <Copertina article={attualitaForte} larghezza={560} formato="aspect-[4/3]" className="mb-3" />
                  <Occhiello article={attualitaForte} data sezione={false} />
                  <h3 className="titolo mt-1 text-[27px] leading-[32px]"><Link href={articleUrl(attualitaForte.slug)}>{attualitaForte.title}</Link></h3>
                  <p className="mt-2 text-[17px] leading-[26px] text-ink-2">{attualitaForte.excerpt}</p>
                </article>
              )}
              <div className="md:border-l md:border-filo md:pl-8">
                {attualitaMedi.map((a, i) => (
                  <article key={a.slug} className={`border-t border-filo pt-4 ${i > 0 ? "mt-4" : "md:border-t-0 md:pt-0"} ${conFoto(a) ? "grid grid-cols-[116px_minmax(0,1fr)] gap-x-4" : ""}`}>
                    <Copertina article={a} formato="aspect-square" className="mt-1 self-start" />
                    <div>
                      <Occhiello article={a} data sezione={a.category !== "Attualità"} />
                      <h3 className="titolo mt-0.5 text-[20px] leading-[25px]"><Link href={articleUrl(a.slug)}>{a.title}</Link></h3>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
          <aside aria-label="Fiere e redazione" className="grid content-start gap-8 sm:grid-cols-2 lg:grid-cols-1">
            <ProssimeFiere />
            <NewsletterBox />
          </aside>
        </div>
      </section>

      {/* ============ Contenuti a pagamento, tutti insieme e dichiarati ============ */}
      {sponsorizzati.length > 0 && (
        <section aria-labelledby="sponsorizzati" className="pagina mt-10">
          <Linguetta id="sponsorizzati" titolo="Dalle aziende">
            <p className="dati">Contenuti sponsorizzati</p>
          </Linguetta>
          <div className="scorre -mx-4 flex gap-x-4 overflow-x-auto px-4 pt-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-y-5 sm:px-0 lg:grid-cols-6 lg:gap-x-5">
            {sponsorizzati.map((a) => (
              <article key={a.slug} className="w-[210px] shrink-0 sm:w-auto">
                <Copertina article={a} larghezza={360} className="mb-2" />
                <p className="dati">Contenuto sponsorizzato · {a.sponsor}</p>
                <h3 className="titolo mt-0.5 text-[17px] leading-[22px]"><Link href={articleUrl(a.slug)}>{a.title}</Link></h3>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ============ Registro: tutti gli altri articoli, per sezione e data ============ */}
      <section aria-labelledby="registro" className="pagina mt-10">
        <Linguetta id="registro" titolo="Gli altri articoli">
          <Link href="/archivio" className="linguetta-link">Archivio<span className="hidden sm:inline"> completo: {latest.length} articoli</span></Link>
        </Linguetta>
        <div className="grid gap-x-10 pt-1 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="gap-x-10 md:columns-2">
            {registro.map((g) => (
              <section key={g.sezione} aria-label={g.sezione} className="pt-4">
                <h3 className="break-after-avoid font-serif text-[20px] font-bold leading-6 text-navy">
                  <Link href={categoryUrl(g.sezione)} className="hover:underline">{g.sezione}</Link>
                </h3>
                <Registro articles={g.articoli} livello="h4" breve />
              </section>
            ))}
          </div>
          {/* Mezza pagina 300×600 solo nella colonna del computer: sul telefono riempiva lo schermo */}
          <AdSlot format="halfpage" id="home_halfpage_sidebar" className="hidden pt-4 lg:block" creative={EIC_HALFPAGE("home_halfpage_sidebar")} />
        </div>
      </section>

      {/* ============ FAQ homepage ============ */}
      <section aria-labelledby="faq-home" className="pagina mt-10">
        <Linguetta id="faq-home" titolo="Domande frequenti sul mondo dell'edilizia" />
        <div className="gap-x-10 pt-1 md:columns-2">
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

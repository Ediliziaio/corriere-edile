import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Copertina,
  Linguetta,
  Occhiello,
  RigaArticolo,
  Registro,
  articleUrl,
  conFoto,
} from "@/components/ArticleCard";
import { SITE, jsonLd, absUrl } from "@/lib/site";
import { getArticlesByCategory } from "@/data/fullArticles";
import { CATEGORY_LIST, categoryUrl, getCategoryBySlug } from "@/lib/categories";
import { CATEGORY_READING_PATHS } from "@/data/categoryReadingPaths";

/**
 * Pagina categoria — hub editoriale per il crawl flow:
 * CollectionPage + ItemList JSON-LD, canonical, intro SEO, griglia articoli.
 * SSG: le 8 categorie sono pre-renderizzate a build time.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORY_LIST.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return { title: "Categoria non trovata" };
  return {
    title: category.seoTitle,
    description: category.description,
    alternates: { canonical: categoryUrl(category.slug) },
    openGraph: {
      type: "website",
      url: absUrl(categoryUrl(category.slug)),
      title: `${category.seoTitle} | Corriere Edile`,
      description: category.description,
      images: [
        {
          url: `/images/og/categoria-${category.slug}.jpg`,
          width: 1200,
          height: 630,
          alt: `${category.name} — Corriere Edile`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${category.seoTitle} | Corriere Edile`,
      description: category.description,
      images: [`/images/og/categoria-${category.slug}.jpg`],
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const articles = getArticlesByCategory(category.name);
  const readingPath = CATEGORY_READING_PATHS[category.slug];

  // Apertura, cinque di fianco, quelli con la foto in righe (a coppie) e gli altri nel registro
  const [apertura, ...seguenti] = articles;
  const fianco = seguenti.slice(0, apertura && conFoto(apertura) ? 5 : 3);
  const resto = seguenti.slice(fianco.length);
  const fotografati = resto.filter(conFoto);
  const righe =
    fotografati.length >= 2 ? fotografati.slice(0, fotografati.length - (fotografati.length % 2)) : [];
  const registro = resto.filter((a) => !righe.includes(a));
  // Con trailing slash: identico al rel=canonical emesso dai metadata
  const canonical = absUrl(categoryUrl(category.slug));

  // Descrive la raccolta visibile; non promette specifici risultati di ricerca.
  const jsonLdBlocks = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `${category.name} — Corriere Edile`,
      description: category.description,
      url: canonical,
      inLanguage: "it-IT",
      isPartOf: { "@id": `${SITE.url}/#website` },
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      numberOfItems: articles.length,
      itemListElement: articles.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absUrl(articleUrl(a.slug)),
        name: a.title,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
        { "@type": "ListItem", position: 2, name: category.name, item: canonical },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(jsonLdBlocks) }} />

      <div className="pagina pt-4">
        <nav aria-label="Breadcrumb">
          <ol className="dati flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-navy hover:underline">Home</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{category.name}</li>
          </ol>
        </nav>

        <header className="mt-3 grid gap-x-10 gap-y-2 border-b-[3px] border-navy pb-5 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h1 className="font-serif text-[40px] font-extrabold leading-[44px] tracking-[-0.01em] text-navy sm:text-[52px] sm:leading-[56px]">{category.name}</h1>
            <p className="dati mt-1">
              {articles.length} {articles.length === 1 ? "articolo" : "articoli"} in questa sezione
            </p>
          </div>
          <p className="text-[17px] leading-[26px] text-ink-2 lg:col-span-8 lg:pt-2">{category.introduction}</p>
        </header>
      </div>

      {apertura ? (
        <section aria-label={`Articoli della sezione ${category.name}`} className="pagina pt-5">
          <div className="grid gap-y-6 lg:grid-cols-12 lg:gap-y-0">
            <article className={fianco.length ? "lg:col-span-7 lg:pr-6" : "lg:col-span-8"}>
              {conFoto(apertura) && <Copertina article={apertura} larghezza={1200} priority className="mb-4" />}
              <Occhiello article={apertura} data sezione={false} />
              <h2 className="titolo mt-1 text-[29px] leading-[33px] sm:text-[38px] sm:leading-[42px]">
                <Link href={articleUrl(apertura.slug)}>{apertura.title}</Link>
              </h2>
              <p className="mt-3 text-[18px] leading-[27px] text-ink-2">{apertura.excerpt}</p>
            </article>
            {fianco.length > 0 && (
              <div className="border-t border-filo lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6">
                {fianco.map((a, i) => (
                  <article key={a.slug} className={`border-filo py-3.5 ${i > 0 ? "border-t" : "lg:pt-0"} ${conFoto(a) ? "grid grid-cols-[minmax(0,1fr)_112px] gap-x-4 sm:grid-cols-[minmax(0,1fr)_160px]" : ""}`}>
                    <div>
                      <Occhiello article={a} data sezione={false} />
                      <h2 className="titolo mt-0.5 text-[19px] leading-[24px] sm:text-[20px] sm:leading-[25px]">
                        <Link href={articleUrl(a.slug)}>{a.title}</Link>
                      </h2>
                      {!conFoto(a) && <p className="mt-1 text-[16px] leading-[23px] text-ink-2">{a.excerpt}</p>}
                    </div>
                    {conFoto(a) && <Copertina article={a} larghezza={320} className="mt-1" />}
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      ) : (
        <p className="pagina py-10 text-[17px] text-ink-2">
          Nessun articolo pubblicato in questa sezione al momento. Torna presto a trovarci.
        </p>
      )}

      {readingPath && (
        <section aria-labelledby="percorso-lettura" className="pagina mt-10">
          <Linguetta id="percorso-lettura" titolo={readingPath.title} />
          <p className="mt-4 max-w-[90ch] text-[17px] leading-[26px] text-ink-2">{readingPath.introduction}</p>
          <ol className="mt-5 grid gap-y-5 md:grid-cols-3">
            {readingPath.steps.map((step, i) => (
              <li key={step.slug} className={`border-filo ${i > 0 ? "border-t pt-5 md:border-l md:border-t-0 md:pl-6 md:pt-0" : ""} ${i < readingPath.steps.length - 1 ? "md:pr-6" : ""}`}>
                <strong className="occhiello">{i + 1}. {step.label}</strong>
                <p className="titolo mt-0.5 text-[20px] leading-[25px]">
                  <Link href={articleUrl(step.slug)}>{step.link}</Link>
                </p>
                <p className="mt-1.5 text-[16px] leading-[23px] text-ink-2">{step.description}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {resto.length > 0 && (
        <section aria-labelledby="altri-articoli" className="pagina mt-10">
          <Linguetta id="altri-articoli" titolo={`Altri articoli: ${category.name}`} />
          <div className="grid gap-x-10 lg:grid-cols-2">
            {righe.map((a) => (
              <div key={a.slug} className="border-b border-filo py-5">
                <RigaArticolo article={a} sezione={false} />
              </div>
            ))}
          </div>
          {registro.length > 0 && (
            <div className="grid gap-x-10 lg:grid-cols-2">
              <Registro sommario articles={registro.slice(0, Math.ceil(registro.length / 2))} />
              <Registro sommario articles={registro.slice(Math.ceil(registro.length / 2))} />
            </div>
          )}
        </section>
      )}

        {category.slug === "normativa" && (
          <section aria-labelledby="percorso-documenti" className="pagina mt-10">
            <Linguetta id="percorso-documenti" titolo="Dal rilievo ai documenti di cantiere" />
            <p className="mt-4 max-w-[90ch] text-[17px] leading-[26px] text-ink-2">Le domande cambiano durante un lavoro: che cosa c’è nell’immobile, quali prodotti sono previsti e come registrare una modifica. Scegli il punto da chiarire e porta i riferimenti al tecnico o all’interlocutore competente.</p>
            <ol className="mt-4 grid list-decimal gap-x-10 gap-y-4 pl-5 text-[17px] leading-[26px] text-ink-2 marker:font-serif marker:font-bold marker:text-navy lg:grid-cols-3">
              <li><strong>Leggere l’esistente.</strong> La guida alla <Link href={articleUrl("risega-muro-significato-rilievo-ristrutturazione")} className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px]">risega del muro</Link> aiuta a descrivere un cambio di spessore; quella alle <Link href={articleUrl("tavole-progetto-revisioni-quote-sopralluogo")} className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px]">tavole di progetto</Link> collega la domanda a piante, sezioni e revisioni.</li>
              <li><strong>Confrontare i prodotti.</strong> Parti da <Link href={articleUrl("marcatura-ce-prodotti-costruzione-dop")} className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px]">marcatura CE e Dichiarazione di Prestazione</Link>, poi collega i documenti alla <Link href={articleUrl("richiesta-offerta-fornitori-edili-documenti")} className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px]">richiesta di offerta al fornitore</Link>.</li>
              <li><strong>Seguire le modifiche.</strong> Distingui i punti ancora aperti nel <Link href={articleUrl("registro-chiarimenti-progetto-edile")} className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px]">registro dei chiarimenti</Link> e approfondisci la documentazione delle <Link href={articleUrl("varianti-corso-opera-riserve")} className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px]">varianti in corso d’opera nell’appalto privato</Link>.</li>
            </ol>
          </section>
        )}

        {category.slug === "mercato" && (
          <section aria-labelledby="percorso-commesse" className="pagina mt-10">
            <Linguetta id="percorso-commesse" titolo="Dalla ricerca di una commessa alla presentazione dell’impresa" />
            <p className="mt-4 max-w-[90ch] text-[17px] leading-[26px] text-ink-2">La guida agli <Link href={articleUrl("appalti-privati-intercettare-commesse")} className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px]">appalti privati</Link> affronta la ricerca delle opportunità e degli interlocutori. Il <Link href={articleUrl("portfolio-lavori-impresa-edile-2027")} className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px]">portfolio dei lavori</Link> serve invece a presentare esperienze documentate. Quando il confronto entra nel merito di una fornitura, prepara una <Link href={articleUrl("richiesta-offerta-fornitori-edili-documenti")} className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px]">richiesta di offerta con un perimetro chiaro</Link>.</p>
          </section>
        )}

        {category.slug === "cantieri" && (
          <section aria-labelledby="percorso-cantiere-digitale" className="pagina mt-10">
            <Linguetta id="percorso-cantiere-digitale" titolo="Dal dato alla decisione in cantiere" />
            <p className="mt-4 max-w-[90ch] text-[17px] leading-[26px] text-ink-2">Prima di scegliere strumenti, chiarisci quali informazioni servono e chi deve verificarle. Queste guide collegano raccolta dei dati, richieste di chiarimento e confronto delle forniture, mantenendo riconoscibili riferimenti e responsabilità.</p>
            <ul className="mt-4 space-y-2 text-[17px] leading-[26px]">
              <li><Link className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px]" href="/articolo/cantiere-digitale-droni-sensori-monitoraggio/">Cantiere digitale: impostare una prova con dati, droni e sensori</Link></li>
              <li><Link className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px]" href="/articolo/registro-chiarimenti-progetto-edile/">Registro dei chiarimenti: collegare domande, revisioni e risposte</Link></li>
              <li><Link className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px]" href="/articolo/richiesta-offerta-fornitori-edili-documenti/">Richiesta di offerta: rendere confrontabili documenti e risposte</Link></li>
            </ul>
          </section>
        )}
    </>
  );
}

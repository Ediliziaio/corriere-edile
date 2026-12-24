import type { Metadata } from "next";
import Link from "next/link";
import { SITE, jsonLd, absUrl } from "@/lib/site";
import { ALL_ARTICLES } from "@/data/fullArticles";
import { CATEGORY_LIST, categoryUrl } from "@/lib/categories";
import { authorUrl, getAuthorByName } from "@/lib/authors";

/**
 * Archivio completo — pagina di crawl.
 *
 * Obiettivo indicizzazione: rendere OGNI url del sito raggiungibile con un
 * solo click dalla home, con anchor text descrittivo e data visibile.
 * Su un sito nuovo il crawler segue i link molto piu' volentieri della
 * sitemap: un indice unico e denso di link interni aumenta le probabilita'
 * che le pagine profonde vengano scansionate e valutate.
 */

export const metadata: Metadata = {
  title: "Archivio completo degli articoli",
  description:
    "Tutti gli articoli di Corriere Edile in un unico indice: normativa, bonus e fisco, mercato, prodotti, cantieri, progetti ed eventi del settore costruzioni.",
  alternates: { canonical: "/archivio" },
  openGraph: {
    type: "website",
    url: absUrl("/archivio"),
    title: "Archivio completo | Corriere Edile",
    description: "Tutti gli articoli pubblicati, per sezione e per data.",
    images: [{ url: "/images/og-default.jpg", width: 1200, height: 630 }],
  },
};

const fmt = (d: string) =>
  new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(d),
  );

export default function Archivio() {
  const sorted = [...ALL_ARTICLES].sort((a, b) => +new Date(b.published) - +new Date(a.published));

  const blocks = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Archivio completo — Corriere Edile",
      description: "Indice di tutti gli articoli pubblicati da Corriere Edile.",
      url: absUrl("/archivio"),
      inLanguage: "it-IT",
      isPartOf: { "@id": `${SITE.url}/#website` },
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Tutti gli articoli",
      numberOfItems: sorted.length,
      itemListElement: sorted.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absUrl(`/articolo/${a.slug}`),
        name: a.title,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
        { "@type": "ListItem", position: 2, name: "Archivio", item: absUrl("/archivio") },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(blocks) }} />

      <div className="pagina pt-4">
        <nav aria-label="Breadcrumb">
          <ol className="dati flex items-center gap-1.5">
            <li><Link href="/" className="hover:text-navy hover:underline">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">Archivio</li>
          </ol>
        </nav>

        <header className="mb-8 mt-3">
          <h1 className="font-serif text-[40px] font-extrabold leading-[44px] tracking-[-0.01em] text-navy sm:text-[52px] sm:leading-[56px]">
            Archivio completo
          </h1>
          <p className="mt-3 max-w-[90ch] text-[18px] leading-[27px] text-ink-2">
            Tutti i {ALL_ARTICLES.length} articoli pubblicati da Corriere Edile, organizzati per
            sezione. Guide su normativa e bonus edilizi, analisi di mercato, schede prodotto e
            approfondimenti di cantiere per imprese, artigiani e professionisti delle costruzioni.
          </p>
        </header>

        {/* Sezioni */}
        <section aria-labelledby="per-sezione" className="mb-10">
          <h2 id="per-sezione" className="sr-only">
            Le sezioni
          </h2>
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link
                href="/norme-tecniche"
                className="inline-block border border-ocra bg-ocra-carta px-3 py-1.5 text-[15px] font-semibold text-navy-900 hover:bg-ocra"
              >
                Indice norme tecniche
              </Link>
            </li>
            <li>
              <Link
                href="/fiere-edilizia"
                className="inline-block border border-ocra bg-ocra-carta px-3 py-1.5 text-[15px] font-semibold text-navy-900 hover:bg-ocra"
              >
                Calendario fiere
              </Link>
            </li>
            {CATEGORY_LIST.map((c) => (
              <li key={c.slug}>
                <Link
                  href={categoryUrl(c.slug)}
                  className="inline-block border border-filo-2 px-3 py-1.5 text-[15px] font-semibold text-navy hover:border-navy hover:bg-navy-50"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Articoli per categoria */}
        {CATEGORY_LIST.map((c) => {
          const items = sorted.filter((a) => a.category === c.name);
          if (!items.length) return null;
          return (
            <section key={c.slug} aria-labelledby={`sez-${c.slug}`} className="mb-9 break-inside-auto">
              <div className="linguetta">
                <h2 id={`sez-${c.slug}`} className="linguetta-titolo">
                  <Link href={categoryUrl(c.slug)}>{c.name}</Link>
                </h2>
                <span className="dati pb-1.5">
                  {items.length} {items.length === 1 ? "articolo" : "articoli"}
                </span>
              </div>
              <ul className="gap-x-10 lg:columns-2">
                {items.map((a) => {
                  const au = getAuthorByName(a.author.name);
                  return (
                    <li key={a.slug} className="break-inside-avoid border-b border-filo py-2.5">
                      <Link
                        href={`/articolo/${a.slug}/`}
                        className="text-[17px] font-semibold leading-[22px] text-ink hover:underline"
                      >
                        {a.title}
                      </Link>
                      <p className="dati mt-0.5">
                        {a.sponsor && <strong className="font-semibold text-ink-2">Contenuto sponsorizzato · {a.sponsor}{" · "}</strong>}
                        <time dateTime={a.published}>{fmt(a.published)}</time>
                        {" · "}
                        {au ? (
                          <Link href={authorUrl(au.slug)} className="hover:text-ocra-testo hover:underline">
                            {a.author.name}
                          </Link>
                        ) : (
                          a.author.name
                        )}
                        {" · "}
                        {a.readingTime} min di lettura
                      </p>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}

      </div>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { SITE, jsonLd, absUrl } from "@/lib/site";
import { FIERE, isPast, eventJsonLd } from "@/lib/fiere";
import { ALL_ARTICLES } from "@/data/fullArticles";

/**
 * Hub calendario fiere — il verticale distintivo della testata.
 * Aggrega gli approfondimenti gia' pubblicati in un unico calendario con
 * schema Event, formato che nessun portale concorrente del comparto offre.
 */

export const metadata: Metadata = {
  title: "Fiere edilizia 2026-2027: il calendario completo",
  description:
    "Calendario delle fiere delle costruzioni in Italia: SAIE Bologna, Marmomac Verona, MADE Expo Milano e Klimahouse Bolzano. Date, sedi, temi e anteprime per imprese edili e progettisti.",
  alternates: { canonical: "/fiere-edilizia" },
  openGraph: {
    type: "website",
    url: absUrl("/fiere-edilizia"),
    title: "Fiere edilizia 2026-2027: calendario | Corriere Edile",
    description: "Date, sedi e temi delle fiere italiane delle costruzioni.",
    images: [{ url: "/images/og-default.jpg", width: 1200, height: 630 }],
  },
};

export default function FiereEdilizia() {
  const now = new Date();
  const prossime = FIERE.filter((f) => !isPast(f, now));
  const passate = FIERE.filter((f) => isPast(f, now));
  const art = (slug: string) => ALL_ARTICLES.find((a) => a.slug === slug);

  // type guard: filter(Boolean) non restringe il tipo, e i blocchi senza data
  // documentata devono essere esclusi davvero dal JSON-LD
  const events = FIERE.map(eventJsonLd).filter(
    (e): e is NonNullable<ReturnType<typeof eventJsonLd>> => e !== null,
  );

  const blocks = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Fiere edilizia 2026-2027 — calendario",
      description:
        "Calendario delle principali fiere italiane del settore costruzioni con date, sedi e temi.",
      url: absUrl("/fiere-edilizia"),
      inLanguage: "it-IT",
      isPartOf: { "@id": `${SITE.url}/#website` },
    },
    ...events,
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
        { "@type": "ListItem", position: 2, name: "Fiere edilizia", item: absUrl("/fiere-edilizia") },
      ],
    },
  ];

  const Card = ({ f, past }: { f: (typeof FIERE)[number]; past?: boolean }) => {
    const a = art(f.articleSlug);
    return (
      <article className="border-b border-filo py-5">
        <p className={`text-[17px] font-semibold leading-6 ${past ? "text-ink-3" : "text-ocra-testo"}`}>{f.dateLabel}</p>
        <div>
          <h3 className="titolo text-[25px] leading-[30px]">
            <Link href={`/articolo/${f.articleSlug}/`} >
              {f.name}
            </Link>
          </h3>
          <p className="dati text-[15px]">{f.venue}, {f.city}</p>
          <p className="mt-1.5 text-[16px] leading-6 text-ink-2">{f.focus}</p>
          {a && (
            <p className="mt-2 text-[16px]">
              <Link
                href={`/articolo/${f.articleSlug}/`}
                className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px]"
              >
                Leggi l'anteprima completa
              </Link>
            </p>
          )}
          {f.guideSlug && (
            <p className="mt-1.5 text-[16px]">
              <Link
                href={`/articolo/${f.guideSlug}/`}
                className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px]"
              >
                {f.guideLabel ?? "Approfondimento tecnico"}
              </Link>
            </p>
          )}
        </div>
      </article>
    );
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(blocks) }} />

      <div className="pagina pt-4">
        <nav aria-label="Breadcrumb">
          <ol className="dati flex items-center gap-1.5">
            <li><Link href="/" className="hover:text-navy hover:underline">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">Fiere edilizia</li>
          </ol>
        </nav>

        <header className="mb-8 mt-3">
          <h1 className="font-serif text-[40px] font-extrabold leading-[44px] tracking-[-0.01em] text-navy sm:text-[52px] sm:leading-[56px]">
            Fiere edilizia 2026-2027: il calendario
          </h1>
          <p className="mt-3 max-w-[90ch] text-[18px] leading-[27px] text-ink-2">
            Le principali fiere italiane delle costruzioni: date, sedi e temi di ogni edizione.
            Per ciascun appuntamento trovi l'anteprima con i settori espositivi, le tendenze
            attese e cosa conviene vedere se lavori in cantiere, in ufficio tecnico o in
            progettazione.
          </p>
          {/* Risposta diretta answer-first (AEO) */}
          <div id="in-sintesi-fiere" className="mt-6">
            <div className="linguetta"><h2 className="linguetta-titolo">In sintesi</h2></div>
            <p className="bg-ocra-carta px-5 py-4 text-[17px] leading-[26px] text-ink">
              Le fiere di riferimento per l'edilizia italiana sono <strong>SAIE</strong> a
              BolognaFiere (cantiere digitale e industrializzazione), <strong>Marmomac</strong> a
              Veronafiere dal 22 al 25 settembre 2026 (pietra naturale),{" "}
              <strong>MADE Expo</strong> a Fiera Milano Rho nell'ottobre 2027 (involucro,
              serramenti e architettura) e <strong>Klimahouse</strong> a Fiera Bolzano
              (riqualificazione energetica), la cui edizione 2026 si è tenuta a gennaio.
            </p>
          </div>
        </header>

        {prossime.length > 0 && (
          <section aria-labelledby="prossime" className="mb-10">
            <div className="linguetta"><h2 id="prossime" className="linguetta-titolo">Prossimi appuntamenti</h2></div>
            <div className="grid gap-x-10 md:grid-cols-2">
              {prossime.map((f) => <Card key={f.articleSlug} f={f} />)}
            </div>
          </section>
        )}

        {passate.length > 0 && (
          <section aria-labelledby="passate" className="mb-10">
            <div className="linguetta"><h2 id="passate" className="linguetta-titolo">Edizioni concluse</h2></div>
            <div className="grid gap-x-10 md:grid-cols-2">
              {passate.map((f) => <Card key={f.articleSlug} f={f} past />)}
            </div>
          </section>
        )}

        <section aria-labelledby="nota" className="border-t border-filo-2 pt-4">
          <h2 id="nota" className="font-serif text-[20px] font-bold leading-6 text-ink">
            Come usiamo le date
          </h2>
          <p className="mt-1.5 max-w-[90ch] text-[16px] leading-6 text-ink-2">
            Pubblichiamo solo le date confermate dagli enti fieristici. Quando il calendario
            ufficiale non è ancora uscito lo segnaliamo come <em>in via di conferma</em> invece di
            indicare una data presunta: su un calendario di settore un errore di date fa perdere
            un viaggio, non solo un clic.
          </p>
        </section>
      </div>
    </>
  );
}

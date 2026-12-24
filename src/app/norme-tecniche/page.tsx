import type { Metadata } from "next";
import Link from "next/link";
import { SITE, jsonLd, absUrl } from "@/lib/site";
import { NORME, AMBITI, articoliPerNorma, normaAnchor } from "@/lib/norme";

/**
 * Indice delle norme tecniche — l'asset piu' distintivo della testata.
 * Hub-and-spoke: ogni norma rimanda agli articoli che la trattano, creando
 * percorsi di scansione supplementari verso le pagine profonde e
 * intercettando query a intento professionale molto specifico.
 */

export const metadata: Metadata = {
  title: "Norme tecniche per l'edilizia: indice ragionato",
  description:
    "Indice delle norme che regolano il cantiere: DPR 380/2001, D.Lgs 81/2008, UNI 11673 sulla posa dei serramenti, CPR 305/2011 e norme EN sui materiali. Cosa disciplina ciascuna e dove approfondirla.",
  alternates: { canonical: "/norme-tecniche" },
  openGraph: {
    type: "website",
    url: absUrl("/norme-tecniche"),
    title: "Norme tecniche per l'edilizia: indice | Corriere Edile",
    description:
      "Le norme citate nelle nostre guide, ordinate per ambito: cosa disciplina ciascuna e in quali articoli è spiegata.",
    images: [{ url: "/images/og-default.jpg", width: 1200, height: 630 }],
  },
};

export default function NormeTecniche() {
  const conArticoli = NORME.map((n) => ({ n, arts: articoliPerNorma(n.code) }));

  const blocks = [
    {
      "@context": "https://schema.org",
      "@type": "DefinedTermSet",
      "@id": `${SITE.url}/norme-tecniche/#normeset`,
      name: "Norme tecniche per l'edilizia — indice Corriere Edile",
      description:
        "Raccolta ragionata delle norme tecniche e legislative citate nelle guide di Corriere Edile, con l'indicazione di cosa disciplina ciascuna.",
      url: absUrl("/norme-tecniche"),
      inLanguage: "it-IT",
      hasDefinedTerm: NORME.map((n) => ({
        "@type": "DefinedTerm",
        "@id": `${SITE.url}/norme-tecniche/#${normaAnchor(n.code)}`,
        name: n.code,
        description: n.oggetto,
        inDefinedTermSet: { "@id": `${SITE.url}/norme-tecniche/#normeset` },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      url: absUrl("/norme-tecniche"),
      inLanguage: "it-IT",
      isPartOf: { "@id": `${SITE.url}/#website` },
      about: { "@id": `${SITE.url}/norme-tecniche/#normeset` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
        { "@type": "ListItem", position: 2, name: "Norme tecniche", item: absUrl("/norme-tecniche") },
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
            <li aria-current="page">Norme tecniche</li>
          </ol>
        </nav>

        <header className="mb-8 mt-3">
          <h1 className="font-serif text-[40px] font-extrabold leading-[44px] tracking-[-0.01em] text-navy sm:text-[52px] sm:leading-[56px]">
            Norme tecniche per l'edilizia
          </h1>
          <p className="mt-3 max-w-[90ch] text-[18px] leading-[27px] text-ink-2">
            Le norme che citiamo nelle guide, raccolte in un unico indice e ordinate per ambito.
            Per ciascuna trovi cosa disciplina e in quali articoli l'abbiamo spiegata applicata al
            cantiere.
          </p>

          <div id="in-sintesi-norme" className="mt-6">
            <div className="linguetta"><h2 className="linguetta-titolo">In sintesi</h2></div>
            <p className="bg-ocra-carta px-5 py-4 text-[17px] leading-[26px] text-ink">
              In edilizia convivono due famiglie di regole. Le <strong>norme di legge</strong> —
              come il <strong>DPR 380/2001</strong> per i titoli abilitativi, il{" "}
              <strong>D.Lgs 81/2008</strong> per la sicurezza o il <strong>D.Lgs 36/2023</strong>{" "}
              per gli appalti — sono cogenti. Le <strong>norme tecniche</strong> UNI, EN e ISO
              definiscono invece come si progetta, si prova e si posa: diventano vincolanti quando
              richiamate da una legge, da un capitolato o da un contratto. Il{" "}
              <strong>Regolamento (UE) 305/2011</strong> collega le due famiglie, imponendo
              marcatura CE e Dichiarazione di Prestazione ai prodotti da costruzione.
            </p>
          </div>

          <nav aria-label="Ambiti" className="mt-6">
            <ul className="flex flex-wrap gap-2">
              {AMBITI.map((a) => (
                <li key={a}>
                  <a
                    href={`#${a.toLowerCase().replace(/[^a-z]+/g, "-")}`}
                    className="inline-block border border-filo-2 px-3 py-1.5 text-[15px] font-semibold leading-5 text-navy hover:border-navy hover:bg-navy-50"
                  >
                    {a}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </header>

        {AMBITI.map((ambito) => {
          const items = conArticoli.filter((x) => x.n.ambito === ambito);
          if (!items.length) return null;
          return (
            <section
              key={ambito}
              id={ambito.toLowerCase().replace(/[^a-z]+/g, "-")}
              aria-labelledby={`t-${ambito.toLowerCase().replace(/[^a-z]+/g, "-")}`}
              className="mb-10 scroll-mt-24"
            >
              <div className="linguetta">
                <h2
                id={`t-${ambito.toLowerCase().replace(/[^a-z]+/g, "-")}`}
                  className="linguetta-titolo"
                >
                  {ambito}
                </h2>
              </div>
              <div className="gap-x-10 lg:columns-2">
                {items.map(({ n, arts }) => (
                  <article
                    key={n.code}
                    id={normaAnchor(n.code)}
                    className="scroll-mt-6 break-inside-avoid border-b border-filo py-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-[20px] font-bold leading-6 text-ink">{n.code}</h3>
                      <span className="dati">
                        {n.fonte}
                      </span>
                    </div>
                    <p className="mt-1 text-[16px] leading-[23px] text-ink-2">{n.oggetto}</p>
                    {arts.length > 0 && (
                      <div className="mt-2">
                        <p className="occhiello">
                          Dove la spieghiamo
                        </p>
                        <ul className="space-y-1">
                          {arts.slice(0, 4).map((a) => (
                            <li key={a.slug}>
                              <Link
                                href={`/articolo/${a.slug}/`}
                                className="text-[16px] leading-[22px] text-navy underline decoration-ocra decoration-2 underline-offset-[3px]"
                              >
                                {a.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          );
        })}

        <section aria-labelledby="nota-norme" className="border-t border-filo-2 pt-4">
          <h2 id="nota-norme" className="font-serif text-[20px] font-bold leading-6 text-ink">
            Come leggere questo indice
          </h2>
          <p className="mt-1.5 max-w-[90ch] text-[16px] leading-6 text-ink-2">
            Qui trovi cosa disciplina ogni norma e come si applica in cantiere, non il suo testo:
            le norme UNI, EN e ISO sono opere protette e vanno acquistate dagli enti normatori
            (UNI, CEN, ISO). Le fonti di legge sono invece consultabili gratuitamente in Gazzetta
            Ufficiale e su Normattiva. Indichiamo la versione vigente al momento della revisione
            dell'articolo: prima di usarla in capitolato verifica sempre che non sia stata
            sostituita.
          </p>
        </section>
      </div>
    </>
  );
}

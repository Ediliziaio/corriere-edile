import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import LegalPage, { LegalSection, PlaceholderNote } from "@/components/legal/LegalPage";
import { SITE, jsonLd, absUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Chi siamo",
  description:
    "Corriere Edile scrive di imprese di costruzione e appalti: gare, subappalti, codice dei contratti e mercato. Di cosa ci occupiamo, per chi e con quale metodo.",
  alternates: { canonical: "/chi-siamo" },
};

// AboutPage: presenta la testata come entità verificabile (E-E-A-T/GEO)
const ABOUT_JSONLD = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "Chi siamo — Corriere Edile",
  url: absUrl("/chi-siamo"),
  inLanguage: "it-IT",
  mainEntity: {
    "@type": "NewsMediaOrganization",
    name: SITE.name,
    "@id": `${SITE.url}/#organization`,
    url: absUrl("/"),
    logo: { "@type": "ImageObject", url: SITE.logo },
  },
};

export default function ChiSiamo() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ABOUT_JSONLD) }} />
      <LegalPage title="Chi siamo">
        <LegalSection id="mission" title="La nostra mission">
          <p>
            <strong>Corriere Edile</strong> è la testata online sulle imprese di costruzione e sugli
            appalti: gare pubbliche e private, subappalti, codice dei contratti pubblici,
            qualificazione SOA, revisione prezzi e andamento del mercato delle costruzioni.
          </p>
          <p>
            Scriviamo per <strong>titolari e uffici gare delle imprese edili, subappaltatori e
            tecnici</strong> che preparano offerte o seguono i lavori: spieghiamo cosa chiede la norma,
            quali documenti servono e quali scadenze rispettare, con i riferimenti alle fonti.
          </p>
        </LegalSection>

        <LegalSection id="redazione" title="La redazione">
          <p>
            Gli articoli sono firmati dalla Redazione di Corriere Edile; quelli degli autori esterni riportano nome e qualifica. Ogni testo rimanda alle fonti
            ufficiali (Gazzetta Ufficiale, Agenzia delle Entrate, norme UNI, dati ISTAT e ANCE), che
            il lettore può controllare dai link nell&apos;articolo; quando una norma cambia aggiorniamo il
            pezzo e ne indichiamo la data.
          </p>
        </LegalSection>

        <LegalSection id="linea-editoriale" title="Linea editoriale">
          <ul className="list-disc space-y-1.5 pl-6 marker:text-ocra-testo">
            <li>
              <strong>Fonti indicate:</strong> ogni articolo su norme e gare cita le fonti ufficiali
              (Gazzetta Ufficiale, ANAC, Ministero delle Infrastrutture, dati ISTAT e ANCE) e viene aggiornato
              quando la norma cambia — la data di revisione è sempre visibile.
            </li>
            <li>
              <strong>Risposte prima di tutto:</strong> i nostri articoli aprono con una sintesi
              operativa e chiudono con risposte alle domande più frequenti dei lettori.
            </li>
            <li>
              <strong>Contenuti sponsorizzati:</strong> quando ci sono, sono sempre contrassegnati e
              separati dagli articoli della redazione.
            </li>
            <li>
              <strong>Trasparenza pubblicitaria:</strong> gli spazi dedicati agli annunci sono sempre
              riconoscibili con l'etichetta "Pubblicità".
            </li>
          </ul>
        </LegalSection>

        <LegalSection id="contatti-redazione" title="Contatti della redazione">
          <p>
            Per segnalazioni, comunicati stampa e proposte di collaborazione:{" "}
            <a href="mailto:redazione@corrieredile.it" className="font-medium text-navy underline decoration-gold-500 underline-offset-2 hover:text-ocra-testo">
              redazione@corrieredile.it
            </a>
            . Per tutti gli altri contatti usa la{" "}
            <Link href="/contatti" className="font-medium text-navy underline decoration-gold-500 underline-offset-2 hover:text-ocra-testo">
              pagina contatti
            </Link>
            .
          </p>
          <PlaceholderNote>
            indirizzi email e recapiti della redazione sono dimostrativi e vanno sostituiti con quelli
            reali prima della pubblicazione.
          </PlaceholderNote>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="h-4 w-4 text-ocra-testo" aria-hidden="true" />
            Domus Group S.r.l. — Via Aurelio Saffi 29, 20123 Milano
          </p>
        </LegalSection>
      </LegalPage>
    </>
  );
}

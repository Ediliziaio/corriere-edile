import type { Metadata } from "next";
import { SITE, jsonLd, absUrl } from "@/lib/site";
import LegalPage from "@/components/legal/LegalPage";
import PaginaAutore, { DESCRIZIONE } from "@/components/autore/PaginaAutore";

export const metadata: Metadata = {
  title: "Diventa autore",
  description: DESCRIZIONE,
  alternates: { canonical: "/diventa-autore" },
};

const JSONLD = [
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Diventa autore",
    description: DESCRIZIONE,
    url: absUrl("/diventa-autore"),
    inLanguage: "it-IT",
    isPartOf: { "@id": `${SITE.url}/#website` },
    publisher: { "@id": `${SITE.url}/#organization` },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
      { "@type": "ListItem", position: 2, name: "Diventa autore", item: absUrl("/diventa-autore") },
    ],
  },
];

export default function DiventaAutore() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(JSONLD) }} />
      <LegalPage title="Diventa autore">
        <PaginaAutore />
      </LegalPage>
    </>
  );
}

import type { CSSProperties } from "react";
import ModuloAutore from "./ModuloAutore";
import "./modulo-autore.css";

interface Sezione {
  titolo: string;
  testo?: string[];
  elenco?: string[];
  /** true: l'elenco è una sequenza di passaggi. */
  passaggi?: boolean;
}

/** Candidature degli autori: i testi sono di questa testata, il modulo arriva al CRM. */
export const DESCRIZIONE = "Scrivi di imprese edili e appalti su Corriere Edile: chi può candidarsi, quali argomenti seguiamo e il modulo per proporre il tuo primo articolo.";

const INTRO = "Corriere Edile racconta il lavoro delle imprese di costruzione: gare, contratti, personale, conti. Se lo conosci da vicino e sai spiegarlo, puoi scriverne qui con la tua firma.";

const PRIMA: Sezione[] = [
  {
    titolo: "A chi è rivolta la candidatura",
    testo: [
      "Giornalisti, consulenti del lavoro, avvocati, tecnici di gara, responsabili amministrativi e titolari di impresa. Non serve un tesserino: serve aver visto da dentro le cose di cui si scrive."
    ]
  },
  {
    titolo: "Gli argomenti che seguiamo",
    elenco: [
      "Gare pubbliche, qualificazione SOA e Codice dei contratti",
      "Subappalto, consorzi e rapporti con i committenti",
      "Personale di cantiere, contratto edile e DURC",
      "Margini, pagamenti, riserve e contenzioso",
      "Organizzazione e strumenti digitali in impresa"
    ]
  }
];

const DOPO: Sezione[] = [
  {
    titolo: "Dalla candidatura alla pubblicazione",
    elenco: [
      "La redazione legge la proposta e, se è in linea con il giornale, ti scrive via email.",
      "Si concordano taglio, lunghezza e fonti prima che tu inizi a scrivere.",
      "L’articolo viene riletto e verificato; le modifiche di sostanza le vedi prima dell’uscita.",
      "Il pezzo esce con il tuo nome, la tua qualifica e una breve biografia."
    ],
    passaggi: true
  },
  {
    titolo: "Condizioni di collaborazione",
    testo: [
      "Accettiamo solo testi inediti. Chi ha un interesse economico nel tema trattato lo dichiara, e il lettore lo trova scritto nell’articolo. Le promozioni di aziende e prodotti non passano da questa pagina.",
      "La candidatura non è un contratto e non dà diritto alla pubblicazione. Se è previsto un compenso, si definisce per iscritto prima di cominciare."
    ]
  }
];

function Sezioni({ voci }: { voci: Sezione[] }) {
  return voci.map(({ titolo, testo, elenco, passaggi }) => {
    const Elenco = passaggi ? "ol" : "ul";
    return (
      <section key={titolo}>
        <h2 className="border-b border-filo-2 pb-1.5 font-serif font-bold text-ink">{titolo}</h2>
        {testo?.map((t) => <p key={t}>{t}</p>)}
        {elenco && <Elenco>{elenco.map((v) => <li key={v}>{v}</li>)}</Elenco>}
      </section>
    );
  });
}

export default function PaginaAutore() {
  return (
    <div className="da" style={{ "--ma-colore": "#16345C" } as CSSProperties}>
      <p className="da-intro">{INTRO}</p>
      <a className="da-salta" href="#candidatura">Vai al modulo</a>
      <Sezioni voci={PRIMA} />
      <h2 className="border-b border-filo-2 pb-1.5 font-serif font-bold text-ink">Invia la candidatura</h2>
      <ModuloAutore
        formId="063e3c73-3d0c-4ac7-9ff0-16d84c37be71"
        argomenti={["Gare e appalti pubblici","Subappalto e contratti","Personale e DURC","Conti e gestione d’impresa","Strumenti digitali"]}
        esempio="Es. Come si calcola la revisione prezzi in un appalto già avviato: passaggi, documenti da allegare e gli errori che ho visto più spesso."
        privacyHref="/privacy-policy/"
        colore="#16345C"
      />
      <Sezioni voci={DOPO} />
    </div>
  );
}

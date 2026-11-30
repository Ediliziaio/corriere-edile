export interface CategoryReadingPath {
  title: string;
  introduction: string;
  steps: { label: string; slug: string; link: string; description: string }[];
}

/** Percorsi redazionali, con collegamenti agli approfondimenti già pubblicati. */
export const CATEGORY_READING_PATHS: Record<string, CategoryReadingPath> = {
  attualita: {
    title: "Dalla notizia al documento di lavoro",
    introduction: "Una notizia diventa utile quando aiuta a formulare una domanda sul proprio lavoro. Parti dall’attività che stai organizzando, raccogli i riferimenti disponibili e scegli l’approfondimento che completa il passaggio successivo.",
    steps: [
      { label: "Capire il processo", slug: "cantiere-digitale-droni-sensori-monitoraggio", link: "Cantiere digitale: organizzare dati e verifiche", description: "Chiarisci quale informazione manca, chi la deve usare e come verrà verificata. La guida collega strumenti, raccolta dei dati e decisioni da documentare durante una prova operativa." },
      { label: "Leggere la versione corretta", slug: "tavole-progetto-revisioni-quote-sopralluogo", link: "Tavole di progetto, quote e revisioni", description: "Prima di discutere una misura o una modifica, identifica la tavola e la sua revisione. Conserva il riferimento della domanda e la risposta ricevuta, così il confronto resta leggibile anche per chi entra nel lavoro in seguito." },
      { label: "Chiudere le domande aperte", slug: "registro-chiarimenti-progetto-edile", link: "Registro dei chiarimenti di progetto", description: "Raccogli in un solo elenco quesito, documento collegato, referente e risposta. Il percorso aiuta a distinguere una richiesta ancora da esaminare da una decisione comunicata ai soggetti coinvolti." },
    ],
  },
  "bonus-fisco": {
    title: "Preparare i dati prima di valutare un incentivo",
    introduction: "Per programmare un intervento nel 2027, porta alla verifica una descrizione concreta dei lavori, delle spese previste e dei documenti già disponibili. Le guide datate nell’archivio conservano il periodo a cui si riferiscono: collega ogni lettura al caso da discutere con il professionista incaricato.",
    steps: [
      { label: "Descrivere l’intervento", slug: "condono-edilizio-2027-imprese-preventivi-cantieri", link: "Stato dell’immobile, preventivi e programma dei lavori", description: "Distingui i fatti documentati dalle ipotesi e raccogli le questioni che richiedono una verifica tecnica. Una proposta economica va costruita su un perimetro di lavoro riconoscibile e sulle attività effettivamente richieste." },
      { label: "Definire le forniture", slug: "richiesta-offerta-fornitori-edili-documenti", link: "Documenti per la richiesta di offerta", description: "Collega prodotti e lavorazioni ai riferimenti del progetto. Chiedi che inclusioni, esclusioni e alternative siano identificabili, così il professionista riceve una descrizione delle spese collegata al lavoro e alla versione dell’offerta." },
      { label: "Registrare le variazioni", slug: "registro-chiarimenti-progetto-edile", link: "Domande, risposte e revisioni da conservare", description: "Annota che cosa è stato chiarito, chi ha risposto e a quale documento si riferisce la decisione. Una cronologia ordinata aiuta a individuare quali elementi del progetto e del quadro economico devono essere riesaminati." },
    ],
  },
  "prodotti-materiali": {
    title: "Confrontare le forniture prima di scegliere",
    introduction: "Il nome di un prodotto è un punto di partenza. Per confrontare due proposte, collega la configurazione offerta alle esigenze del progetto, ai documenti disponibili e alle attività comprese nella fornitura.",
    steps: [
      { label: "Riconoscere il prodotto", slug: "marcatura-ce-prodotti-costruzione-dop", link: "Marcatura CE e Dichiarazione di Prestazione", description: "Raccogli il riferimento del prodotto effettivamente proposto e i documenti che lo descrivono. Porta al confronto tecnico le informazioni mancanti o non riconducibili con chiarezza alla configurazione scelta." },
      { label: "Scrivere la stessa richiesta", slug: "richiesta-offerta-fornitori-edili-documenti", link: "Richiesta di offerta per forniture confrontabili", description: "Indica quantità, versione del progetto, caratteristiche richieste e condizioni della consegna. Chiedi ai fornitori di rendere esplicite alternative, esclusioni e documenti ancora da produrre, prima di confrontare gli importi finali." },
      { label: "Verificare il dettaglio di impiego", slug: "pietra-naturale-cantiere-marcatura-ce-spessori", link: "Pietra naturale: identificazione, spessori e cantiere", description: "Approfondisci come collegare il materiale alla lavorazione prevista. Campione, dimensioni e documenti devono restare riconoscibili durante il passaggio dalla scelta alla conferma della fornitura e alla ricezione in cantiere." },
    ],
  },
  progetti: {
    title: "Descrivere l’intervento con dati confrontabili",
    introduction: "Un progetto si legge mettendo in relazione stato dei luoghi, disegni e decisioni. Queste guide aiutano a preparare i riferimenti da discutere con progettista, impresa e fornitori prima di definire quantità e lavorazioni.",
    steps: [
      { label: "Partire dal rilievo", slug: "risega-muro-significato-rilievo-ristrutturazione", link: "Risega del muro: descrivere il cambio di spessore", description: "Registra la posizione del dettaglio e i riferimenti utili al tecnico. Fotografie e quote identificate aiutano a spiegare una domanda senza trasformare una semplice osservazione in una conclusione sul comportamento della struttura." },
      { label: "Collegare piante e sezioni", slug: "tavole-progetto-revisioni-quote-sopralluogo", link: "Tavole di progetto e revisioni", description: "Identifica quali disegni vengono usati nel confronto e quali misure devono ancora essere verificate. Conserva i riferimenti della revisione e le risposte che modificano la descrizione dell’intervento o il lavoro richiesto ai fornitori." },
      { label: "Presentare lavori documentati", slug: "portfolio-lavori-impresa-edile-2027", link: "Portfolio dei lavori di un’impresa edile", description: "Scegli esperienze pertinenti e descrivile con informazioni verificabili: intervento svolto, ruolo dell’impresa e materiali utilizzati. Un confronto tra progetti è più utile quando chiarisce perimetro e condizioni, oltre alle fotografie finali." },
    ],
  },
  "eventi-fiere": {
    title: "Preparare una visita utile al progetto",
    introduction: "Prima di programmare una visita nel 2027, verifica sul sito dell’organizzatore l’edizione, le date, la sede e le condizioni di accesso. Scegli poi quali informazioni raccogliere: una lista di espositori diventa più utile se è collegata a un lavoro o a una fornitura precisa.",
    steps: [
      { label: "Definire le domande", slug: "richiesta-offerta-fornitori-edili-documenti", link: "Preparare una richiesta per il fornitore", description: "Porta una descrizione delle esigenze, i riferimenti del progetto e le caratteristiche da verificare. Durante l’incontro annota il prodotto discusso, il contatto e i documenti che l’espositore si impegna a inviare." },
      { label: "Raccogliere i riferimenti tecnici", slug: "marcatura-ce-prodotti-costruzione-dop", link: "Leggere i documenti del prodotto proposto", description: "Collega schede e documenti alla configurazione effettivamente vista. Conserva un codice o una denominazione riconoscibile per ritrovare quel prodotto quando arriva l’offerta, evitando confronti fra serie o versioni diverse." },
      { label: "Dare seguito all’incontro", slug: "registro-chiarimenti-progetto-edile", link: "Registrare chiarimenti e risposte", description: "Al rientro raccogli contatti, documenti promessi, richieste ancora aperte e prossimo passaggio. Un elenco con referente e data concordata permette di seguire il confronto senza ricostruire ogni volta la conversazione avvenuta allo stand." },
    ],
  },
};

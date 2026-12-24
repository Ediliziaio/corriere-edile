import Link from "next/link";
import { getAuthorByName, authorUrl } from "@/lib/authors";
import { Facebook, Linkedin } from "lucide-react";
import AdSlot from "@/components/AdSlot";
import { EIC_INFEED, EIC_BOX, EIC_STRIP } from "@/lib/adv";
import { AppenaPubblicati } from "@/components/Sidebar";
import ReadingProgress from "@/components/ReadingProgress";
import FaqItem from "@/components/FaqAccordion";
import { SITE } from "@/lib/site";
import { renderRichText, extractExternalLinks } from "@/lib/richText";
import { richiami } from "@/lib/richiami";
import { categoryUrl } from "@/lib/categories";
import {
  ALL_ARTICLES,
  getArticlesByCategory,
  getRelatedArticles,
  type Block,
  type FullArticle,
} from "@/data/fullArticles";
import ArticleCard, { articleUrl, conFoto, Copertina, fotoDi, Linguetta, Occhiello } from "@/components/ArticleCard";

/** Il marchio attuale di X: la libreria di icone ha ancora l'uccellino di Twitter. */
function SimboloX({ className }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.9 2H22l-7.3 8.3L23 22h-6.6l-5.2-6.8L5.3 22H2.2l7.8-8.9L1.6 2h6.8l4.7 6.2ZM17.7 20h1.8L7 3.9H5.1Z" />
    </svg>
  );
}

const fmt = (iso: string) =>
  new Intl.DateTimeFormat("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    // La compilazione gira in un altro fuso: l'ora scritta è sempre quella italiana
    timeZone: "Europe/Rome",
  }).format(new Date(iso));

/**
 * Renderer dei blocchi del corpo articolo.
 * - AdSlot in-article dopo la fine della 2ª sezione h2 (posizione IAB in-article).
 * - "Leggi anche" con foto dopo la fine della 4ª sezione h2: internal linking
 *   dentro il corpo del testo verso il primo articolo correlato.
 * - Richiami a margine negli articoli lunghi: frasi del testo stesso (lib/richiami).
 * Il testo sta in una colonna da leggere; tabelle, pubblicità e «Leggi anche» usano tutta la larghezza.
 */
function ArticleBody({ blocks, promo, aMargine }: { blocks: Block[]; promo?: FullArticle; aMargine: Map<number, string> }) {
  const annuncio = (
    <AdSlot
      key="ad-inarticle"
      format="leaderboard"
      id="article_infeed_1"
      className="largo my-10"
      creative={EIC_STRIP("article_infeed_1")}
      creativeMobile={EIC_INFEED("article_infeed_1")}
    />
  );
  const out: React.ReactNode[] = [];
  let h2Seen = 0;
  let adInserted = false;
  let promoInserted = false;

  blocks.forEach((b, i) => {
    if (b.type === "h2") {
      h2Seen += 1;
      if (h2Seen === 3 && !adInserted) {
        adInserted = true;
        out.push(annuncio);
      }
      if (h2Seen === 5 && !promoInserted && promo) {
        promoInserted = true;
        out.push(
          <aside key="leggi-anche" aria-label="Leggi anche" className={`largo my-10 border-y-[3px] border-navy py-5 ${conFoto(promo) ? "grid grid-cols-[116px_minmax(0,1fr)] gap-x-4 sm:grid-cols-[270px_minmax(0,1fr)] sm:gap-x-6" : ""}`}>
            <Copertina article={promo} formato="aspect-[4/3] sm:aspect-[3/2]" className="self-start" />
            <div>
              <p className="occhiello">Leggi anche{promo.sponsor && <span className="ml-2 text-ink-2">Contenuto sponsorizzato · {promo.sponsor}</span>}</p>
              <p className="titolo mt-0.5 text-[20px] leading-[25px] sm:text-[27px] sm:leading-[32px]">
                <Link href={articleUrl(promo.slug)}>{promo.title}</Link>
              </p>
              <p className="mt-2 hidden text-[17px] leading-[26px] text-ink-2 sm:block">{promo.excerpt}</p>
            </div>
          </aside>
        );
      }
      out.push(
        <h2 key={i} id={b.id}>
          {b.text}
        </h2>
      );
      return;
    }
    const frase = aMargine.get(i);
    // La frase sta in un attributo: è già scritta nel testo, a chi ascolta la pagina non va ripetuta
    if (frase) out.push(<div key={`r${i}`} className="richiamo" data-frase={frase} aria-hidden="true" />);
    switch (b.type) {
      case "p":
        out.push(
          <p key={i}>
            {renderRichText(b.text)}
          </p>
        );
        break;
      case "h3":
        out.push(
          <h3 key={i}>
            {renderRichText(b.text)}
          </h3>
        );
        break;
      case "list":
        out.push(
          <ul key={i}>
            {b.items.map((item, j) => (
              <li key={j}>
                {renderRichText(item)}
              </li>
            ))}
          </ul>
        );
        break;
      case "quote":
        out.push(
          <blockquote key={i} className="largo my-10 bg-ocra-carta px-5 py-6 sm:px-8 sm:py-7">
            <p className="font-serif text-[23px] font-semibold leading-[31px] text-navy sm:text-[27px] sm:leading-[37px]">{renderRichText(b.text)}</p>
            {b.author && <cite className="mt-2 block text-[16px] not-italic leading-6 text-ink-3">— {b.author}</cite>}
          </blockquote>
        );
        break;
      case "table":
        // Tabelle strutturate: dati facilmente estratti da AI Overview / featured snippet
        out.push(
          <div key={i} className="quadro largo my-9">
            <table>
              {b.caption && <caption>{renderRichText(b.caption)}</caption>}
              <thead>
                <tr>
                  {b.head.map((h, j) => (
                    <th key={j} scope="col">{renderRichText(h)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((row, j) => (
                  <tr key={j}>
                    {row.map((cell, k) =>
                      k === 0 ? (
                        <th key={k} scope="row">{renderRichText(cell)}</th>
                      ) : (
                        <td key={k}>{renderRichText(cell)}</td>
                      )
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        break;
    }
  });

  // Fallback: se l'articolo ha meno di 3 h2, l'annuncio va a metà corpo
  if (!adInserted) {
    const mid = Math.max(1, Math.floor(out.length / 2));
    out.splice(mid, 0, annuncio);
  }

  return <div className="corpo">{out}</div>;
}

/**
 * Vista articolo completa (server component — nessun hook: FaqItem e
 * ReadingProgress sono client component isolati). Metadata e JSON-LD
 * vivono nella route server app/articolo/[slug]/page.tsx.
 */
export default function ArticleView({ article }: { article: FullArticle }) {
  const toc = article.body.filter((b): b is Extract<Block, { type: "h2" }> => b.type === "h2");
  const related = getRelatedArticles(article.related);
  const foto = fotoDi(article);
  /*
    In fondo, i correlati scelti dalla redazione. Se sono meno di tre, o senza foto, si aggiungono
    pezzi con foto della stessa sezione: i correlati restano tutti.
  */
  const mancanti = Math.max(0, 3 - related.filter(conFoto).length);
  const aggiunti = getArticlesByCategory(article.category)
    .filter((a) => a.slug !== article.slug && !a.sponsor && conFoto(a) && !related.includes(a))
    .slice(0, mancanti);
  const finali = [...related.filter(conFoto), ...aggiunti];
  const altriCorrelati = related.filter((a) => !conFoto(a));

  // Fonti e aziende citate: domini esterni linkati nel contenuto (E-E-A-T + GEO)
  const bodyTexts: string[] = article.body.flatMap((b) => {
    switch (b.type) {
      case "p":
      case "h3":
      case "quote":
        return [b.text];
      case "list":
        return b.items;
      case "table":
        return [b.caption ?? "", ...b.head, ...b.rows.flat()];
      default:
        return [];
    }
  });
  const sources = extractExternalLinks([
    ...article.summary,
    ...bodyTexts,
    ...article.faqs.flatMap((f) => [f.q, f.a]),
  ]);

  // Navigazione precedente/successivo per data di pubblicazione (internal linking flow)
  const idx = ALL_ARTICLES.findIndex((a) => a.slug === article.slug);
  const prevArticle = idx >= 0 ? ALL_ARTICLES[idx + 1] : undefined; // più vecchio
  const nextArticle = idx > 0 ? ALL_ARTICLES[idx - 1] : undefined; // più recente

  const authorProfile = getAuthorByName(article.author.name);

  // URL di condivisione reali: erano tre link a "#" su ogni articolo
  const u = encodeURIComponent(`${SITE.url}/articolo/${article.slug}/`);
  const t = encodeURIComponent(article.title);
  const condivisione = [
    { Icon: Facebook, label: "Condividi su Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { Icon: Linkedin, label: "Condividi su LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { Icon: SimboloX, label: "Condividi su X", href: `https://x.com/intent/tweet?url=${u}&text=${t}` },
  ];

  return (
    <>
      {/* Barra progresso lettura + torna su (solo pagine articolo) */}
      <ReadingProgress />

      <div className="pagina pt-4">
        <article itemScope itemType="https://schema.org/NewsArticle">
          {/* Breadcrumb semantico + aria */}
          <nav aria-label="Breadcrumb">
            <ol className="dati flex min-w-0 items-center gap-1.5 whitespace-nowrap">
              <li><Link href="/" className="hover:text-navy hover:underline">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={categoryUrl(article.category)} className="hover:text-navy hover:underline">{article.category}</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="min-w-0 truncate">{article.title}</li>
            </ol>
          </nav>

          {/*
            Apertura: titolo a tutta pagina, sommario e firma affiancati, foto intera sotto.
            Se la copertina è una vecchia grafica col titolo dentro, si mostra la sua sola parte
            fotografica, accanto al titolo; se non ha una parte fotografica, la grafica resta piccola.
          */}
          <header className={`mt-3 ${foto?.larga ? "" : "gap-x-12 lg:grid lg:grid-cols-[minmax(0,1fr)_400px]"}`}>
            <div>
              <p className="occhiello text-[17px] leading-6">{article.category}</p>
              {article.sponsor && (
                <p className="mt-1 inline-block bg-ocra-carta px-2 py-1 text-[15px] font-semibold leading-5 text-ink" role="note">
                  Contenuto sponsorizzato · {article.sponsor}
                </p>
              )}
              <h1 itemProp="headline" className={`titolo mt-1 tracking-[-0.01em] ${foto?.larga ? "max-w-[1160px] text-[34px] leading-[38px] sm:text-[58px] sm:leading-[62px]" : "text-[34px] leading-[38px] sm:text-[50px] sm:leading-[55px]"}`}>
                {article.title}
              </h1>
              <div className={foto?.larga ? "gap-x-12 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start" : ""}>
                <p className="mt-4 text-[20px] leading-[29px] text-ink-2 sm:text-[22px] sm:leading-[32px]">{article.subtitle}</p>
          {/* Firma: E-E-A-T (autore, ruolo, date machine-readable) */}
          <div className="mt-5 flex flex-col gap-y-3 border-t border-filo-2 pt-3">
            <div className="text-[16px] leading-[24px] text-ink-2">
              <p>
                <span className="font-semibold text-ink">
                  di{" "}
                  {authorProfile ? (
                    <Link
                      href={authorUrl(authorProfile.slug)}
                      itemProp="author"
                      className="underline decoration-ocra decoration-2 underline-offset-[3px] hover:decoration-navy"
                    >
                      {article.author.name}
                    </Link>
                  ) : (
                    <span itemProp="author">{article.author.name}</span>
                  )}
                </span>
                , {article.author.role}
              </p>
              <p className="dati">
                <time dateTime={article.published} itemProp="datePublished">
                  Pubblicato: {fmt(article.published)}
                </time>
                <span aria-hidden="true"> · </span>
                <time dateTime={article.updated} itemProp="dateModified">
                  Aggiornato: {fmt(article.updated)}
                </time>
                <span aria-hidden="true"> · </span>
                {article.readingTime} min di lettura
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {/* Aggiungi ai preferiti su Google: link diretto, senza script di Google */}
            <a
              className="gpref"
              href="https://www.google.com/preferences/favorites?q=corrieredile.it"
              target="_blank"
              rel="noopener"
              aria-label="Aggiungi Corriere Edile ai preferiti su Google"
            >
              <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true" focusable="false">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              <span>Aggiungi ai preferiti su Google</span>
            </a>
              {/* Condivisione social */}
              <div className="flex items-center gap-1.5 sm:gap-2" role="group" aria-label="Condividi l'articolo">
                {condivisione.map(({ Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-9 w-9 items-center justify-center border border-filo-2 text-navy transition-colors hover:border-navy hover:bg-navy-50"
                  >
                    <Icon className="h-[17px] w-[17px]" strokeWidth={1.75} />
                  </a>
                ))}
              </div>
            </div>
          </div>

              </div>
            </div>
            {!foto?.larga && (
              <figure className="mt-5 lg:mt-1">
                <img
                  src={foto?.src ?? article.image}
                  alt={article.imageAlt}
                  width={800}
                  height={foto ? 1000 : 420}
                  fetchPriority="high"
                  className={`w-full bg-navy-50 object-cover ${!foto ? "aspect-[1200/630]" : foto.verticale ? "aspect-[4/3] lg:aspect-[4/5]" : "aspect-[3/2]"}`}
                />
                {article.imageCaption && <figcaption className="dati mt-1.5">{article.imageCaption} <span>Grafica: Corriere Edile</span></figcaption>}
                <link itemProp="image" href={`${SITE.url}${article.image}`} />
              </figure>
            )}
          </header>
          {foto?.larga && (
            <figure className="mt-6">
              <picture>
                {foto.webp && <source srcSet={foto.webp} type="image/webp" />}
                <img
                  src={article.image}
                  alt={article.imageAlt}
                  width={1440}
                  height={720}
                  fetchPriority="high"
                  itemProp="image"
                  className="aspect-[3/2] w-full bg-navy-50 object-cover sm:aspect-[2/1]"
                />
              </picture>
              {article.imageCaption && (
                <figcaption className="dati mt-1.5">
                  {article.imageCaption} <span>Grafica: Corriere Edile</span>
                </figcaption>
              )}
            </figure>
          )}

          {/*
            Due colonne: a sinistra si legge, a destra indice e notizie accompagnano la lettura.
            Sul telefono l'ordine è sintesi, indice, testo, poi il resto.
          */}
          <div className="mt-8 flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-x-12">
            {/*
              Box "In sintesi" — pattern answer-first (AEO):
              le key takeaway in apertura danno una risposta completa e citabile
              anche a chi (umano o AI) legge solo l'inizio del contenuto.
            */}
            {article.summary.length > 0 && (
              <section id="in-sintesi-box" aria-labelledby="in-sintesi" className="order-1 bg-ocra-carta px-5 pb-5 pt-4 sm:px-7 sm:pb-6 sm:pt-5 lg:col-start-1 lg:row-start-1">
                <h2 id="in-sintesi" className="font-serif text-[25px] font-extrabold leading-[30px] text-navy">In sintesi</h2>
                <ul className="mt-2 grid gap-x-9 sm:grid-cols-2">
                  {article.summary.map((s, i) => (
                    <li key={i} className="border-t border-[#E3CB93] py-3 last:odd:col-span-full text-[17px] leading-[25px] text-ink sm:text-[18px] sm:leading-[27px]">
                      {renderRichText(s)}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Colonna: la pubblicità in cima resta lì, indice e ultime notizie seguono la lettura */}
            <aside aria-label="Indice e ultime notizie" className="contents lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-9">
              <div className="contents lg:order-2 lg:sticky lg:top-5 lg:block">
                <nav aria-labelledby="indice" className="order-2 mt-8 lg:mt-0">
                  <h2 id="indice" className="border-t-[3px] border-navy pt-2 font-serif text-[21px] font-extrabold leading-[26px] text-navy">
                    Indice dell'articolo
                  </h2>
                  <ol className="mt-1">
                    {toc.map((t) => (
                      <li key={t.id} className="border-b border-filo last:border-b-0">
                        <a href={`#${t.id}`} className="block py-2 text-[16px] leading-[21px] text-ink-2 hover:text-navy hover:underline">
                          {t.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
                <div className="colonna order-6 mt-10 lg:mt-7"><AppenaPubblicati escludi={article.slug} quanti={toc.length > 8 ? 2 : 3} /></div>
              </div>
              <div className="order-5 mt-10 lg:order-1 lg:mt-0">
                <AdSlot format="mpu" id="article_mpu_sidebar" creative={EIC_BOX("article_mpu_sidebar")} />
              </div>
            </aside>

            <div className="order-3 mt-8 min-w-0 lg:col-start-1 lg:row-start-2">
              {/* Corpo del testo: renderer blocchi con gerarchia H2/H3 pulita */}
              <div data-editorial-body><ArticleBody
                blocks={article.body}
                promo={related[0]}
                aMargine={article.sponsor ? new Map() : richiami(article.body)}
              /></div>

              {/*
                Box "Fonti e aziende citate" — generato automaticamente dai link
                esterni presenti nel contenuto. E-E-A-T (fonti verificabili) e GEO
                (entità citabili dai motori generativi). Nascosto se zero link.
              */}
              {sources.length > 0 && (
                <section aria-labelledby="fonti-aziende" className="mt-12">
                  <Linguetta id="fonti-aziende" titolo="Fonti e aziende citate" />
                  <p className="dati mt-2">Riferimenti ufficiali citati in questo articolo (link esterni):</p>
                  <ul className="mt-1 gap-x-8 sm:columns-2">
                    {sources.map((s) => (
                      <li key={s.url} className="break-inside-avoid border-b border-filo py-2">
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener"
                          className="block text-[16px] font-semibold leading-[21px] text-navy hover:underline"
                        >
                          {s.label}
                          <span className="dati block font-normal">{s.domain}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* FAQ articolo con FAQPage schema */}
              <section id="faq-articolo" aria-labelledby="faq-articolo-title" className="mt-12">
                <Linguetta id="faq-articolo-title" titolo="Domande frequenti" />
                {article.faqs.map((f, i) => (
                  <FaqItem key={i} q={f.q} a={f.a} rich />
                ))}
              </section>

              {/* Tag: testo semplice. Prima erano link che portavano tutti alla home. */}
              <p className="mt-6 text-[15px] leading-6 text-ink-3" aria-label="Tag dell'articolo">
                <span className="font-semibold text-ink-2">Argomenti:</span> {article.tags.join(", ")}
              </p>

              {/* Author box — E-E-A-T: competenza e autorevolezza dichiarate */}
              <aside aria-label="Informazioni sull'autore" className="mt-8 border-y border-filo-2 py-5">
                <p className="titolo text-[21px] leading-7">
                  {authorProfile ? (
                    <Link href={authorUrl(authorProfile.slug)}>{article.author.name}</Link>
                  ) : (
                    article.author.name
                  )}
                </p>
                <p className="occhiello">{article.author.role}</p>
                <p className="mt-2 text-[16px] leading-[24px] text-ink-2">{renderRichText(article.author.bio)}</p>
                {authorProfile && (
                  <p className="mt-2 text-[16px]">
                    <Link
                      href={authorUrl(authorProfile.slug)}
                      className="font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-[3px] hover:decoration-navy"
                    >
                      Tutti gli articoli di {article.author.name}
                    </Link>
                  </p>
                )}
              </aside>
            </div>

          </div>
        </article>

        {/* Articoli correlati (slug reali risolti) */}
        {finali.length > 0 && (
          <section aria-labelledby="correlati" className="mt-12">
            <Linguetta id="correlati" titolo="Articoli correlati" />
            <div className="grid gap-x-8 gap-y-7 pt-4 md:grid-cols-3">
              {finali.map((a) => (
                <div key={a.slug}>
                  <ArticleCard article={a} />
                </div>
              ))}
            </div>
          </section>
        )}

        {altriCorrelati.length > 0 && (
          <ul aria-label="Altri articoli correlati" className="mt-7 grid gap-x-8 border-t border-filo md:grid-cols-3">
            {altriCorrelati.map((a) => (
              <li key={a.slug} className="border-b border-filo py-4 md:border-b-0">
                <Occhiello article={a} data />
                <p className="titolo mt-0.5 text-[20px] leading-[25px]"><Link href={articleUrl(a.slug)}>{a.title}</Link></p>
              </li>
            ))}
          </ul>
        )}

        {/* Navigazione precedente/successivo — rafforza il flusso di internal linking */}
        <nav aria-label="Navigazione tra articoli" className="mt-10 grid gap-x-10 gap-y-4 border-t border-filo-2 pt-4 sm:grid-cols-2">
          {prevArticle ? (
            <div>
              <p className="dati">Articolo precedente{prevArticle.sponsor && ` · Contenuto sponsorizzato · ${prevArticle.sponsor}`}</p>
              <p className="titolo text-[18px] leading-[23px]"><Link href={articleUrl(prevArticle.slug)}>{prevArticle.title}</Link></p>
            </div>
          ) : (
            <span aria-hidden="true" />
          )}
          {nextArticle && (
            <div className="sm:text-right">
              <p className="dati">Articolo successivo{nextArticle.sponsor && ` · Contenuto sponsorizzato · ${nextArticle.sponsor}`}</p>
              <p className="titolo text-[18px] leading-[23px]"><Link href={articleUrl(nextArticle.slug)}>{nextArticle.title}</Link></p>
            </div>
          )}
        </nav>
      </div>
    </>
  );
}

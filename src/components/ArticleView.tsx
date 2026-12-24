import Link from "next/link";
import { getAuthorByName, authorUrl } from "@/lib/authors";
import { Facebook, Linkedin } from "lucide-react";
import AdSlot from "@/components/AdSlot";
import { EIC_INFEED, EIC_BOX } from "@/lib/adv";
import { AppenaPubblicati } from "@/components/Sidebar";
import ReadingProgress from "@/components/ReadingProgress";
import FaqItem from "@/components/FaqAccordion";
import { SITE } from "@/lib/site";
import { renderRichText, extractExternalLinks } from "@/lib/richText";
import { categoryUrl } from "@/lib/categories";
import {
  ALL_ARTICLES,
  getRelatedArticles,
  type Block,
  type FullArticle,
} from "@/data/fullArticles";
import ArticleCard, { articleUrl, Linguetta, webpSrc } from "@/components/ArticleCard";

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
 * - Box "Leggi anche" dopo la fine della 3ª sezione h2: internal linking
 *   dentro il corpo del testo verso il primo articolo correlato.
 */
function ArticleBody({ blocks, promo }: { blocks: Block[]; promo?: { slug: string; title: string } }) {
  const out: React.ReactNode[] = [];
  let h2Seen = 0;
  let adInserted = false;
  let promoInserted = false;

  blocks.forEach((b, i) => {
    if (b.type === "h2") {
      h2Seen += 1;
      if (h2Seen === 3 && !adInserted) {
        adInserted = true;
        out.push(<AdSlot key="ad-inarticle" format="infeed" id="article_infeed_1" className="my-9" creative={EIC_INFEED("article_infeed_1")} />);
      }
      if (h2Seen === 4 && !promoInserted && promo) {
        promoInserted = true;
        out.push(
          <aside key="leggi-anche" aria-label="Leggi anche" className="my-9 border-y border-filo-2 py-4">
            <p className="occhiello">Leggi anche</p>
            <p className="titolo mt-0.5 text-[21px] leading-[27px]">
              <Link href={articleUrl(promo.slug)}>{promo.title}</Link>
            </p>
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
          <blockquote key={i} className="my-9 border-t-[3px] border-ocra pt-4">
            <p className="font-serif text-[23px] font-semibold leading-[32px] text-navy">{renderRichText(b.text)}</p>
            {b.author && <cite className="mt-2 block text-[16px] not-italic leading-6 text-ink-3">— {b.author}</cite>}
          </blockquote>
        );
        break;
      case "table":
        // Tabelle strutturate: dati facilmente estratti da AI Overview / featured snippet
        out.push(
          <div key={i} className="quadro my-8">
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
    out.splice(mid, 0, <AdSlot key="ad-inarticle" format="infeed" id="article_infeed_1" className="my-9" creative={EIC_INFEED("article_infeed_1")} />);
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

          <header className="mt-4 max-w-[1000px]">
            <p className="occhiello text-[16px] leading-6">{article.category}</p>
            {article.sponsor && (
              <p className="mt-1 inline-block bg-ocra-carta px-2 py-1 text-[15px] font-semibold leading-5 text-ink" role="note">
                Contenuto sponsorizzato · {article.sponsor}
              </p>
            )}
            <h1 itemProp="headline" className="titolo mt-1 text-[33px] leading-[37px] tracking-[-0.005em] sm:text-[48px] sm:leading-[53px]">
              {article.title}
            </h1>
            <p className="mt-3 text-[19px] leading-[28px] text-ink-2 sm:text-[21px] sm:leading-[31px]">{article.subtitle}</p>
          </header>

          {/* Firma: E-E-A-T (autore, ruolo, date machine-readable) */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-y border-filo py-3">
            <div className="text-[15px] leading-[22px] text-ink-2">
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

          {/*
            Tre colonne sul computer: indice che accompagna la lettura, testo, colonna
            di servizio. Sul telefono l'ordine è quello del codice: foto, sintesi, indice, testo.
          */}
          <div className="mt-5 lg:grid lg:grid-cols-[212px_minmax(0,1fr)_300px] lg:gap-x-10">
            {/* Immagine principale con figcaption/credit — semantica <figure>, WebP + fallback */}
            <figure className="lg:col-span-2">
              <picture>
                {webpSrc(article.image) && <source srcSet={webpSrc(article.image)} type="image/webp" />}
                <img
                  src={article.image}
                  alt={article.imageAlt}
                  width={1200}
                  height={675}
                  fetchPriority="high"
                  itemProp="image"
                  className="aspect-[16/9] w-full bg-navy-50 object-cover"
                />
              </picture>
              {article.imageCaption && (
                <figcaption className="dati mt-1.5 text-[14px]">
                  {article.imageCaption} <span>Grafica: Corriere Edile</span>
                </figcaption>
              )}
            </figure>

            {/*
              Box "In sintesi" — pattern answer-first (AEO):
              le key takeaway in apertura danno una risposta completa e citabile
              anche a chi (umano o AI) legge solo l'inizio del contenuto.
            */}
            {article.summary.length > 0 && (
              <section id="in-sintesi-box" aria-labelledby="in-sintesi" className="mt-7 lg:col-start-2 lg:row-start-2">
                <Linguetta id="in-sintesi" titolo="In sintesi" />
                <ul className="bg-ocra-carta px-4 py-1 sm:px-5">
                  {article.summary.map((s, i) => (
                    <li key={i} className="border-b border-[#EBD9AE] py-3 text-[17px] leading-[25px] text-ink last:border-b-0">
                      {renderRichText(s)}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Indice con anchor link — UX + jump links in SERP */}
            <div className="mt-7 lg:col-start-1 lg:row-span-2 lg:row-start-2">
              <nav aria-labelledby="indice" className="lg:sticky lg:top-5 lg:max-h-[calc(100vh-40px)] lg:overflow-y-auto">
                <h2 id="indice" className="border-b-[3px] border-navy pb-1.5 font-serif text-[18px] font-bold leading-6 text-navy">
                  Indice dell'articolo
                </h2>
                <ol>
                  {toc.map((t) => (
                    <li key={t.id} className="border-b border-filo">
                      <a href={`#${t.id}`} className="block py-2 text-[16px] leading-[21px] text-ink-2 hover:text-navy hover:underline lg:text-[15px] lg:leading-5">
                        {t.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>

            <div className="mt-8 min-w-0 lg:col-start-2 lg:row-start-3">
              {/* Corpo del testo: renderer blocchi con gerarchia H2/H3 pulita */}
              <div data-editorial-body><ArticleBody
                blocks={article.body}
                promo={related[0] ? { slug: related[0].slug, title: related[0].title } : undefined}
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

            {/* ============ Colonna di servizio: segue la lettura ============ */}
            <div className="mt-10 lg:col-start-3 lg:row-span-3 lg:row-start-1 lg:mt-0">
              <aside aria-label="Contenuti correlati" className="space-y-7 lg:sticky lg:top-5">
                <AdSlot format="mpu" id="article_mpu_sidebar" creative={EIC_BOX("article_mpu_sidebar")} />
                <AppenaPubblicati escludi={article.slug} />
              </aside>
            </div>
          </div>
        </article>

        {/* Articoli correlati (slug reali risolti) */}
        {related.length > 0 && (
          <section aria-labelledby="correlati" className="mt-12">
            <Linguetta id="correlati" titolo="Articoli correlati" />
            <div className="grid gap-y-6 pt-5 md:grid-cols-3">
              {related.map((a, i) => (
                <div key={a.slug} className={`border-filo ${i % 3 > 0 ? "border-t pt-6 md:border-l md:border-t-0 md:pl-6 md:pt-0" : ""} ${i % 3 < 2 ? "md:pr-6" : ""}`}>
                  <ArticleCard article={a} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Navigazione precedente/successivo — rafforza il flusso di internal linking */}
        <nav aria-label="Navigazione tra articoli" className="mt-10 grid gap-x-10 gap-y-4 border-t border-filo-2 pt-4 sm:grid-cols-2">
          {prevArticle ? (
            <div>
              <p className="dati">Articolo precedente</p>
              <p className="titolo text-[18px] leading-[23px]"><Link href={articleUrl(prevArticle.slug)}>{prevArticle.title}</Link></p>
            </div>
          ) : (
            <span aria-hidden="true" />
          )}
          {nextArticle && (
            <div className="sm:text-right">
              <p className="dati">Articolo successivo</p>
              <p className="titolo text-[18px] leading-[23px]"><Link href={articleUrl(nextArticle.slug)}>{nextArticle.title}</Link></p>
            </div>
          )}
        </nav>
      </div>
    </>
  );
}

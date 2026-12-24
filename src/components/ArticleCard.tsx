import Link from "next/link";
import type { FullArticle } from "@/data/fullArticles";
import webpImages from "@/data/webp-images.json";
import copertineConTesto from "@/data/copertine-con-testo.json";

const availableWebpImages = new Set(webpImages);
const conTesto = new Set(copertineConTesto);

export function formatDateIT(iso: string) {
  return new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(iso)
  );
}

/** Data breve per le righe del registro, es. "19 dic 2026" */
export function formatDateShortIT(iso: string) {
  return new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short", year: "numeric" }).format(
    new Date(iso)
  );
}

export function articleUrl(slug: string) {
  return `/articolo/${slug}/`;
}

/** Usa WebP soltanto quando il file è presente; altrimenti resta il JPEG originale. */
export function webpSrc(jpgPath: string) {
  const candidate = jpgPath.replace(/\.jpg$/, ".webp");
  return availableWebpImages.has(candidate) ? candidate : undefined;
}

/**
 * Le copertine più vecchie sono grafiche con il titolo scritto dentro: in un
 * elenco ripetono il titolo e, rimpicciolite, non si leggono. Quegli articoli
 * si mostrano senza immagine. Un articolo nuovo ha la foto, salvo che il suo
 * file venga aggiunto a src/data/copertine-con-testo.json.
 */
export function conFoto(a: Pick<FullArticle, "image">) {
  return !conTesto.has(a.image);
}

/** Nome della sezione; per i contenuti a pagamento, sempre la dichiarazione dello sponsor. */
export function Occhiello({
  article,
  data = false,
  sezione = true,
  className = "",
}: {
  article: Pick<FullArticle, "category" | "sponsor" | "published">;
  data?: boolean;
  /** Spento nelle pagine di sezione, dove il nome sarebbe uguale su ogni riga. */
  sezione?: boolean;
  className?: string;
}) {
  return (
    <p className={`occhiello ${className}`}>
      {sezione && <span className="mr-2">{article.category}</span>}
      {article.sponsor && (
        <span className="mr-2 text-ink-2">Contenuto sponsorizzato · {article.sponsor}</span>
      )}
      {data && (
        <time dateTime={article.published} className="font-normal text-ink-3">
          {formatDateIT(article.published)}
        </time>
      )}
    </p>
  );
}

export function ArticleMeta({ date, readingTime }: { date: string; readingTime: number }) {
  return (
    <p className="dati">
      {/* <time datetime> = data machine-readable per crawler e rich results */}
      <time dateTime={date}>{formatDateIT(date)}</time>
      <span aria-hidden="true"> · </span>
      {readingTime} min di lettura
    </p>
  );
}

/** Copertina sempre 16:9, il formato in cui è stata prodotta: niente ritagli sul soggetto. */
export function Copertina({
  article,
  larghezza = 600,
  priority = false,
  className = "",
}: {
  article: Pick<FullArticle, "image" | "imageAlt" | "slug">;
  larghezza?: number;
  priority?: boolean;
  className?: string;
}) {
  const webp = webpSrc(article.image);
  return (
    <Link href={articleUrl(article.slug)} className={`block ${className}`} tabIndex={-1} aria-hidden="true">
      <picture>
        {webp && <source srcSet={webp} type="image/webp" />}
        <img
          src={article.image}
          alt={article.imageAlt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          width={larghezza}
          height={Math.round((larghezza * 9) / 16)}
          className="aspect-[16/9] w-full bg-navy-50 object-cover"
        />
      </picture>
    </Link>
  );
}

/** Articolo in colonna: foto (se c'è), sezione, titolo, sommario, data. */
export default function ArticleCard({
  article,
  priority = false,
  livello: Titolo = "h3",
  sommario = true,
}: {
  article: FullArticle;
  priority?: boolean;
  livello?: "h2" | "h3";
  sommario?: boolean;
}) {
  const foto = conFoto(article);
  return (
    <article className="flex flex-col">
      {foto && <Copertina article={article} priority={priority} className="mb-3" />}
      <Occhiello article={article} />
      <Titolo className={`titolo mt-1 ${foto ? "text-[21px] leading-[26px]" : "text-[23px] leading-[28px]"}`}>
        <Link href={articleUrl(article.slug)}>{article.title}</Link>
      </Titolo>
      {sommario && (
        <p className={`mt-2 text-[16px] leading-[23px] text-ink-2 ${foto ? "line-clamp-3" : "line-clamp-6"}`}>
          {article.excerpt}
        </p>
      )}
      <div className="mt-2">
        <ArticleMeta date={article.published} readingTime={article.readingTime} />
      </div>
    </article>
  );
}

/** Riga larga: foto a sinistra e testo a destra. Sul telefono la foto resta piccola di lato. */
export function RigaArticolo({ article, sezione = true }: { article: FullArticle; sezione?: boolean }) {
  const foto = conFoto(article);
  return (
    <article className={foto ? "grid grid-cols-[112px_minmax(0,1fr)] gap-x-4 sm:grid-cols-[256px_minmax(0,1fr)] sm:gap-x-6" : ""}>
      {foto && <Copertina article={article} larghezza={512} className="mt-1" />}
      <div>
        <Occhiello article={article} data sezione={sezione} />
        <h3 className="titolo mt-0.5 text-[19px] leading-[24px] sm:text-[23px] sm:leading-[28px]">
          <Link href={articleUrl(article.slug)}>{article.title}</Link>
        </h3>
        <p className="mt-1.5 hidden text-[16px] leading-[23px] text-ink-2 sm:line-clamp-3">{article.excerpt}</p>
      </div>
    </article>
  );
}

/** Righe con data e titolo, come in un registro di protocollo. */
export function Registro({
  articles,
  livello: Titolo = "h3",
  sommario = false,
}: {
  articles: FullArticle[];
  livello?: "h3" | "h4";
  sommario?: boolean;
}) {
  return (
    <ul className="registro">
      {articles.map((a) => (
        <li key={a.slug} className="break-inside-avoid">
          <time dateTime={a.published}>{formatDateShortIT(a.published)}</time>
          <div>
            <Titolo className="leading-[21px]">
              <Link href={articleUrl(a.slug)}>{a.title}</Link>
            </Titolo>
            {a.sponsor && <p className="dati">Contenuto sponsorizzato · {a.sponsor}</p>}
            {sommario && <p className="mt-0.5 text-[15px] leading-[21px] text-ink-2">{a.excerpt}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Titolo di sezione con la linguetta da fascicolo. */
export function Linguetta({
  id,
  titolo,
  children,
  className = "",
}: {
  id: string;
  titolo: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`linguetta ${className}`}>
      <h2 id={id} className="linguetta-titolo">{titolo}</h2>
      {children}
    </div>
  );
}

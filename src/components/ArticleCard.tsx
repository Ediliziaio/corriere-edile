import Link from "next/link";
import type { FullArticle } from "@/data/fullArticles";
import webpImages from "@/data/webp-images.json";
import copertineConTesto from "@/data/copertine-con-testo.json";
import ritagli from "@/data/ritagli.json";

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

export interface Foto {
  src: string;
  webp?: string;
  /** Larga abbastanza per reggere un'apertura: le foto intere, non i ritagli. */
  larga: boolean;
  /** Ritaglio verticale: sta bene in piedi, accanto al titolo o in vetrina. */
  verticale: boolean;
}

/**
 * La foto da mostrare in pagina, se c'è.
 * Le copertine più vecchie sono grafiche con il titolo scritto dentro: in un elenco lo
 * ripetono e, rimpicciolite, non si leggono. Di quelle si usa la sola parte fotografica
 * (scripts/ritaglia-copertine.py); se una parte fotografica non c'è, niente immagine.
 * Un articolo nuovo ha la foto, salvo che il suo file venga aggiunto a copertine-con-testo.json.
 */
export function fotoDi(a: Pick<FullArticle, "image">): Foto | null {
  if (!conTesto.has(a.image)) return { src: a.image, webp: webpSrc(a.image), larga: true, verticale: false };
  const r = (ritagli as Record<string, { src: string; w: number; h: number }>)[a.image];
  return r ? { src: r.src, larga: false, verticale: r.h > r.w } : null;
}
export const conFoto = (a: Pick<FullArticle, "image">) => fotoDi(a) !== null;
export const conFotoLarga = (a: Pick<FullArticle, "image">) => Boolean(fotoDi(a)?.larga);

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

/** La foto dell'articolo, nel formato che serve al blocco. */
export function Copertina({
  article,
  larghezza = 600,
  formato = "aspect-[3/2]",
  priority = false,
  className = "",
}: {
  article: Pick<FullArticle, "image" | "imageAlt" | "slug">;
  larghezza?: number;
  formato?: string;
  priority?: boolean;
  className?: string;
}) {
  const foto = fotoDi(article);
  if (!foto) return null;
  return (
    <Link href={articleUrl(article.slug)} className={`block ${className}`} tabIndex={-1} aria-hidden="true">
      <picture>
        {foto.webp && <source srcSet={foto.webp} type="image/webp" />}
        <img
          src={foto.src}
          alt={article.imageAlt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          width={larghezza}
          height={Math.round((larghezza * 2) / 3)}
          className={`${formato} w-full bg-navy-50 object-cover`}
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
  sezione = true,
  formato,
}: {
  article: FullArticle;
  priority?: boolean;
  livello?: "h2" | "h3";
  sommario?: boolean;
  sezione?: boolean;
  formato?: string;
}) {
  const foto = conFoto(article);
  return (
    <article className="flex flex-col">
      {foto && <Copertina article={article} priority={priority} formato={formato} className="mb-3" />}
      <Occhiello article={article} sezione={sezione} />
      <Titolo className={`titolo mt-1 ${foto ? "text-[22px] leading-[27px]" : "text-[25px] leading-[30px]"}`}>
        <Link href={articleUrl(article.slug)}>{article.title}</Link>
      </Titolo>
      {sommario && (
        <p className={`mt-2 text-[16px] leading-[24px] text-ink-2 ${foto ? "line-clamp-3" : "line-clamp-6"}`}>
          {article.excerpt}
        </p>
      )}
      <div className="mt-2">
        <ArticleMeta date={article.published} readingTime={article.readingTime} />
      </div>
    </article>
  );
}

/** Pezzo medio: foto da una parte, titolo dall'altra. Regge anche sul telefono. */
export function RigaArticolo({
  article,
  sezione = true,
  sommario = true,
  foto = "sinistra",
  grande = false,
  livello: Titolo = "h3",
}: {
  article: FullArticle;
  sezione?: boolean;
  sommario?: boolean;
  foto?: "sinistra" | "destra";
  /** Foto più larga: per le righe a tutta colonna. */
  grande?: boolean;
  livello?: "h2" | "h3";
}) {
  const f = conFoto(article);
  const colonne = foto === "destra"
    ? "grid-cols-[minmax(0,1fr)_116px] sm:grid-cols-[minmax(0,1fr)_200px]"
    : grande ? "grid-cols-[116px_minmax(0,1fr)] sm:grid-cols-[270px_minmax(0,1fr)]" : "grid-cols-[116px_minmax(0,1fr)] sm:grid-cols-[200px_minmax(0,1fr)]";
  return (
    <article className={f ? `grid gap-x-4 sm:gap-x-5 ${colonne}` : ""}>
      {f && <Copertina article={article} larghezza={400} formato="aspect-[4/3]" className={`mt-1 self-start ${foto === "destra" ? "order-2" : ""}`} />}
      <div className="min-w-0">
        <Occhiello article={article} data sezione={sezione} />
        <Titolo className={`titolo mt-0.5 text-[20px] leading-[25px] ${grande ? "sm:text-[25px] sm:leading-[30px]" : "sm:text-[21px] sm:leading-[26px]"}`}>
          <Link href={articleUrl(article.slug)}>{article.title}</Link>
        </Titolo>
        {sommario && <p className={`mt-1.5 text-[16px] leading-[24px] text-ink-2 ${f ? "hidden sm:line-clamp-3" : ""}`}>{article.excerpt}</p>}
      </div>
    </article>
  );
}

/** Breve: solo titolo e data. */
export function Breve({ article, sezione = false, sommario = false, livello: Titolo = "h3" }: { article: FullArticle; sezione?: boolean; sommario?: boolean; livello?: "h2" | "h3" }) {
  return (
    <article>
      <Occhiello article={article} data sezione={sezione} />
      <Titolo className="titolo mt-0.5 text-[19px] leading-[24px]">
        <Link href={articleUrl(article.slug)}>{article.title}</Link>
      </Titolo>
      {sommario && <p className="mt-1.5 line-clamp-3 text-[16px] leading-[24px] text-ink-2">{article.excerpt}</p>}
    </article>
  );
}

/** Righe con data e titolo, come in un registro di protocollo. */
export function Registro({
  articles,
  livello: Titolo = "h3",
  sommario = false,
  breve = false,
}: {
  articles: FullArticle[];
  livello?: "h3" | "h4";
  sommario?: boolean;
  /** Sul telefono solo i titoli, senza la colonna delle date. */
  breve?: boolean;
}) {
  return (
    <ul className={`registro ${breve ? "registro-breve" : ""}`}>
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

/** Titolo di sezione: filo navy e nome in grande. */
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

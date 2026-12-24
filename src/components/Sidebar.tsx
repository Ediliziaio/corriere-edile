import Link from "next/link";
import { getLatestArticles } from "@/data/fullArticles";
import { FIERE, isPast } from "@/lib/fiere";
import { articleUrl, conFoto, Copertina, formatDateIT, Linguetta } from "@/components/ArticleCard";

/**
 * Gli ultimi articoli pubblicati.
 * Prima si chiamava «Più Letti», ma l'elenco è sempre stato quello dei più
 * recenti: nessuna lettura viene contata. Il nome ora dice quello che è.
 */
export function AppenaPubblicati({ escludi, quanti = 3 }: { escludi?: string; quanti?: number }) {
  const items = getLatestArticles(quanti, escludi);
  return (
    <section aria-labelledby="appena-pubblicati">
      <Linguetta id="appena-pubblicati" titolo="Appena pubblicati" />
      <ul>
        {items.map((a) => (
          <li key={a.slug} className={`border-b border-filo py-3 last:border-b-0 ${conFoto(a) ? "grid grid-cols-[88px_minmax(0,1fr)] gap-x-3" : ""}`}>
            <Copertina article={a} larghezza={176} formato="aspect-square" className="mt-1 self-start" />
            <div>
              <time dateTime={a.published} className="dati">{formatDateIT(a.published)}</time>
              {a.sponsor && <span className="dati"> · Contenuto sponsorizzato · {a.sponsor}</span>}
              <p className="titolo mt-0.5 text-[17px] leading-[22px]">
                <Link href={articleUrl(a.slug)}>{a.title}</Link>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Prossime fiere, dal calendario già pubblicato in /fiere-edilizia: solo date documentate. */
export function ProssimeFiere() {
  const prossime = FIERE.filter((f) => !isPast(f)).slice(0, 4);
  if (!prossime.length) return null;
  return (
    <section aria-labelledby="prossime-fiere">
      <Linguetta id="prossime-fiere" titolo="Prossime fiere">
        <Link href="/fiere-edilizia" className="linguetta-link">Calendario</Link>
      </Linguetta>
      <ul>
        {prossime.map((f) => (
          <li key={f.name} className="border-b border-filo py-2.5">
            <p className="dati">{f.dateLabel} · {f.city}</p>
            <p className="titolo text-[17px] leading-[22px]">
              <Link href={articleUrl(f.articleSlug)}>{f.name}</Link>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Box redazione.
 * Sostituisce il precedente form newsletter: prometteva un "briefing delle
 * 7:00" e raccoglieva indirizzi email senza alcun servizio dietro. Meglio un
 * canale che funziona davvero.
 */
export function NewsletterBox() {
  return (
    <section id="newsletter" aria-labelledby="newsletter-title">
      <Linguetta id="newsletter-title" titolo="Scrivi alla redazione" />
      <p className="mt-3 text-[16px] leading-[23px] text-ink-2">
        Hai una segnalazione su una norma, una correzione da proporre o un tema tecnico che
        vorresti approfondito? La redazione legge tutto.
      </p>
      <a
        href="mailto:redazione@corrieredile.it"
        className="mt-2 inline-block text-[16px] font-semibold text-navy underline decoration-ocra decoration-2 underline-offset-4 hover:decoration-navy"
      >
        redazione@corrieredile.it
      </a>
    </section>
  );
}

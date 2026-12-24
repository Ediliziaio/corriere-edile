import { renderRichText } from "@/lib/richText";

/**
 * Domanda espandibile con <details>: funziona senza JavaScript e la risposta
 * sta sempre nell'HTML della pagina, anche quando è chiusa.
 */
export default function FaqItem({ q, a, rich = false }: { q: string; a: string; rich?: boolean }) {
  return (
    <details className="domanda">
      <summary><h3>{q}</h3></summary>
      <p className="max-w-[72ch] pb-4 pr-8 text-[17px] leading-[26px] text-ink-2">
        {rich ? renderRichText(a) : a}
      </p>
    </details>
  );
}

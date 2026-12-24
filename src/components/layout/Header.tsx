"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { CATEGORIES } from "@/data/articles";
import { categoryUrl } from "@/lib/categories";
import { italianDate } from "@/lib/dateIt";
import Marchio from "@/components/layout/Marchio";

/** Pagine di servizio: prima erano raggiungibili quasi solo dal piè di pagina. */
const STRUMENTI = [
  { href: "/quale-titolo-edilizio", label: "Quale pratica serve" },
  { href: "/norme-tecniche", label: "Norme tecniche" },
  { href: "/fiere-edilizia", label: "Calendario fiere" },
  { href: "/archivio", label: "Archivio" },
];

export default function Header({
  buildDate,
  latest,
}: {
  buildDate: string;
  /** Articolo più recente: arriva dal server, così i testi completi non finiscono nel JavaScript. */
  latest: { slug: string; title: string };
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  /*
    Data "edizione di oggi" su sito SSG (output: "export").

    L'HTML statico contiene per forza la data del build: `buildDate` arriva
    come prop dal layout (server) proprio per questo. Il primo render del
    client usa lo stesso valore, quindi l'idratazione combacia; poi l'effect
    valorizza `clientDate` con la data reale del visitatore e, poiche' il
    valore CAMBIA, React aggiorna davvero il nodo.

    Nota: inizializzare lo stato gia' con italianDate() non funziona. In quel
    caso il render di idratazione produce gia' la data corretta e il
    successivo setState scrive lo stesso valore: React salta l'aggiornamento
    del DOM e a schermo resta la data del build.

    suppressHydrationWarning e' corretto qui: la differenza tra la data del
    build e quella del visitatore e' voluta, non un bug da segnalare. Non
    ostacola l'aggiornamento, perche' questo avviene con un re-render
    successivo all'idratazione e non con la riconciliazione iniziale.
  */
  const [clientDate, setClientDate] = useState<string | null>(null);
  useEffect(() => setClientDate(italianDate()), []);
  const today = clientDate ?? buildDate;
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const isHome = pathname === "/";

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q) {
      router.push(`/cerca/?q=${encodeURIComponent(q)}`);
      setMenuOpen(false);
    }
  };

  return (
    <header className="w-full bg-white">
      {/* Testata: simbolo e nome a sinistra, data e ricerca a destra */}
      <div className="pagina flex items-center justify-between gap-6 py-2 md:py-2.5">
        <Link
          href="/"
          aria-label="Corriere Edile — Torna alla homepage"
          className="flex min-w-0 items-center gap-2.5 md:gap-3"
        >
          <Marchio className="h-9 w-auto shrink-0 md:h-[48px]" />
          <span className="min-w-0">
            <span className="block whitespace-nowrap font-serif text-[25px] font-extrabold leading-none tracking-[-0.01em] text-navy md:text-[34px] lg:text-[38px]">
              Corriere Edile
            </span>
            <span className="mt-1 block truncate text-[12.5px] leading-4 text-ink-2 md:mt-1 md:text-[14.5px] md:leading-[18px]">
              Imprese, appalti e codice dei contratti
            </span>
          </span>
        </Link>

        <div className="hidden w-[330px] shrink-0 md:block">
          <div className="mb-1 flex items-baseline justify-between gap-4 text-[14px] leading-5 text-ink-2">
            <p className="first-letter:uppercase" suppressHydrationWarning>
              <span className="sr-only">Data di oggi: </span>
              {today}
            </p>
            <nav aria-label="Servizi utente" className="flex gap-4">
              <Link href="/diventa-autore" className="hover:text-navy hover:underline">Diventa autore</Link>
              <Link href="/contatti" className="hover:text-navy hover:underline">Contatti</Link>
            </nav>
          </div>
          <form role="search" aria-label="Cerca nel sito" className="flex" onSubmit={submitSearch}>
            <label htmlFor="site-search" className="sr-only">Cerca notizie, bonus, norme</label>
            <input
              id="site-search"
              type="search"
              name="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca notizie, bonus, norme"
              className="h-9 min-w-0 flex-1 border border-r-0 border-filo-2 bg-white px-3 text-[15px] text-ink outline-none placeholder:text-ink-3 focus:border-navy"
            />
            <button
              type="submit"
              aria-label="Avvia ricerca"
              className="flex h-9 w-11 shrink-0 items-center justify-center bg-navy text-white transition-colors hover:bg-navy-900"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={2} />
            </button>
          </form>
        </div>

        <button
          className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center text-navy md:hidden"
          aria-label={menuOpen ? "Chiudi menu" : "Apri menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-filo md:hidden">
          <div className="pagina py-4">
            <form role="search" aria-label="Cerca nel sito" onSubmit={submitSearch} className="flex">
              <label htmlFor="site-search-mobile" className="sr-only">Cerca notizie, bonus, norme</label>
              <input
                id="site-search-mobile"
                type="search"
                name="q"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cerca notizie, bonus, norme"
                className="h-11 min-w-0 flex-1 border border-r-0 border-filo-2 px-3 text-[16px] text-ink outline-none placeholder:text-ink-3 focus:border-navy"
              />
              <button
                type="submit"
                aria-label="Avvia ricerca"
                className="flex h-11 w-12 shrink-0 items-center justify-center bg-navy text-white"
              >
                <Search className="h-[18px] w-[18px]" />
              </button>
            </form>
            <ul className="mt-3 grid grid-cols-2 gap-x-4">
              {[
                ...CATEGORIES.map((c) => ({ href: categoryUrl(c), label: c })),
                ...STRUMENTI,
                { href: "/diventa-autore", label: "Diventa autore" },
                { href: "/contatti", label: "Contatti" },
              ].map((v) => (
                <li key={v.href} className="border-b border-filo">
                  <Link
                    href={v.href}
                    className="block py-2.5 text-[16px] font-semibold leading-6 text-ink"
                    onClick={() => setMenuOpen(false)}
                  >
                    {v.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Sezioni: una riga sola, sul telefono scorre di lato */}
      <nav aria-label="Sezioni" className="border-b-[3px] border-t border-b-navy border-t-filo">
        <ul className="pagina scorre flex gap-5 overflow-x-auto md:gap-7">
          {CATEGORIES.map((c) => {
            const attiva = pathname.startsWith(categoryUrl(c));
            return (
              <li key={c}>
                <Link
                  href={categoryUrl(c)}
                  aria-current={attiva ? "page" : undefined}
                  className={`block whitespace-nowrap border-b-[3px] pb-2 pt-[11px] text-[16px] font-semibold leading-5 transition-colors md:pb-1.5 md:pt-[9px] ${
                    attiva ? "border-ocra text-navy" : "border-transparent text-ink hover:border-ocra"
                  }`}
                >
                  {c}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Riga di servizio: ultimo articolo (fuori dalla home, dove è già in apertura) e strumenti */}
      <div className={`border-b border-filo ${isHome ? "hidden lg:block" : ""}`}>
        <div className="pagina flex items-center justify-between gap-6 py-1 text-[14px] leading-5">
          {isHome ? (
            <p className="text-ink-2">Gare, subappalti, codice dei contratti e mercato, per chi lavora nelle imprese</p>
          ) : (
            <p className="min-w-0 truncate text-ink-2">
              Appena pubblicato:{" "}
              <Link href={`/articolo/${latest.slug}/`} className="font-semibold text-navy hover:underline">
                {latest.title}
              </Link>
            </p>
          )}
          <ul className="hidden shrink-0 gap-5 lg:flex">
            {STRUMENTI.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="font-semibold text-navy hover:underline">{s.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}

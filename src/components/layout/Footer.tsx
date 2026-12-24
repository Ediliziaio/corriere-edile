"use client";

import Link from "next/link";
import { CATEGORIES } from "@/data/articles";
import { categoryUrl } from "@/lib/categories";
import { reopenCookiePreferences, TRACKING_ATTIVO } from "@/lib/consent";
import Marchio from "@/components/layout/Marchio";

const voce = "block py-1 text-[16px] leading-6 text-white underline decoration-transparent underline-offset-4 hover:decoration-ocra";

export default function Footer() {
  return (
    <footer className="mt-12 border-t-4 border-ocra bg-navy-900 text-navy-100">
      <div className="pagina grid gap-x-10 gap-y-8 py-10 md:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_1.1fr]">
        {/* Testata + descrizione */}
        <div>
          <Link href="/" aria-label="Corriere Edile — homepage" className="flex items-center gap-3">
            <Marchio chiaro className="h-12 w-auto" />
            <span className="font-serif text-[30px] font-extrabold leading-none text-white">Corriere Edile</span>
          </Link>
          <p className="mt-4 max-w-[44ch] text-[16px] leading-6">
            La testata sulle imprese di costruzione e sugli appalti: gare, subappalti, codice dei
            contratti pubblici e andamento del mercato, spiegati per chi lavora nelle imprese.
          </p>
          {/* Nessuna icona social finche' i profili non esistono: erano quattro
              link morti ripetuti su ogni pagina del sito. */}
        </div>

        {/* Sezioni */}
        <nav aria-label="Sezioni del sito">
          <h2 className="mb-2 font-serif text-[19px] font-bold leading-6 text-ocra">Sezioni</h2>
          <ul>
            {CATEGORIES.map((c) => (
              <li key={c}><Link href={categoryUrl(c)} className={voce}>{c}</Link></li>
            ))}
          </ul>
        </nav>

        {/* Info legali */}
        <nav aria-label="Informazioni">
          <h2 className="mb-2 font-serif text-[19px] font-bold leading-6 text-ocra">La testata</h2>
          <ul>
            <li><Link href="/chi-siamo" className={voce}>Chi siamo</Link></li>
            <li><Link href="/chi-siamo" className={voce}>Redazione</Link></li>
            <li><Link href="/diventa-autore" className={voce}>Diventa autore</Link></li>
            <li><Link href="/contatti" className={voce}>Contatti</Link></li>
            <li><Link href="/contatti/?motivo=pubblicita" className={voce}>Pubblicità</Link></li>
            <li><Link href="/privacy-policy" className={voce}>Privacy Policy</Link></li>
            <li><Link href="/cookie-policy" className={voce}>Cookie Policy</Link></li>
            <li><Link href="/termini" className={voce}>Termini e condizioni</Link></li>
            {TRACKING_ATTIVO && (
              <li>
                <button type="button" onClick={reopenCookiePreferences} className={`${voce} text-left`}>
                  Gestisci cookie
                </button>
              </li>
            )}
          </ul>
        </nav>

        {/* Contatti diretti al posto della newsletter.
            Il blocco precedente prometteva un invio "ogni mattina alle 7" e
            raccoglieva indirizzi email senza alcun servizio dietro: una
            promessa che il sito non puo' mantenere e una raccolta di dati
            personali priva di finalita'. Torna quando la newsletter esiste. */}
        <div>
          <h2 className="mb-2 font-serif text-[19px] font-bold leading-6 text-ocra">Strumenti</h2>
          <ul>
            <li><Link href="/quale-titolo-edilizio" className={voce}>Quale pratica serve</Link></li>
            <li><Link href="/norme-tecniche" className={voce}>Indice norme tecniche</Link></li>
            <li><Link href="/fiere-edilizia" className={voce}>Calendario fiere</Link></li>
            <li><Link href="/archivio" className={voce}>Archivio articoli</Link></li>
          </ul>
          <h2 className="mb-2 mt-5 font-serif text-[19px] font-bold leading-6 text-ocra">Scrivi alla redazione</h2>
          <p className="text-[16px] leading-6">
            Segnalazioni su norme e adempimenti, correzioni, comunicati stampa e proposte di
            approfondimento tecnico.
          </p>
          <a
            href="mailto:redazione@corrieredile.it"
            className="mt-2 inline-block text-[16px] font-semibold text-white underline decoration-ocra decoration-2 underline-offset-4 hover:text-ocra"
          >
            redazione@corrieredile.it
          </a>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="pagina flex flex-col justify-between gap-1 py-4 text-[14px] leading-5 lg:flex-row lg:gap-6">
          <p>© 2026 Corriere Edile — Editore: Domus Group S.r.l.</p>
          <p>
            Via Aurelio Saffi 29, 20123 Milano · P.IVA 13132010961 · Cap. soc. € 20.000,00 · PEC:{" "}
            domusgroupsrl@legalmail.it
          </p>
        </div>
      </div>
    </footer>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import {
  getConsent,
  saveConsent,
  reopenCookiePreferences,
  REOPEN_CONSENT_EVENT,
  TRACKING_ATTIVO,
} from "@/lib/consent";

/**
 * CookieBanner GDPR — bottom sheet globale.
 * - Prima visita (nessun consenso salvato): appare il banner.
 * - Accetta tutti / Rifiuta / Personalizza con toggle per categoria.
 * - Scelta persistita in localStorage con timestamp + versione policy:
 *   non riappare né alle navigazioni né al cambio route.
 * - Riapertura manuale via evento custom ("Gestisci cookie" in footer/policy).
 * - Chiusura solo tramite azioni esplicite (accessibilità).
 */

interface ToggleProps {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}

function ConsentToggle({ label, description, checked, disabled, onChange }: ToggleProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-filo py-3">
      <div>
        <p className="text-[16px] font-bold leading-6 text-ink">{label}</p>
        <p className="text-[14px] leading-5 text-ink-2">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 ${
          checked ? "bg-navy" : "bg-ink-3"
        } ${disabled ? "cursor-not-allowed opacity-70" : ""}`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

/** Accetta e Rifiuta hanno lo stesso peso e la stessa misura. */
const bottone = "min-h-[42px] whitespace-nowrap text-[15px] font-semibold leading-5 transition-colors";

export default function CookieBanner() {
  // Nessuno strumento soggetto a consenso: niente banner. Vedi TRACKING_ATTIVO.
  if (!TRACKING_ATTIVO) return null;

  const [visible, setVisible] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  // Prima visita: mostra se il consenso non è salvato. Ascolta la riapertura manuale.
  useEffect(() => {
    if (!getConsent()) setVisible(true);
    const reopen = () => {
      const c = getConsent();
      setAnalytics(c?.analytics ?? false);
      setMarketing(c?.marketing ?? false);
      setCustomizing(true);
      setVisible(true);
    };
    window.addEventListener(REOPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(REOPEN_CONSENT_EVENT, reopen);
  }, []);

  if (!visible) return null;

  const close = (prefs: { analytics: boolean; marketing: boolean }) => {
    saveConsent(prefs);
    setVisible(false);
    setCustomizing(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Preferenze cookie"
      className="fixed inset-x-0 bottom-0 z-50 border-t-[3px] border-navy bg-white text-ink shadow-[0_-6px_24px_rgba(15,30,51,.16)]"
    >
      {!customizing ? (
        /* ===== Vista banner: una riga sul computer, testo e tre scelte sul telefono ===== */
        <div className="pagina py-3 lg:flex lg:items-center lg:justify-between lg:gap-8 lg:py-4">
          <div>
            <p className="font-serif text-[17px] font-bold leading-6">Questo sito usa i cookie</p>
            <p className="max-w-[92ch] text-[14px] leading-5 text-ink-2">
              Usiamo cookie tecnici necessari al funzionamento e, con il tuo consenso, cookie
              analitici di Google Analytics per capire come vengono letti i contenuti. Leggi la{" "}
              <Link href="/cookie-policy" className="font-semibold text-navy underline">
                Cookie Policy
              </Link>
              .
            </p>
          </div>
          <div className="mt-2.5 grid shrink-0 grid-cols-[auto_1fr_1fr] gap-2 lg:mt-0">
            <button type="button" onClick={() => setCustomizing(true)} className={`${bottone} px-1 text-navy underline underline-offset-4 lg:px-3`}>
              Personalizza
            </button>
            <button type="button" onClick={() => close({ analytics: false, marketing: false })} className={`${bottone} border border-navy px-4 text-navy hover:bg-navy-50`}>
              Rifiuta
            </button>
            <button type="button" onClick={() => close({ analytics: true, marketing: false })} className={`${bottone} border border-navy bg-navy px-4 text-white hover:bg-navy-900`}>
              Accetta tutti
            </button>
          </div>
        </div>
      ) : (
        /* ===== Pannello preferenze ===== */
        <div className="pagina py-4">
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center justify-between">
              <p className="font-serif text-[19px] font-bold leading-6">Preferenze cookie</p>
              <button
                type="button"
                aria-label="Torna al banner"
                onClick={() => setCustomizing(false)}
                className="-mr-2 flex h-10 w-10 items-center justify-center text-ink hover:bg-navy-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="border-t border-filo">
              <ConsentToggle
                label="Necessari"
                description="Cookie tecnici indispensabili: preferenze consenso, sicurezza, funzionamento del sito. Sempre attivi."
                checked={true}
                disabled
                onChange={() => {}}
              />
              <ConsentToggle
                label="Analitici"
                description="Statistiche di utilizzo aggregate e anonime (es. Google Analytics) per migliorare i contenuti."
                checked={analytics}
                onChange={setAnalytics}
              />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:justify-end">
              <button type="button" onClick={() => close({ analytics: false, marketing: false })} className={`${bottone} border border-navy px-4 text-navy hover:bg-navy-50`}>
                Rifiuta tutti
              </button>
              <button type="button" onClick={() => close({ analytics, marketing: false })} className={`${bottone} border border-navy bg-navy px-4 text-white hover:bg-navy-900`}>
                Salva preferenze
              </button>
            </div>
            <p className="mt-2 text-[13px] leading-5 text-ink-3">
              Puoi modificare la scelta in qualsiasi momento dal link "Gestisci cookie" nel footer o
              dalla{" "}
              <button type="button" onClick={reopenCookiePreferences} className="underline hover:text-navy">
                Cookie Policy
              </button>
              .
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

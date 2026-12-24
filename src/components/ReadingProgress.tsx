"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

/**
 * Barra di progresso lettura (fixed top, oro) basata sullo scroll
 * dell'articolo + bottone flottante "torna su" dopo 600px di scroll.
 * Montata solo nelle pagine articolo.
 */
export default function ReadingProgress() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const article = document.querySelector("article");
        const total = article
          ? article.offsetTop + article.offsetHeight - window.innerHeight
          : document.documentElement.scrollHeight - window.innerHeight;
        const y = window.scrollY;
        setProgress(total > 0 ? Math.min(1, Math.max(0, y / total)) : 0);
        setShowTop(y > 600);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      {/* Barra progresso lettura */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-40 h-[3px]"
      >
        <div
          className="h-full origin-left bg-ocra"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {/* Torna su */}
      {showTop && (
        <button
          type="button"
          aria-label="Torna su"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-4 right-4 z-40 flex h-11 w-11 items-center justify-center bg-navy text-white transition-colors hover:bg-ocra hover:text-navy-900"
        >
          <ArrowUp className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </>
  );
}

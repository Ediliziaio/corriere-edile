/**
 * Simbolo di Corriere Edile in vettoriale.
 * Ridisegna il simbolo di public/logo.png, dove la scacchiera della finta
 * trasparenza era rimasta stampata nell'immagine e si vedeva su ogni pagina.
 * `chiaro` = versione per fondi scuri.
 */
export default function Marchio({ className = "", chiaro = false }: { className?: string; chiaro?: boolean }) {
  const blu = chiaro ? "#FFFFFF" : "#16345C";
  return (
    <svg viewBox="38 40 942 1114" className={className} aria-hidden="true" focusable="false">
      <path
        fill={blu}
        fillRule="evenodd"
        d="M38 520 275 380V232L584 40v502L446 603v405c0 85-58 145-143 145H38ZM275 380v730h15c60 0 103-42 103-102V311Z"
      />
      <path fill={blu} d="M632 132 879 290v120L632 520Z" />
      <path
        fill="#F0A81C"
        fillRule="evenodd"
        d="M980 419v531c0 116-89 204-205 204H411c54-34 80-84 80-149V632Zm-42 65L535 658v347c0 40-10 75-31 106h271c92 0 163-70 163-161Z"
      />
      <path
        fill="#F0A81C"
        d="m594 696 285-124v180l-285 98Zm5 201 280-74v41l-280 63Zm0 69 280-44v39l-280 36Zm0 66 255-12c-16 24-40 37-69 37H599Z"
      />
    </svg>
  );
}

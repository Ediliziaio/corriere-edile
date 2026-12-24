"""Ricava una foto pulita dalle copertine con il titolo scritto dentro.

Le copertine più vecchie sono grafiche: metà foto, metà titolo. Qui si tiene solo la parte
fotografica e la si salva in public/images/ritagli/. Le copertine originali non cambiano:
restano nell'anteprima sui social e nei dati strutturati.
Ogni riquadro è (sinistra, sopra, destra, sotto) in centesimi della copertina.
Uso: python3 scripts/ritaglia-copertine.py
"""
import json, os
from PIL import Image

QUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
RIQUADRI = {
    "appalti-privati-intercettare-commesse": (3, 45.5, 56, 97),
    "bim-obbligatorio-2026-appalti": (56, 0, 100, 100),
    "bonus-edilizi-2026-guida-completa": (56, 0, 100, 100),
    "cantiere-digitale-droni-sensori-monitoraggio": (57.5, 0, 100, 100),
    "cappotto-termico-2026-costi-materiali": (67.4, 0, 100, 100),
    "case-prefabbricate-legno-2026": (56, 0, 100, 100),
    "conto-termico-3-0-guida-incentivi": (60.6, 0, 100, 100),
    "economia-circolare-cantiere-materiali-riciclati": (51.5, 0, 100, 100),
    "edilizia-2026-carenza-manodopera-cantieri": (49, 0, 100, 100),
    "fotovoltaico-edilizia-2026-incentivi": (56, 0, 100, 100),
    "intelligenza-artificiale-cantieri-2026": (51.5, 0, 100, 100),
    "isolamento-acustico-edifici-normativa": (51.5, 0, 100, 100),
    "klimahouse-2026-bolzano-anteprima": (56, 0, 100, 100),
    "made-expo-2027-milano-anteprima": (0, 0, 48.5, 100),
    "marmomac-2026-verona-pietra-naturale": (0, 0, 60, 51),
    "materiali-edili-2027-confronto": (45, 0, 100, 100),
    "mercato-costruzioni-2026-previsioni": (61.5, 0, 100, 100),
    "mercato-immobiliare-2026-compravendite": (67.4, 0, 100, 100),
    "migliori-fornitori-serramenti-2026": (51.5, 0, 100, 100),
    "migliori-imprese-costruzioni-italia-2026": (60.6, 0, 100, 100),
    "migliori-materiali-isolanti-2026": (52, 0, 100, 100),
    "pompe-calore-2026-migliori-modelli": (0, 0, 48.5, 100),
    "posa-in-opera-serramenti-uni-11673": (50, 0, 100, 100),
    "rigenerazione-urbana-2026-progetti": (35, 0, 100, 51),
    "ristrutturazione-casa-2027-preventivi": (0, 0, 66, 51),
    "saie-2026-bologna-anteprima": (67.4, 0, 100, 100),
    "salva-casa-sanatoria-irregolarita-edilizie": (53, 0, 100, 100),
    "sicurezza-cantieri-2026-nuove-regole": (51.5, 0, 100, 100),
    "superbonus-ultimi-cantieri-chiusura": (56, 0, 100, 100),
    "varianti-corso-opera-riserve": (49, 0, 100, 100),
}

os.makedirs(f"{QUI}/public/images/ritagli", exist_ok=True)
elenco = {}
for nome, (x0, y0, x1, y1) in RIQUADRI.items():
    im = Image.open(f"{QUI}/public/images/articoli/{nome}.jpg").convert("RGB")
    w, h = im.size
    r = im.crop((round(w * x0 / 100), round(h * y0 / 100), round(w * x1 / 100), round(h * y1 / 100)))
    r.save(f"{QUI}/public/images/ritagli/{nome}.webp", quality=84, method=6)
    elenco[f"/images/articoli/{nome}.jpg"] = {"src": f"/images/ritagli/{nome}.webp", "w": r.width, "h": r.height}
json.dump(elenco, open(f"{QUI}/src/data/ritagli.json", "w"), indent=2, ensure_ascii=False)
print(len(elenco), "ritagli")

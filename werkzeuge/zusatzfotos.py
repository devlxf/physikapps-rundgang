#!/usr/bin/env python3
"""Weitere Originalfotos der Schränke für die Fotoansicht (Taste F).

Aufruf:  python3 zusatzfotos.py <Fotoordner>
Ergebnis: assets/fotos/<nr>.webp und daten/fotos.json
Braucht ImageMagick. Foto 121056 fehlt absichtlich.
"""
import json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

W = Path(__file__).resolve().parent.parent
MEHR = {
    'A314-1': '121612 121616', 'A314-2': '121647', 'A314-3': '121706 121709', 'A314-6': '121822', 'A314-7': '121840',
    'A316-2': '120202 120217', 'A316-3': '120249', 'A316-4': '120315', 'A316-5': '120347 120350', 'A316-6': '120418 120422', 'A316-7': '120444 120447 120452',
    'A315-1': '120611', 'A315-2': '120635 120632', 'A315-3': '120658 120700', 'A315-4': '120717', 'A315-O1': '121135', 'A315-O3': '121306', 'A315-R': '120833',
    'A313-3': '122116', 'A313-4': '122135 122140', 'A313-5': '122150 122158', 'A313-O1': '122226', 'A313-O2': '122258', 'A313-O4': '122413 122416', 'A313-O5': '122439',
    'A313-N1': '122528 122531', 'A313-N2': '122551 122554', 'A313-N3': '122608 122610 122612', 'A313-N4': '122624',
}
quelle = Path(sys.argv[1]); ziel = W / 'assets/fotos'; ziel.mkdir(exist_ok=True)
def eins(nr):
    f = [p for p in quelle.rglob(f'*{nr}*') if p.suffix.lower() in ('.jpg', '.jpeg')]
    if not f: return f'fehlt: {nr}'
    subprocess.run(['convert', str(f[0]), '-auto-orient', '-resize', '1600x1600>', '-strip', '-quality', '78', str(ziel / f'{nr}.webp')], check=True)
liste = {k: v.split() for k, v in MEHR.items()}
with ThreadPoolExecutor(6) as p:
    for m in p.map(eins, [n for v in liste.values() for n in v]):
        if m: print(m)
(W / 'daten/fotos.json').write_text(json.dumps(liste, indent=1))
print(len(list(ziel.glob('*.webp'))), 'Fotos')

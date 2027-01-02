# Bilder der Gerichte
**Aktuell: `python3 bau4.py v|f <kurzname>` → `neu4/`, dann `einbau4.py`, alles zusammen `publ4.sh`.** `bau4.py` überschreibt Licht, Zutaten und Kamera der älteren Dateien und zeigt nur Zutaten, die im Rezept stehen.

3D-Baukasten (Blender als Python-Paket `bpy`, Cycles). Ein Gericht = eine Zeile in `gerichte.txt`: `Titel = Bauart Zutaten`.
- Vorschau: `python3 bau3.py v "Titel"` → `neu/v_<name>.png`; fertig: `python3 bau3.py f "Titel"` → `neu/f_<name>.png` (etwa 1 Min).
- `python3 einbau3.py` bearbeitet nach und legt `bilder/<name>.webp` und `bilder/k/<name>.webp` ab (Pfade oben in `fertig.py`), danach `build.py` im Repo.
- Bauarten: A Teller mit Beilagen, N Pasta, S Suppe, E Eintopf, K Curry mit Reis, R Risotto, M Salat/Pfanne gemischt, B Bowl, G Gratin, O Blech, W Wähe, Z Pizza, T Tacos, L Rollen, D Quesadillas, H Burger, X Brote, Y Teigtaschen, P Pancakes, F Brett, I Gusspfanne, U Soufflé. Zutaten: `I`, `BIG` und `legauf` in `bau.py`/`bau2.py`.
- Stil (Wunsch Andres): kleine Portionen mit Tellerrand, ruhige Keramik passend zum Gericht, nicht exotisch, wechselnde Blickwinkel, Sauce nicht immer mittig. Wahl in `geschirr()` in `bau3.py`.
- Licht: `apartment.exr` aus dem npm-Paket @pmndrs/assets (Poly Haven, CC0).

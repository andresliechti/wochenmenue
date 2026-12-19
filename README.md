# Wochenmenü

Familien-App für Wochenmenü, Einkaufsliste und Vorrat. Läuft als Web-App auf iPhone und Android:
**https://andresliechti.github.io/wochenmenue/**

- Die Daten liegen im privaten Repo `wochenmenue-daten` (`woche.json` schreibt Claude, `haushalt.json` die App).
- Pro Handy einmal einen Fine-grained Token mit Zugriff nur auf `wochenmenue-daten` (Contents: Read and write) in der App unter dem Zahnrad eintragen.
- Ohne Token läuft die App als Demo nur auf dem Gerät.

Quellcode in `src/`. Neu bauen: `python3 build.py` (schreibt `index.html`, `sw.js`, `manifest.webmanifest` hierher).

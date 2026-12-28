# OPAL-Abgabepaket – Status, Assets und offene Punkte

*Stand: 27. Dezember 2026 · Es wurden **keine** Dateien in OPAL hochgeladen und **keine** Abgabe finalisiert.*

## 1. OPAL-Zugang & Zielbereich (aktuell blockiert)

- **OPAL-Prüfung:** `https://bildungsportal.sachsen.de/opal/home` wurde im Browser geprüft, es besteht dort **keine aktive Anmeldung** (TU-Dresden-Shibboleth/ZIH-Login erforderlich).
- **Fehlende Zielangaben:** Weder im Repository noch in den bisherigen Projekt-Threads sind der genaue OPAL-Kursname, der Link zum Holperfrei-Projektbereich (Ordner/Gruppe/Aufgabe) oder die konkreten OPAL-Abgabeanforderungen (Pflichtdateien, Dateiformate, Frist, Größenlimit) hinterlegt.
- **Lokal vorbereitet:** Der verifizierte Projektlink und fertige Copy-Paste-Texte (DE/EN) liegen in [`projektlink-und-beschreibung.md`](projektlink-und-beschreibung.md).

---

## 2. Website-Verifikation (`https://shadowpaint-sp.github.io/Holperfrei/`)

Alle 7 Seiten und alle 32 internen Links/Assets antworten mit **HTTP 200**:

| Seite | URL | Status |
|---|---|---|
| Startseite | https://shadowpaint-sp.github.io/Holperfrei/ | 200 OK |
| How it works | https://shadowpaint-sp.github.io/Holperfrei/how-it-works/ | 200 OK |
| For cities | https://shadowpaint-sp.github.io/Holperfrei/for-cities/ | 200 OK |
| Pricing | https://shadowpaint-sp.github.io/Holperfrei/pricing/ | 200 OK |
| About us | https://shadowpaint-sp.github.io/Holperfrei/about/ | 200 OK |
| Pitch Deck (13 Folien) | https://shadowpaint-sp.github.io/Holperfrei/pitch/ | 200 OK |
| Image credits | https://shadowpaint-sp.github.io/Holperfrei/credits/ | 200 OK |
| GitHub Repo (öffentlich) | https://github.com/ShadowPaint-SP/Holperfrei | 200 OK |

### Auffälligkeiten auf der Live-Website
1. **Pitch-Deck Folie 6 (`/pitch/#6`, „What the city gets“):** Auf der Live-Seite überlagert die Karten-SVG die gesamte Folie, weil `.hero-map` in `site/src/styles/site.css` kein `position: relative; overflow: hidden;` mehr definiert. Im lokal exportierten PDF [`assets/Holperfrei_Pitch_Deck.pdf`](assets/Holperfrei_Pitch_Deck.pdf) ist das Layout bereinigt; auf der Live-Site sollte es separat in `site/src/styles/pitch.css` behoben werden.
2. **Kein echter Kontakt auf `/about#contact`:** Dort steht aktuell nur *„Talk to us after the pitch, or find us at the Faculty of Computer Science, TU Dresden.“* – keine E-Mail-Adresse und kein Anfrageformular.
3. **Sichtbarkeit von Pitch & Video:** `/pitch/` ist nicht im Header/Footer verlinkt (nur per Direktlink erreichbar). Das aktualisierte Smoke-Video (`assets/holperfrei-smoke-video.mp4`, 6,2 MB, 51 s) ist auf diesem Branch in die Startseite (`#video`) eingebettet und wird per Build-Skript (`site/scripts/sync-video.mjs`) synchronisiert; live geht es nach Merge auf `main`.

---

## 3. Uploadfertige lokale Assets

### Neu exportierte PDFs in `opal/assets/` (vorher nur als HTML/Markdown/Web vorhanden)

Die Canvas-HTML-Dateien in `canvases/` nutzen relative Pfade zu Logos (`../brand/SVG/...`) und Schriften (`../site/public/fonts/...`) und funktionieren als Einzelupload in OPAL nicht. Alle 7 Canvases (inkl. aktualisiertem BMC v3), das 13-seitige Web-Pitch-Deck sowie das Finanzmodell und die Gemeindegrößen-Analyse liegen jetzt als eigenständige, druckfertige PDFs vor:

| Datei | Inhalt | Format / Seiten | Größe |
|---|---|---|---|
| [`assets/BMC_28122026_v3.pdf`](assets/BMC_28122026_v3.pdf) | Business Model Canvas **v3** (aktualisiert auf €75/km-Abo inkl. Kameras, Stand 28.12.2026) | A3 Querformat · 1 Seite | ~82 KB |
| [`assets/Holperfrei_Cost_Revenue_Model.pdf`](assets/Holperfrei_Cost_Revenue_Model.pdf) | Cost & Revenue Model (5-Jahres-Plan, Setup A/B, Wettbewerb, Marktgröße) | A4 Hochformat · 7 Seiten | ~308 KB |
| [`assets/Holperfrei_Road_Networks_Analysis.pdf`](assets/Holperfrei_Road_Networks_Analysis.pdf) | Gemeindegrößen- & Straßenlängen-Analyse (6.194 Gemeinden, OSM + BKG) | A4 Hochformat · 2 Seiten | ~128 KB |
| [`assets/Holperfrei_Pitch_Deck.pdf`](assets/Holperfrei_Pitch_Deck.pdf) | Interaktives Pitch-Deck (aktueller Live-Stand) | 16:9 · 13 Seiten | ~6,0 MB |
| [`assets/Holperfrei_3BMC.pdf`](assets/Holperfrei_3BMC.pdf) | Triple-Layered Business Model Canvas (Economic, Environmental, Social) | A3 Querformat · 3 Seiten | ~123 KB |
| [`assets/Holperfrei_VPC.pdf`](assets/Holperfrei_VPC.pdf) | Value Proposition Canvas (Hauptkunde Kommunen) | A3 Querformat · 1 Seite | ~49 KB |
| [`assets/Holperfrei_JTBD.pdf`](assets/Holperfrei_JTBD.pdf) | Jobs to Be Done Canvas | A3 Querformat · 1 Seite | ~69 KB |
| [`assets/Holperfrei_CJ.pdf`](assets/Holperfrei_CJ.pdf) | Customer Journey Canvas | A3 Querformat · 1 Seite | ~104 KB |
| [`assets/Holperfrei_NABC_Card.pdf`](assets/Holperfrei_NABC_Card.pdf) | Business Case NABC Card | A4 Querformat · 1 Seite | ~86 KB |
| [`assets/Holperfrei_NABC_Pitch_Canvas.pdf`](assets/Holperfrei_NABC_Pitch_Canvas.pdf) | dresden\|exists NABC Pitch Canvas | A4 Hochformat · 1 Seite | ~52 KB |

### Bereits uploadfertig im Repository (nicht dupliziert)

| Asset | Pfad im Repo | Format / Größe | Hinweis |
|---|---|---|---|
| Smoke Video (aktualisiert) | [`../assets/holperfrei-smoke-video.mp4`](../assets/holperfrei-smoke-video.mp4) | MP4 (848×478, 30 fps, H.264/AAC, 51 s) · 6,2 MB | Inkl. Gemeindebeispiele (Village 2.000 / Town 10.000 / City Dresden); auf der Startseite eingebettet |
| VPCs pro Zielgruppe (5 Grafiken) | [`../canvases/`](../canvases/) (`VPC-*.png`) | 5× PNG · je ~284–321 KB | City Road Dept., Small Towns, Garbage Truck Co., Data Buyers, Citizens |
| Brand Guide | [`../brand/Brand-guide.pdf`](../brand/Brand-guide.pdf) | PDF · 31 KB | Markenrichtlinien |
| Brand-Anwendungen | [`../brand/Applications.pdf`](../brand/Applications.pdf) | PDF · 53 KB | Beispielanwendungen |
| Logos & App-Icon | [`../brand/PNG/`](../brand/PNG/), [`../brand/SVG/`](../brand/SVG/), [`../brand/App/app-icon-1024.png`](../brand/App/app-icon-1024.png) | PNG / SVG | Wordmark, Stacked, Icon |
| Komplettes Brand Kit | [`../docs/branding/holperfrei-brand-kit.zip`](../docs/branding/holperfrei-brand-kit.zip) | ZIP | Gebündeltes Markenpaket |
| Kommunen-Straßenlängen-Daten | [`../docs/road-networks/municipalities.csv`](../docs/road-networks/municipalities.csv) | CSV (6.194 Gemeinden) | Datengrundlage Preisrechner |

---

## 4. Was noch fehlt (vor finalem OPAL-Upload prüfen)

### A. OPAL-spezifisch (blockiert finalen Check & Eintragung)
- **OPAL-Login & direkter Link zum Projektbereich:** Kursname, exakte OPAL-URL des Holperfrei-Bereichs und gewünschte Stelle (Link-Baustein, Wiki, Ordner oder Aufgabenabgabe).
- **Verbindliche OPAL-Abgabeanforderungen:** Genaue Pflichtdateien, erlaubte Dateiformate, ggf. Namenskonventionen, maximale Dateigröße (relevant für das 18,2-MB-Video) und Abgabefrist.

### B. Inhaltliche Assets (noch in Arbeit bzw. ausstehend)
- **Zahlen- & Skalierungspräsentation (TTM, 1–3 Jahre km/Abos, 10-Jahres-Internationalisierung, schwedischer Wettbewerber):** Wird parallel im separaten Thread erarbeitet; danach sollte auch das Pitch-Deck (und `Holperfrei_Pitch_Deck.pdf`) aktualisiert werden.
- **Kunden- & Experteninterview-Dokumentation:** Bisher nur Hypothesen-Canvases (z. B. `CJ.html`: *„Hypothesis based on project documents, not a completed interview“*). Leitfaden für das Asphaltfirmen-CEO-Interview entsteht im parallelen Thread; echte Interview-Ergebnisse/Protokolle fehlen noch.
- **Skript zum neuen Smoke-Video:** Das Video selbst liegt aktualisiert unter [`../assets/holperfrei-smoke-video.mp4`](../assets/holperfrei-smoke-video.mp4) (inkl. Dorf-/Kleinstadt-/Dresden-Beispiele) vor; [`../smoke video/script.txt`](../smoke%20video/script.txt) entspricht noch dem älteren Entwurf (inkl. Transkriptionsfehler wie *„Hall per Fry“*).
- **Echte KI-Demo / Prototyp-Nachweis:** In `pothole_detection/` liegen Trainings-/Streamlit-Code und `yolov8n.pt`, aber noch kein exportierter Demo-Clip mit echten Erkennungen/Metriken auf realen Straßenbildern.

### C. Projekt-Metadaten & Website-Feinschliff
- **Teamliste & Kontaktadresse:** Namen/Rollen der Teammitglieder und eine echte Kontakt-E-Mail für OPAL-Profil und Website (`/about#contact`).
- **Live-Bugfix auf Pitch-Folie 6 (`/pitch/#6`):** `.report-map { position: relative; overflow: hidden; }` in `site/src/styles/pitch.css` ergänzen, damit die Live-Folie genauso sauber aussieht wie das exportierte PDF.

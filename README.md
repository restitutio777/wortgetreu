# wortgetreu.com — Redesign

Editoriales, kontemplatives Redesign der Werk-Website von Katharina Offenborn.
Die Inhalte liegen in Sanity (Projekt `qm02am13`, Studio: https://wortgetreu-studio.sanity.studio), die Seite wird
daraus statisch gebaut.

**Vorschau:** https://wortgetreu.vercel.app. Unter www.wortgetreu.com läuft noch die alte TYPO3-Website mit denselben
Texten. Deshalb trägt die Vorschau `noindex`, bis die Domain umzieht (siehe „Domain umziehen“).

## Stand

- **49 Texte** migriert (41 Gedichte, 3 Essays, 3 Artikel, 2 Geschichten), dazu die Über-Seite
- **6 thematische Cluster** zugewiesen: Schwelle & Wandlung, Licht & Stille, Natur & Erde, Liebe & Verbundenheit, Geist & Freiheit, Alltag & Bewusstsein
- **Vier Top-Level-Seiten**: Schwelle (Home), Werk, Buch, Über
- **Beidseitiger Filter** im Werk: Form + Thema, client-seitig ohne Page-Reload
- **Responsive**: Mobile-First, Desktop bis 1280px+
- **WCAG AA**: Kontraste ≥ 7:1 für Body, semantisches HTML, Reduced-Motion-respektiert

## Stack

- [Astro 7](https://astro.build) — statisches Site-Generation mit Content Collections
- EB Garamond + Inter Tight, lokal ausgeliefert (`@fontsource-variable`, SIL OFL)
- TypeScript für Schema-Validierung
- Kein Tailwind, kein React, kein Build-JS außer dem Filter-Script
- Vanilla CSS mit OKLCH-Farben und Custom Properties

## Entwicklung

```bash
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # → dist/
pnpm preview  # Build lokal anschauen
```

## Inhalte neu migrieren

Falls auf wortgetreu.com etwas geändert wurde:

```bash
node scripts/migrate.mjs
```

Das Skript lädt jeden in `scripts/migrate.mjs` aufgelisteten Pfad,
extrahiert den Bodytext und schreibt Markdown nach `src/content/texte/`.
Thematische Klassifikation steckt im Skript-Inventar (manuell zugewiesen).

## Struktur

```
src/
├── content/
│   ├── texte/              # 49 Markdown-Dateien — eine pro Text
│   └── ...
├── content.config.ts       # Schema + Themen-/Form-Definitionen
├── layouts/Base.astro      # HTML-Shell, Fonts, Header/Footer
├── components/
│   ├── SiteHeader.astro
│   ├── SiteFooter.astro
│   ├── TextHeader.astro    # Eyebrow + Titel + Datum/Erschienen
│   └── TextBody.astro      # Form-spezifisches Body-Rendering
├── pages/
│   ├── index.astro         # Schwelle (Startseite)
│   ├── werk/
│   │   ├── index.astro     # Werk-Übersicht mit Filtern
│   │   └── [...slug].astro # Einzeltext
│   ├── ueber.astro
│   ├── buch.astro
│   ├── impressum.astro
│   └── datenschutz.astro
├── styles/
│   ├── tokens.css          # OKLCH-Farben, Typo-Scale, Spacing
│   └── base.css            # Reset + Globals
└── lib/
    ├── sanity.ts           # Texte aus Sanity laden und aufbereiten
    ├── seo.ts              # Beschreibung, Vorschaubild, strukturierte Daten
    └── content.ts          # Sort-/Filter-Helfer
```

## Design-System

Siehe [`DESIGN.md`](./DESIGN.md). Kurzfassung:

- **Hintergrund**: warmes Papier `oklch(97.5% 0.006 75)`
- **Fließtext**: dunkles Sepia `oklch(24% 0.015 60)` — kein Schwarz
- **Akzent**: gedämpfte Sienna `oklch(48% 0.085 45)` — nur für Italic-Auszeichnung und Hover
- **Schrift**: EB Garamond (Renaissance-Antiqua) für 95 % des Inhalts, Inter Tight für Mikro-Meta
- **Spalte**: max ~38rem für Prosa, ~32rem für Lyrik
- **Lyrik zentriert**, Prosa linksbündig, mit Optical Sizing

## Strategie

Siehe [`PRODUCT.md`](./PRODUCT.md). Drei Kernprinzipien:

1. **Das Wort bekommt Raum.** Großzügige Margins, keine Cards, keine Sidebars.
2. **Form folgt Form.** Gedicht wird wie Gedicht gesetzt, Artikel wie Artikel.
3. **Erkennbar literarisch, nicht erkennbar spirituell.** Die Spiritualität liegt in den Texten, nicht im Design.

## Suchmaschinen und KI-Agenten

`src/lib/seo.ts` baut Beschreibung, Vorschaubild und strukturierte Daten (Person, Texte, Buch), `src/layouts/Base.astro`
setzt sie ein. `sitemap.xml`, `robots.txt` und `llms.txt` entstehen beim Build aus Sanity (`src/pages/*.ts`). Neue Texte
sind damit automatisch dabei.

## Domain umziehen

1. Impressum und Datenschutz ausfüllen (`src/pages/impressum.astro`, `src/pages/datenschutz.astro`), dort `noindex` entfernen.
2. Kontaktadresse prüfen: Die alte Website nennt `info@wortgetreu.com`, die neue `kontakt@wortgetreu.com`.
3. Prüfen, ob „Publish“ in Sanity einen neuen Build auslöst (Webhook in Sanity → Deploy Hook in Vercel).
4. `www.wortgetreu.com` im Vercel-Projekt eintragen und DNS umstellen, dabei die MX-Einträge für die Mails behalten.

`noindex` gilt nur für `*.vercel.app` und entfällt auf der eigenen Domain von selbst. Die alten Adressen
(`/gedichte/…`, `/ueber-mich` …) leiten auf die neuen weiter (`vercel.json`).

## Beobachtungen aus der Migration

- Die Original-HTML-Struktur (TYPO3) speichert jede Gedichtzeile als eigenes `<p>` — ohne Strophen-Markierung. Nur in einigen Gedichten (z.B. *Transformation*) sind `*`-Asterismen als Strophenbruch verwendet. Diese werden vom Migrations-Skript erkannt und in echte Leerzeilen umgewandelt.
- Die meisten Gedichte erscheinen so als ein einziger Block ohne Strophen. Im Sanity-Studio später kann die Autorin Strophen explizit setzen.
- Daten in der Form „24. Oktober 2024" oder „April 2024" oder „1999" werden automatisch geparst und als ISO-`sortKey` gespeichert.
- Drei Artikel (*Kathedrale*, *Krankenhaus*, *Schule*) erschienen 2008 in der anthroposophischen Wochenschrift *Das Goetheanum*; die Reihe heißt *Schwellenphänomene* und ist auf der Startseite als „Lesepfad" verlinkt.

## Was noch fehlt vor Live-Gang

- [ ] Rechtssicherer Impressum + Datenschutz-Text
- [ ] Kontaktadresse bestätigen (`info@` oder `kontakt@`)
- [ ] Strophen-Brüche in den Gedichten manuell (durch die Autorin) setzen
- [ ] Bildbeschreibungen im Studio: viele sind noch Dateinamen („Kraehe“, „Bach1“)
- [ ] „Werk seit 1999“ und „aus 25 Jahren“: Der älteste Text ist von 1982 (*Sehnsucht*)

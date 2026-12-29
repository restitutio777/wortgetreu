import type { Werktext } from './sanity';
import { KURSIVE_ZEILE, formInfo, themaInfo, urlFor } from './sanity';

export const SITE = 'https://www.wortgetreu.com';
export const AUTORIN = 'Katharina Offenborn';
export const BESCHREIBUNG =
  'Lyrik, Essays, Artikel und Geschichten von Katharina Offenborn. Das Werk seit 1999.';

const PERSON = { '@id': `${SITE}/#person` };
const WEBSITE = { '@id': `${SITE}/#website` };

export const textUrl = (t: Werktext) => `${SITE}/werk/${t.slug}`;

/** Ganzer Text als eine Zeile, Verse durch „ / “ getrennt. */
function alsZeile(t: Werktext): string {
  const roh = t.gedichtBody
    ? t.gedichtBody
        .split('\n')
        .map((z) => z.trim().replace(KURSIVE_ZEILE, '$1'))
        .filter(Boolean)
        .join(' / ')
    : (t.prosaBody ?? [])
        .filter((b) => b._type === 'block' && (b.style ?? 'normal') === 'normal')
        .map((b) => b.children.map((c: { text?: string }) => c.text ?? '').join(''))
        .join(' ');
  return roh.replace(/\s+/g, ' ').trim();
}

function kuerzen(s: string, max: number): string {
  if (s.length <= max) return s;
  return s.slice(0, s.lastIndexOf(' ', max)).replace(/[\s/,;:.–-]+$/, '') + ' …';
}

/** Beschreibung für Suchergebnisse: Form, Jahr und der Anfang des Textes. */
export function beschreibung(t: Werktext): string {
  const jahr = t.jahr ? `, ${t.jahr}` : '';
  const wo = t.veroeffentlichtIn ? `, erschienen in „${t.veroeffentlichtIn}“` : '';
  const kopf = `${formInfo[t.form].label} von ${AUTORIN}${wo}${jahr}: `;
  return kopf + kuerzen(alsZeile(t), 155 - kopf.length);
}

export function vorschaubild(t: Werktext): string | undefined {
  return t.bild?.asset ? urlFor(t.bild).width(1200).height(630).fit('crop').format('jpg').url() : undefined;
}

/** „2002-00-00“ → „2002“, „2008-03-14“ bleibt. */
function isoDatum(t: Werktext): string | undefined {
  return t.sortKey?.replace(/(-00)+$/, '') || (t.jahr ? String(t.jahr) : undefined);
}

export const websiteNode = {
  '@type': 'WebSite',
  ...WEBSITE,
  url: `${SITE}/`,
  name: 'wortgetreu',
  description: BESCHREIBUNG,
  inLanguage: 'de',
  author: PERSON,
  publisher: PERSON,
};

export function personNode(leistungen: string[] = []) {
  return {
    '@type': 'Person',
    ...PERSON,
    name: AUTORIN,
    url: `${SITE}/ueber`,
    jobTitle: ['Schriftstellerin', 'Lektorin', 'Übersetzerin'],
    birthDate: '1959',
    birthPlace: { '@type': 'City', name: 'Wien' },
    sameAs: ['https://tredition.de/autoren/katharina-offenborn-31976/'],
    ...(leistungen.length && {
      makesOffer: leistungen.map((name) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name },
      })),
    }),
  };
}

export function textNodes(t: Werktext) {
  const url = textUrl(t);
  const typ = { gedicht: 'CreativeWork', essay: 'Article', artikel: 'Article', geschichte: 'ShortStory' }[t.form];
  const bild = vorschaubild(t);
  return [
    {
      '@type': typ,
      '@id': `${url}#text`,
      url,
      mainEntityOfPage: url,
      name: t.title,
      ...(typ === 'Article' && { headline: t.title }),
      genre: formInfo[t.form].label,
      author: PERSON,
      inLanguage: 'de',
      [t.veroeffentlichtIn ? 'datePublished' : 'dateCreated']: isoDatum(t),
      keywords: (t.themen ?? []).map((th) => themaInfo[th]?.label ?? th),
      ...(bild && { image: bild }),
      isPartOf: [WEBSITE, ...(t.veroeffentlichtIn ? [{ '@type': 'Periodical', name: t.veroeffentlichtIn }] : [])],
      isAccessibleForFree: true,
    },
    brotkrumen([
      ['Werk', '/werk'],
      [t.title, `/werk/${t.slug}`],
    ]),
  ];
}

export function brotkrumen(pfad: [string, string][]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [['Start', '/'] as [string, string], ...pfad].map(([name, href], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: SITE + href,
    })),
  };
}

import { formInfo, getAlleTexte, getBuch, getSettings, getUeber, themaInfo } from '../lib/sanity';
import { AUTORIN, BESCHREIBUNG, SITE, textUrl } from '../lib/seo';

export async function GET() {
  const [texte, buch, ueber, settings] = await Promise.all([getAlleTexte(), getBuch(), getUeber(), getSettings()]);
  const formen = Object.keys(formInfo).map((form) => ({
    label: formInfo[form].pluralLabel,
    texte: texte.filter((t) => t.form === form),
  }));

  const zeilen = [
    '# wortgetreu',
    '',
    `> ${BESCHREIBUNG}`,
    '',
    `Autorin: ${AUTORIN}${ueber.byline ? ` (${ueber.byline})` : ''}. Sprache: Deutsch. Alle Texte stehen vollständig auf ihrer Seite.`,
    '',
    '## Seiten',
    '',
    `- [Werk](${SITE}/werk): alle ${texte.length} Texte, nach Form und Thema gefiltert`,
    `- [${buch.title ?? 'Leuchtspuren'}](${SITE}/buch): das Buch, ${[buch.untertitel, buch.verlag, buch.jahr].filter(Boolean).join(', ')}`,
    `- [Über ${AUTORIN}](${SITE}/ueber): Biografie und Kontakt`,
    '',
    ...(settings.leistungen?.length ? ['## Auch im Auftrag', '', settings.leistungen.join(', '), ''] : []),
    ...formen
      .filter((f) => f.texte.length)
      .flatMap((f) => [
        `## ${f.label}`,
        '',
        ...f.texte.map((t) => {
          const wo = t.veroeffentlichtIn ? `erschienen in ${t.veroeffentlichtIn}, ${t.veroeffentlichtAm}` : t.datum;
          const themen = (t.themen ?? []).map((th) => themaInfo[th]?.label ?? th).join(', ');
          return `- [${t.title}](${textUrl(t)}): ${[wo, themen].filter(Boolean).join('; ')}`;
        }),
        '',
      ]),
  ];
  return new Response(zeilen.join('\n'));
}

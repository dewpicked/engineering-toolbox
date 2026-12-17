import { brand, heading, illustration, palette, rule, standardSlide, technicalTable, text, trainingPresentation, twoColumns } from '../presentation.js';
import { caseText, intersectionRows } from './format.js';
import { trolley } from './case.js';
import { getSarahStory } from './story.js';

const categories = ['Understand needs', 'Generate concepts', 'Define functions', 'Reduce uncertainty', 'Evaluate and refine'];

export function sarahPdfFilename(language) {
  return `PD-Toolbox-Set-Based-Sarah-${language === 'sv' ? 'SV' : 'EN'}.pdf`;
}

export function buildSarahPresentation(locale, art) {
  const { language, text: { sarahStory: book }, principles } = locale;
  const story = getSarahStory(language);
  const copy = story.presentation;
  const format = caseText(language);
  const foundation = principles.articles.find(article => article.id === 'set-based-design');
  const comparison = foundation.sections.find(section => section.id === 'comparison').figures;
  const slides = [];

  const paragraph = (value, size = 23, bottom = 15) => text(format(value), size, { margin: [0, 0, 0, bottom] });
  const callout = (label, value, colors) => [
    text(label, 18, { color: colors.accent, bold: true, margin: [0, 0, 0, 6] }),
    paragraph(value, 23),
  ];
  const image = (svg, fit) => illustration(svg, fit, { alignment: 'center' });
  const columns = (contents, gap = 48) => ({ columns: contents.map(stack => ({ stack })), columnGap: gap });
  const table = (key, colors, options = {}, rows = story.tables[key]) => technicalTable({
    columns: story.headers[key],
    rows: rows.map(row => row.map(format)),
  }, colors, key === 'requirements' ? 'requirements-development' : undefined, options);
  const add = (title, chapterIndex, contents, label) => {
    const chapter = story.chapters[chapterIndex];
    const colors = palette[categories[chapter.phase]];
    const slide = {
      title, colors, method: title,
      chapter: `${story.ui[6]} ${chapterIndex + 1} / ${story.chapters.length}`,
      phaseName: story.navigation.phases[chapter.phase],
    };
    slides.push({ colors, stack: standardSlide(slide, contents(colors, chapter), label) });
  };
  const flow = story.figure;
  const coverColors = palette['Define functions'];
  slides.push({ colors: coverColors, stack: [
    text(brand.toUpperCase(), 16, { bold: true, color: coverColors.accent, characterSpacing: 1.8, margin: [0, 0, 0, 30] }),
    heading(book.title, undefined, 51), rule('#c9cfca', 22),
    twoColumns([
      heading(book.caseTitle, '#233238', 30),
      paragraph(story.intro.bio),
      text('“' + story.intro.brief + '”', 24, { color: '#245563', bold: true, margin: [0, 0, 0, 17] }),
      paragraph(book.subtitle),
      paragraph(story.intro.note, 18),
    ], [
      image(art.sarah('welcome'), [165, 185]),
      columns([false, true].map((folded, i) => [
        image(art.trolley('A', folded), [140, 123]),
        text(flow.trolley[i], 17, { alignment: 'center' }),
      ]), 15),
    ], { left: '*', right: 398, gap: 48 }),
  ] });

  add(copy.titles[0], 0, (colors, chapter) => [
    paragraph(chapter.answers[0], 22),
    columns(comparison.map(figure => [
      heading(figure.kind === 'point' ? 'Point-Based Design' : 'Set-Based Design', colors.accent, 25),
      image(art.principle(figure), [510, 155]),
      paragraph(figure.caption, 20),
    ])),
    ...callout(copy.discussion, chapter.answers[1], colors),
  ]);

  add(copy.titles[1], 1, colors => [
    paragraph(copy.gates, 21),
    table('requirements', colors, { widths: [78, 340, '*'] }),
  ]);

  add(copy.titles[2], 2, colors => {
    const family = (id, index) => [
      heading(`${id} · ${story.families[index][0]}`, colors.accent, 23),
      columns([false, true].map((folded, i) => [
        image(art.trolley(id, folded), [125, 97]),
        text(flow.trolley[i], 16, { alignment: 'center', margin: [0, 3, 0, 10] }),
      ]), 10),
      paragraph(story.families[index][1], 19, 16),
    ];
    return [
      columns([family('A', 0), family('B', 1)]),
      columns([family('C', 2), family('D', 3)]),
    ];
  }, story.principles[0]);

  add(copy.titles[3], 2, (colors, chapter) => [
    twoColumns([
      heading(flow.initial[0], colors.accent, 25),
      image(art.bounds(flow.axes), [620, 250]),
      paragraph(flow.initial[1], 20),
    ], [
      paragraph(chapter.answers[0], 22),
      ...callout(copy.result, chapter.answers[3], colors),
      ...callout(copy.next, chapter.answers[4], colors),
    ], { left: 620, right: '*', gap: 45 }),
  ], story.ui[5]);

  add(copy.titles[4], 3, colors => [
    paragraph(copy.tradeoff, 21, 11),
    columns(['force', 'stability'].map((kind, i) => [
      heading(flow[kind][0], colors.accent, 25),
      image(art.tradeoff(kind, flow.axes[i], flow[kind][1]), [510, 216]),
      paragraph(flow[kind][2], 18, 8),
    ]), 42),
    paragraph(copy.tradeoffResult, 19, 0),
  ], copy.model);

  add(copy.titles[5], 4, (colors, chapter) => [
    paragraph(chapter.answers[0], 22),
    table('exchange', colors, { widths: [240, 470, '*'] }),
    { stack: callout(copy.next, chapter.answers[4], colors), margin: [0, 20, 0, 0] },
  ]);

  add(copy.titles[6], 5, colors => [
    columns(['user', 'pack', 'shop'].map((kind, i) => [
      heading(copy.regionTitles[i], colors.accent, 23),
      image(art.region(kind, flow.axes), [350, 248]),
    ]), 27),
    paragraph(copy.regionNote, 20),
    ...callout(copy.discussion, story.chapters[5].answers[1], colors),
  ], story.ui[5]);

  add(copy.titles[7], 5, (colors, chapter) => [
    twoColumns([
      heading(flow.intersection[4], colors.accent, 25),
      image(art.region('overlap', flow.axes), [550, 313]),
      paragraph(flow.intersection[5], 19),
    ], [
      table('intersection', colors, { widths: [118, '*'], fontSize: 17 }, intersectionRows(language)),
      { stack: callout(copy.pair,
        format('{exampleD}/{exampleT} mm → {blockedWidth} mm. R02 ≤ {width} mm.'), colors), margin: [0, 15, 0, 0] },
      paragraph(chapter.answers[3], 21),
    ], { left: 550, right: '*', gap: 44 }),
  ], story.ui[5]);

  add(copy.titles[8], 6, colors => [
    twoColumns([
      technicalTable({ columns: copy.testHeader, rows: trolley.trials.A.map(trial =>
        [`${trial.d} / ${trial.t}`, String(trial.force), String(trolley.requirements.force)]) }, colors,
        undefined, { widths: [220, '*', '*'] }),
      { stack: callout(copy.result, copy.experimentA[0], colors), margin: [0, 15, 0, 0] },
    ], [
      ...callout(story.tables.trials[1][0], '{aChecks}', colors),
      ...callout(story.tables.trials[2][0], copy.experimentA[1], colors),
      image(art.sarah('test'), [112, 126]),
    ], { left: 555, right: '*', gap: 45 }),
  ], copy.simulated);

  add(copy.titles[9], 6, (colors, chapter) => [
    table('trials', colors, { widths: [250, 390, '*'] }, story.tables.trials.slice(3)),
    { stack: callout(copy.next, chapter.answers[4], colors), margin: [0, 15, 0, 0] },
  ], copy.simulated);

  add(copy.titles[10], 7, colors => {
    const statuses = { screened: story.ui[17], unknown: story.ui[16], paused: story.ui[18], excluded: story.ui[14] };
    return [twoColumns([
      heading(flow.narrowed[0], colors.accent, 25),
      image(art.region('screened', flow.axes), [500, 300]),
      paragraph(copy.narrowing, 19),
    ], story.outcomes.flatMap(([id, state, detail]) => callout(`${id} · ${statuses[state]}`, detail, colors)),
    { left: 500, right: '*', gap: 44 })];
  }, story.ui[5]);

  add(copy.titles[11], 8, (colors, chapter) => [
    twoColumns([
      table('commitment', colors, { widths: [214, '*', '*'] }),
      { stack: callout(copy.discussion, chapter.answers[1], colors), margin: [0, 17, 0, 0] },
    ], [
      ...callout(story.ui[15] + ' A', chapter.answers[3], colors),
      image(art.sarah('decide'), [130, 146]),
    ], { left: 570, right: '*', gap: 45 }),
  ], story.principles[2]);

  add(copy.titles[12], 9, (colors, chapter) => [
    paragraph(chapter.scene, 23),
    table('archive', colors, { widths: [490, '*'] }),
    { stack: callout(copy.discussion, copy.reuse, colors), margin: [0, 18, 0, 0] },
  ]);

  add(copy.titles[13], 9, colors => [
    twoColumns([
      paragraph(story.referenceIntro, 21),
      ...foundation.references.map(({ title, authors, publication, url }) => ({
        ...paragraph(`${authors} ${title}. ${publication}`, 20), link: url,
      })),
    ], [
      heading(copy.discussion, colors.accent, 24),
      ...copy.questions.map(question => paragraph(question, 22)),
    ], { left: 590, right: '*', gap: 55 }),
  ], story.ui[11]);

  return trainingPresentation({ title: `${book.title} – ${book.caseTitle}`, language, slides, logo: art.logo, render: slide => slide.stack });
}

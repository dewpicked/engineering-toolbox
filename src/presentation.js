import english from './content/training.json' with { type: 'json' };
import swedish from './content/sv/training.json' with { type: 'json' };

export const oscarPageSize = { width: 1280, height: 720 };

const brand = 'Engineering Toolbox';
const page = '#f7f6f1';
const ink = '#233238';
const muted = '#526067';
const petrol = '#245563';
const margin = 64;
const width = oscarPageSize.width - margin * 2;

const palette = {
  'Understand needs': { ink: '#416c64', accent: '#2f6156', paper: '#e8f1ed' },
  'Define functions': { ink: '#48667c', accent: '#355a76', paper: '#eaf0f5' },
  'Generate concepts': { ink: '#876630', accent: '#75551b', paper: '#f5eddc' },
  'Reduce uncertainty': { ink: '#885a4c', accent: '#77463a', paper: '#f5eae4' },
  'Evaluate and refine': { ink: '#6b5c82', accent: '#5c4975', paper: '#f0ebf5' },
};
const projectColors = palette['Define functions'];

export function oscarPdfFilename(language) {
  return `Engineering-Toolbox-The-Adventures-of-Oscar-${language === 'sv' ? 'SV' : 'EN'}.pdf`;
}

function chapterSlides(step, copy, labels) {
  const { diagram, method, story } = step;
  const exhibit = (title, extra = {}) => ({ type: 'exhibit', title, diagram, ...extra });
  const result = () => exhibit(story.headline, { lead: copy.tool, takeaway: copy.discovery, bike: step.art?.variant });
  const exercise = () => ({ type: 'discussion', title: copy.exerciseTitle, body: copy.exercise, context: copy.challenge, pose: story.pose });

  switch (method) {
    case 'stakeholder-analysis':
    case 'ocmf-classification':
    case 'pairwise-comparison-chart':
    case 'assumption-mapping':
      return [exercise(), result()];
    case 'requirements-development':
      return [[0, 3], [3]].map(([start, end], i) => exhibit(labels.requirementsParts[i], {
        diagram: { ...diagram, rows: diagram.rows.slice(start, end) },
        ...(i === 0 ? { lead: copy.tool, takeaway: copy.discovery } : {}),
      }));
    case 'functional-analysis':
      return [result(), { type: 'notebook', title: labels.notebookTitles[0], notebook: story.notebook }];
    case 'morphological-matrix':
      return [
        exhibit(story.headline, { lead: copy.tool }),
        ...[0, 2].map((start, i) => ({
          type: 'concepts', title: labels.conceptPairs[i], concepts: step.concepts.slice(start, start + 2),
        })),
      ];
    case 'killer-experiments':
      return [
        { type: 'setup', title: story.headline, body: copy.tool, context: copy.challenge, bike: step.art?.variant },
        exhibit(diagram.title),
        { type: 'notebook', title: labels.notebookTitles[1], notebook: story.notebook },
      ];
    case 'pugh-matrix':
      return [
        exercise(),
        exhibit(labels.preference),
        { type: 'decision', title: copy.discoveryTitle, body: copy.discovery, context: step.learning, rationale: copy.tool },
      ];
    default:
      return [result()];
  }
}

export function oscarTrainingSlides({ demo, methods, language, principles }) {
  const { labels, chapters } = language === 'sv' ? swedish : english;
  const design = principles.articles.find(article => article.id === 'set-based-design');
  const concurrent = principles.articles.find(article => article.id === 'concurrent-engineering');
  const timelines = concurrent.sections.find(section => section.id === 'comparison').figures;
  const compare = design.sections.find(section => section.id === 'comparison').figures;
  const [tradeoff] = design.sections.find(section => section.id === 'trade-offs').figures;
  const definitionNotebook = {
    know: demo.steps.find(step => step.method === 'requirements-development').story.notebook.know,
    assume: demo.steps.find(step => step.method === 'pairwise-comparison-chart').story.notebook.assume,
  };
  const chaptersInOrder = demo.steps.flatMap((step, index) => {
    const method = methods.find(entry => entry.id === step.method);
    const meta = {
      chapter: demo.stepCount.replace('{current}', index + 1).replace('{total}', demo.steps.length),
      phaseName: demo.phases[step.story.phase],
      method: method.title,
      methodId: method.id,
      colors: palette[method.category],
    };
    const slides = chapterSlides(step, chapters[method.id], labels).map(slide => ({
      ...meta,
      ...slide,
      ...(slide.type === 'notebook' && method.id === 'functional-analysis' ?
        { notebook: { ...slide.notebook, ...definitionNotebook } } : {}),
    }));
    switch (method.id) {
      case 'requirements-development':
        return [
          { ...meta, type: 'principle-compare', title: concurrent.training.comparison,
            figures: timelines, principle: concurrent.title, figureFit: [510, 210] },
          ...slides,
        ];
      case 'value-engineering':
        return [
          { ...meta, type: 'principle-collaboration', title: concurrent.training.collaboration,
            exampleTitle: concurrent.training.exampleTitle, roles: concurrent.training.roles,
            body: concurrent.training.takeaway, principle: concurrent.title },
          ...slides,
        ];
      case 'morphological-matrix':
        return [
          { ...meta, type: 'principle-compare', title: design.training.comparison, figures: compare, principle: design.title },
          ...slides,
          { ...meta, type: 'principle-ranges', title: design.training.ranges, figure: tradeoff,
            body: design.training.rangesCopy, principle: design.title },
        ];
      case 'killer-experiments':
        return [...slides, { ...meta, type: 'principle-evidence', title: design.training.evidence,
          points: design.training.evidenceNotes, body: design.training.evidenceCaption, principle: design.title,
          screenTitle: design.training.screenTitle, commitTitle: design.training.commitTitle }];
      default:
        return slides;
    }
  });

  return [
    { type: 'cover', title: demo.title, subtitle: demo.caseTitle, colors: projectColors },
    ...chaptersInOrder,
    { type: 'reflection', title: labels.reflectionTitle, body: demo.ending.reflection, verify: demo.steps.at(-1).next,
      colors: projectColors },
  ];
}

function text(value, fontSize, options = {}) {
  return { text: String(value).replaceAll('→', '>'), fontSize, ...options };
}

function heading(value, color = petrol, fontSize = 38) {
  return text(value, fontSize, { bold: true, color, margin: [0, 0, 0, 20] });
}

function rule(color, bottom = 25) {
  return {
    canvas: [{ type: 'line', x1: 0, y1: 0, x2: width, y2: 0, lineWidth: 1, lineColor: color }],
    margin: [0, 0, 0, bottom],
  };
}

function illustration(svg, fit, options = {}) {
  return { svg, fit, ...options };
}

function technicalTable({ columns, rows }, colors, methodId) {
  const isPugh = methodId === 'pugh-matrix';
  const widths = {
    'requirements-development': [92, 317, '*'],
    'killer-experiments': [210, '*', 345],
    'pugh-matrix': ['*', 138, 138, 138, 138],
    'pairwise-comparison-chart': [260, '*', '*'],
    'morphological-matrix': [300, '*'],
    'assumption-mapping': [190, '*', 267],
    'value-engineering': [250, '*', 330],
  };
  return {
    fontSize: 19,
    lineHeight: 1,
    table: {
      headerRows: 1,
      dontBreakRows: true,
      widths: widths[methodId] ?? columns.map(() => '*'),
      body: [
        columns.map((title, c) => ({
          text: title, bold: true, fillColor: colors.paper,
          alignment: isPugh && c > 0 ? 'center' : 'left',
        })),
        ...rows.map((row, i) => row.map((entry, c) => {
          const value = typeof entry === 'string' ? entry : entry.text;
          const rating = isPugh && c > 0;
          const total = isPugh && i === rows.length - 1;
          return {
            text: value.replace(/(\d) (N|mm|m|kg|s)\b/g, '$1\u00a0$2'),
            bold: c === 0 || total,
            alignment: rating ? 'center' : 'left',
            fillColor: total ? colors.paper : i % 2 ? '#f0f2ed' : '#ffffff',
            color: rating && value === '−' ? '#77463a' : rating && value === '+' ? '#2f6156' : ink,
          };
        })),
      ],
    },
    layout: {
      hLineWidth: i => i === 1 ? 1 : 0,
      hLineColor: () => colors.accent,
      vLineWidth: () => 0,
      paddingLeft: () => 12,
      paddingRight: () => 12,
      paddingTop: () => 7,
      paddingBottom: () => 7,
    },
  };
}

function technicalExhibit(slide) {
  const { diagram, colors, methodId } = slide;
  if (diagram.type === 'table') return [technicalTable(diagram, colors, methodId)];
  if (diagram.type === 'classification') {
    return diagram.panels.map(({ code, label, detail }) => ({
      columns: [
        { width: 62, text: code, fontSize: 29, bold: true, color: colors.accent },
        { width: 185, text: label, fontSize: 23, bold: true },
        { width: '*', text: detail, fontSize: 22 },
      ],
      margin: [0, 0, 0, 12],
    }));
  }
  return diagram.tracks.flatMap(({ nodes }) => nodes.map((node, index) => ({
    table: { widths: [46, '*'], body: [[
      { text: String(index + 1), fontSize: 23, bold: true, color: colors.accent, fillColor: colors.paper },
      {
        text: typeof node === 'string' ? node : node.title,
        fontSize: 22, bold: true, fillColor: index % 2 ? '#f0f2ed' : '#ffffff',
      },
    ]] },
    layout: {
      hLineWidth: () => 0,
      vLineWidth: () => 0,
      paddingLeft: () => 12,
      paddingRight: () => 12,
      paddingTop: () => 9,
      paddingBottom: () => 9,
    },
    margin: [0, 0, 0, 3],
  })));
}

function standardSlide(slide, content, label) {
  const { colors, chapter, phaseName, method, title } = slide;
  return [
    text([phaseName, chapter, ...(title === method ? [] : [method])].join('   /   '), 18, { color: colors.accent, bold: true, margin: [0, 0, 0, 9] }),
    ...(label ? [text(label, 22, { color: muted, margin: [0, 0, 0, 7] })] : []),
    heading(title),
    rule(colors.accent),
    ...content,
  ];
}

function twoColumns(stack, art, columns = { left: '*', right: 235, gap: 64 }) {
  return { columns: [{ width: columns.left, stack }, { width: columns.right, stack: art }], columnGap: columns.gap };
}

function renderSlide(slide, { labels, demo, art }) {
  const { colors, type, title, body } = slide;
  const oscar = (pose, fit) => illustration(art.oscar(pose), fit, { alignment: 'center' });
  const bike = (variant, fit) => illustration(art.bike(variant, colors), fit, { alignment: 'center' });
  const takeaway = value => [
    heading(labels.discovery, colors.accent, 23),
    text(value, 22),
  ];
  const caption = diagram => text(diagram.caption, 17, { color: muted, margin: [0, 9, 0, 0] });
  const paragraph = (value, bottom = 17) => text(value, 23, { margin: [0, 0, 0, bottom] });

  switch (type) {
    case 'cover':
      return [
        text(brand.toUpperCase(), 19, { bold: true, color: colors.accent, margin: [0, 20, 0, 22] }),
        heading(title, petrol, 41),
        heading(slide.subtitle, ink, 28),
        rule(colors.accent),
        twoColumns([
          paragraph(demo.intro.setup),
          text(demo.intro.brief, 24, { color: petrol, bold: true, margin: [0, 0, 0, 17] }),
          paragraph(demo.intro.pause),
        ], [oscar('welcome', [174, 193]), bike('scenario', [255, 115])], { left: '*', right: 280, gap: 48 }),
        text(Object.values(demo.phases).join('     /     '), 19, {
          color: colors.accent, bold: true, margin: [0, 18, 0, 0],
        }),
      ];
    case 'discussion':
      return standardSlide(slide, [
        twoColumns([
          heading(labels.challenge, colors.accent, 24),
          paragraph(slide.context),
        ], [
          heading(labels.exercise, colors.accent, 24),
          text(body, 24, { color: petrol, bold: true }),
          ...(slide.pose ? [{ ...oscar(slide.pose, [99, 110]), margin: [0, 25, 0, 0] }] : []),
        ], { left: '*', right: 540, gap: 68 }),
      ]);
    case 'exhibit': {
      const exhibit = technicalExhibit(slide);
      if (slide.diagram.type === 'flow') {
        return standardSlide(slide, [
          twoColumns([
            paragraph(slide.lead, 24),
            ...takeaway(slide.takeaway),
            { ...bike(slide.bike, [259, 115]), margin: [0, 20, 0, 0] },
          ], [
            heading(slide.diagram.title, colors.accent, 24),
            ...exhibit, caption(slide.diagram),
          ], { left: '*', right: 540, gap: 55 }),
        ]);
      }
      return standardSlide(slide, [
        ...(slide.lead ? [paragraph(slide.lead, 15)] : []),
        ...exhibit,
        caption(slide.diagram),
        ...(slide.takeaway ? [{ stack: takeaway(slide.takeaway), margin: [0, 19, 0, 0] }] : []),
      ]);
    }
    case 'concepts':
      return standardSlide(slide, [{
        columns: slide.concepts.map(concept => ({ stack: [
          heading(concept.title, colors.accent, 27),
          bike(concept.variant, [376, 164]),
          text(concept.principle, 22, { margin: [0, 12, 0, 11] }),
          text(concept.advantage + ' ' + concept.tradeoff, 21, { margin: [0, 0, 0, 9] }),
          text(concept.open, 22, { color: muted, italics: true }),
        ] })),
        columnGap: 55,
      }], demo.labels.concepts);
    case 'setup':
      return standardSlide(slide, [
        twoColumns([paragraph(slide.context), heading(labels.tool, colors.accent, 24), paragraph(body)],
          [bike(slide.bike, [330, 151])], { left: '*', right: 380, gap: 45 }),
      ]);
    case 'decision':
      return standardSlide(slide, [
        twoColumns([
          heading(labels.decisionTitle, colors.accent, 24),
          paragraph(body),
          paragraph(slide.rationale),
          oscar('results', [120, 132]),
        ], [
          heading(labels.sensitivity, colors.accent, 24),
          paragraph(slide.context),
        ], { left: '*', right: 600, gap: 58 }),
      ]);
    case 'notebook':
      return standardSlide(slide, [{
        columns: Object.entries(slide.notebook).map(([key, note]) => ({ stack: [
          heading(demo.labels[key], colors.accent, 23),
          text(note, 23),
        ] })),
        columnGap: 36,
      }], demo.labels.notebook);
    case 'principle-compare':
      return standardSlide(slide, [{
        columns: slide.figures.map(figure => ({ stack: [
          heading(figure.title, colors.accent, 27),
          illustration(art.principle(figure), slide.figureFit ?? [490, 170]),
          { ...paragraph(figure.caption), margin: [0, 15, 0, 0] },
        ] })),
        columnGap: 55,
      }], slide.principle);
    case 'principle-ranges':
      return standardSlide(slide, [
        twoColumns([illustration(art.principle(slide.figure), [645, 351])],
          [heading(slide.figure.title, colors.accent, 24), paragraph(body)],
          { left: 655, right: '*', gap: 48 }),
      ], slide.principle);
    case 'principle-collaboration':
      return standardSlide(slide, [
        twoColumns([
          heading(slide.exampleTitle, colors.accent, 27),
          ...slide.roles.flatMap(([role, example]) => [
            text(role, 23, { bold: true, color: colors.accent, margin: [0, 0, 0, 4] }),
            paragraph(example, 15),
          ]),
        ], [
          oscar('reflect', [149, 166]),
          { ...paragraph(body), margin: [0, 18, 0, 0] },
        ], { left: '*', right: 410, gap: 52 }),
      ], slide.principle);
    case 'principle-evidence':
      return standardSlide(slide, [
        twoColumns([
          heading(slide.screenTitle, colors.accent, 25),
          ...slide.points.map(point => text(point, 22, { margin: [0, 0, 0, 11] })),
        ], [
          heading(slide.commitTitle, colors.accent, 25),
          paragraph(body),
          bike('platform', [245, 110]),
        ], { left: '*', right: 505, gap: 52 }),
      ], slide.principle);
    case 'reflection':
      return [
        heading(title), rule(colors.accent),
        twoColumns([
          paragraph(labels.reflectionSummary),
          heading(labels.remaining, colors.accent, 24),
          paragraph(slide.verify),
          text(body, 24, { bold: true, italics: true, color: petrol }),
        ], [oscar('reflect', [149, 166]), bike('platform', [232, 107])]),
      ];
    default:
      throw new Error('Unknown training slide: ' + type);
  }
}

export function buildOscarPresentation(locale, art) {
  const { demo, language } = locale;
  const { labels } = language === 'sv' ? swedish : english;
  const slides = oscarTrainingSlides(locale);
  return {
    pageSize: oscarPageSize,
    pageMargins: [margin, 42, margin, 48],
    defaultStyle: { font: 'Roboto', color: ink, lineHeight: 1.07 },
    info: { title: demo.title + ' – ' + demo.caseTitle, author: brand, language },
    background: { canvas: [
      { type: 'rect', x: 0, y: 0, w: 1280, h: 720, color: page },
      { type: 'rect', x: 0, y: 0, w: 1280, h: 8, color: petrol },
    ] },
    footer: (current, total) => ({
      margin: [margin, 6, margin, 0],
      columns: [
        text(brand, 14, { color: muted }),
        text(current + ' / ' + total, 14, { alignment: 'right', color: muted }),
      ],
    }),
    content: slides.map((slide, i) => ({
      ...(i > 0 ? { pageBreak: 'before' } : {}),
      stack: renderSlide(slide, { labels, demo, art }),
    })),
  };
}

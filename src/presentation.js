import english from './content/training.json' with { type: 'json' };
import swedish from './content/sv/training.json' with { type: 'json' };

export const oscarPageSize = { width: 1280, height: 720 };
export const trainingMono = 'SourceCodePro-Regular.ttf';

const brand = 'The Product Development Toolbox';
const page = '#f7f6f1';
const ink = '#233238';
const muted = '#526067';
const petrol = '#245563';
const line = '#c9cfca';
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
  return `PD-Toolbox-The-Adventures-of-Oscar-${language === 'sv' ? 'SV' : 'EN'}.pdf`;
}

function chapterSlides(step, copy, labels) {
  const { diagram, method, story } = step;
  const exhibit = (title, extra = {}) => ({ type: 'exhibit', title, diagram, ...extra });
  const result = () => exhibit(story.headline, { lead: copy.tool, takeaway: copy.discovery, bike: step.art?.variant });
  const exercise = () => ({ type: 'discussion', title: copy.exerciseTitle, body: copy.exercise, context: copy.challenge, pose: story.pose ?? 'think' });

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
  return text(value, fontSize, { bold: true, color, lineHeight: 1, margin: [0, 0, 0, 16] });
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

function technicalTable({ columns, rows }, colors, methodId, options = {}) {
  const isPugh = methodId === 'pugh-matrix';
  const isRequirements = methodId === 'requirements-development';
  const isAssumptionMap = methodId === 'assumption-mapping';
  const widths = {
    'requirements-development': [92, 317, '*'],
    'killer-experiments': [210, '*', 345],
    'pugh-matrix': ['*', 138, 138, 138, 138],
    'pairwise-comparison-chart': [260, '*', '*'],
    'assumption-mapping': [185, '*', 250],
    'value-engineering': [250, '*', 330],
  };
  return {
    fontSize: options.fontSize ?? 19,
    lineHeight: 1,
    table: {
      headerRows: 1,
      dontBreakRows: true,
      widths: options.widths ?? widths[methodId] ?? columns.map(() => '*'),
      body: [
        columns.map((title, c) => ({
          text: title, bold: !isPugh || c === 0, color: colors.accent,
          font: isPugh && c > 0 ? 'TrainingMono' : 'Roboto',
          alignment: isPugh && c > 0 ? 'center' : 'left',
        })),
        ...rows.map((row, i) => row.map((entry, c) => {
          const value = typeof entry === 'string' ? entry : entry.text;
          const rating = isPugh && c > 0;
          const total = isPugh && i === rows.length - 1;
          const mono = rating || (isRequirements && c === 0) || (isAssumptionMap && c === 0 && value.length === 1);
          const evidence = isAssumptionMap && c === 2;
          return {
            text: value.replace(/(\d) (N|mm|m|kg|s)\b/g, '$1\u00a0$2'),
            font: mono ? 'TrainingMono' : 'Roboto',
            bold: !mono && (c === 0 || total),
            alignment: rating ? 'center' : 'left',
            fillColor: total || evidence ? colors.paper : undefined,
            color: rating && value === '−' ? '#77463a' : rating && value === '+' ? '#2f6156' : evidence ? colors.accent : ink,
          };
        })),
      ],
    },
    layout: {
      hLineWidth: i => i === 0 ? 0 : i === 1 ? 1.15 : .55,
      hLineColor: i => i === 1 ? colors.accent : line,
      vLineWidth: () => 0,
      paddingLeft: i => i === 0 ? 0 : 13,
      paddingRight: () => 13,
      paddingTop: () => 7,
      paddingBottom: () => 7,
    },
  };
}

function morphologyTable({ columns, rows }, colors) {
  const options = rows.map(([functionName, principles]) => [functionName, ...principles.split(' · ')]);
  const count = Math.max(...options.map(row => row.length));
  return {
    fontSize: 20,
    table: {
      headerRows: 1,
      dontBreakRows: true,
      widths: [228, ...Array(count - 1).fill('*')],
      body: [
        [
          { text: columns[0], bold: true, color: colors.accent },
          { text: columns[1], colSpan: count - 1, bold: true, color: colors.accent },
          ...Array.from({ length: count - 2 }, () => ({})),
        ],
        ...options.map(([functionName, ...principles]) => [
          { text: functionName, bold: true },
          ...Array.from({ length: count - 1 }, (_, index) => ({ text: principles[index] ?? '' })),
        ]),
      ],
    },
    layout: {
      hLineWidth: index => index === 0 ? 0 : index === 1 ? 1.15 : .55,
      hLineColor: index => index === 1 ? colors.accent : line,
      vLineWidth: index => index === 1 ? 1 : index > 1 && index < count ? .55 : 0,
      vLineColor: () => line,
      paddingLeft: index => index === 0 ? 0 : 12,
      paddingRight: () => 10,
      paddingTop: () => 13,
      paddingBottom: () => 13,
    },
  };
}

function technicalExhibit(slide) {
  const { diagram, colors, methodId } = slide;
  if (methodId === 'morphological-matrix') return [morphologyTable(diagram, colors)];
  if (diagram.type === 'table') return [technicalTable(diagram, colors, methodId)];
  if (diagram.type === 'classification') {
    return [{
      table: { widths: [66, 192, '*'], dontBreakRows: true,
        body: diagram.panels.map(({ code, label, detail }) => [
          text(code, 27, { font: 'TrainingMono', color: colors.accent }),
          text(label, 23, { bold: true }),
          text(detail, 22),
        ]),
      },
      layout: {
        hLineWidth: i => i === 0 ? 1 : .55,
        hLineColor: i => i === 0 ? colors.accent : line,
        vLineWidth: () => 0,
        paddingLeft: () => 0,
        paddingRight: () => 13,
        paddingTop: () => 9,
        paddingBottom: () => 9,
      },
    }];
  }
  return diagram.tracks.map(({ nodes }) => ({
    table: { widths: [40, '*'], dontBreakRows: true,
      body: nodes.map((node, index) => [
        text(String(index + 1).padStart(2, '0'), 18, { font: 'TrainingMono', color: colors.accent }),
        text(typeof node === 'string' ? node : node.title, 22, { bold: true }),
      ]),
    },
    layout: {
      hLineWidth: i => i === 0 ? 1 : .55,
      hLineColor: i => i === 0 ? colors.accent : line,
      vLineWidth: i => i === 1 ? .75 : 0,
      vLineColor: () => line,
      paddingLeft: i => i === 0 ? 0 : 14,
      paddingRight: () => 12,
      paddingTop: () => 13,
      paddingBottom: () => 13,
    },
    margin: [0, 0, 0, 5],
  }));
}

function standardSlide(slide, content, label) {
  const { colors, chapter, phaseName, method, title } = slide;
  return [
    {
      columns: [
        text([phaseName, chapter, ...(title === method ? [] : [method])].join('  /  '), 15,
          { color: colors.accent, bold: true, characterSpacing: .45 }),
        ...(label ? [text(label, 16, { width: 'auto', color: muted, alignment: 'right' })] : []),
      ],
      columnGap: 18,
      margin: [0, 0, 0, 19],
    },
    heading(title, petrol, 41),
    rule(line, 22),
    ...content,
  ];
}

function twoColumns(stack, art, columns = { left: '*', right: 235, gap: 64 }) {
  return { columns: [{ width: columns.left, stack }, { width: columns.right, stack: art }], columnGap: columns.gap };
}

function renderSlide(slide, { labels, sketch, demo, art }) {
  const { colors, type, title, body } = slide;
  const oscar = (pose, fit) => illustration(art.oscar(pose), fit, { alignment: 'center' });
  const bike = (variant, fit) => illustration(art.bike(variant, colors, sketch), fit, { alignment: 'center' });
  const takeaway = value => [
    text(labels.discovery, 19, { bold: true, color: colors.accent, margin: [0, 0, 0, 6] }),
    text(value, 22, { color: petrol }),
  ];
  const caption = diagram => text(diagram.caption, 17, { color: muted, margin: [0, 10, 0, 0] });
  const paragraph = (value, bottom = 17) => text(value, 23, { margin: [0, 0, 0, bottom] });

  switch (type) {
    case 'cover':
      return [
        text(brand.toUpperCase(), 16, { bold: true, color: colors.accent, characterSpacing: 1.8, margin: [0, 0, 0, 30] }),
        heading(title, petrol, 59),
        rule(line, 22),
        twoColumns([
          heading(slide.subtitle, ink, 30),
          paragraph(demo.intro.setup),
          text(demo.intro.brief, 24, { color: petrol, bold: true, margin: [0, 0, 0, 17] }),
          paragraph(demo.intro.pause),
        ], [
          { ...oscar('welcome', [165, 185]), margin: [0, 0, 0, 8] },
          bike('scenario', [480, 186]),
        ], { left: '*', right: 467, gap: 55 }),
        { ...rule(line, 12), margin: [0, 14, 0, 12] },
        text(demo.methodChoiceSlide, 16, {
          color: colors.accent, characterSpacing: .45, bold: true,
        }),
      ];
    case 'discussion':
      return standardSlide(slide, [
        twoColumns([
          heading(labels.challenge, colors.accent, 24),
          paragraph(slide.context),
          ...(slide.pose ? [{ ...oscar(slide.pose, [156, 175]), alignment: 'left', margin: [0, 14, 0, 0] }] : []),
        ], [
          heading(labels.exercise, colors.accent, 21),
          text(body, 32, { color: petrol, bold: true, lineHeight: 1.1 }),
        ], { left: '*', right: 545, gap: 76 }),
      ]);
    case 'exhibit': {
      const exhibit = technicalExhibit(slide);
      if (slide.diagram.type === 'flow') {
        return standardSlide(slide, [
          twoColumns([
            paragraph(slide.lead, 24),
            ...takeaway(slide.takeaway),
            { ...bike(slide.bike, [490, 187]), alignment: 'left', margin: [0, 12, 0, 0] },
          ], [
            heading(slide.diagram.title, colors.accent, 24),
            ...exhibit, caption(slide.diagram),
          ], { left: '*', right: 505, gap: 55 }),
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
        columns: slide.concepts.map(concept => {
          const [code, name] = concept.title.split(' · ');
          return { stack: [
            { ...heading(name, colors.accent, 26), text: [
              text(code, 24, { font: 'TrainingMono', bold: false }),
              '  ·  ', name,
            ] },
            bike(concept.variant, [538, 213]),
            text(concept.principle, 20, { bold: true, margin: [0, 15, 0, 10] }),
            text(concept.advantage + ' ' + concept.tradeoff, 21, { margin: [0, 0, 0, 10] }),
            text(concept.open, 20, { color: muted, italics: true }),
          ] };
        }),
        columnGap: 54,
      }], demo.labels.concepts);
    case 'setup':
      return standardSlide(slide, [
        twoColumns([paragraph(slide.context), heading(labels.tool, colors.accent, 24), paragraph(body)],
          [{ ...bike(slide.bike, [610, 245]), margin: [0, 24, 0, 0] }], { left: '*', right: 610, gap: 41 }),
      ]);
    case 'decision':
      return standardSlide(slide, [
        twoColumns([
          heading(labels.decisionTitle, colors.accent, 24),
          paragraph(body),
          paragraph(slide.rationale),
          { ...oscar('results', [142, 160]), alignment: 'left' },
        ], [
          heading(labels.sensitivity, colors.accent, 24),
          paragraph(slide.context),
        ], { left: '*', right: 600, gap: 58 }),
      ]);
    case 'notebook':
      return standardSlide(slide, [
        twoColumns(Object.entries(slide.notebook).flatMap(([key, note]) => [
          text(demo.labels[key], 20, { bold: true, color: colors.accent, margin: [0, 0, 0, 5] }),
          paragraph(note, 21),
        ]), [
          oscar(slide.methodId === 'functional-analysis' ? 'sketch' : 'results', [165, 185]),
        ], { left: '*', right: 300, gap: 65 }),
      ], demo.labels.notebook);
    case 'principle-compare':
      return standardSlide(slide, [{
        columns: slide.figures.map(figure => ({ stack: [
          heading(figure.title, colors.accent, 27),
          illustration(art.principle(figure), slide.figureFit ?? [515, 185], { margin: [0, 8, 0, 0] }),
          { ...paragraph(figure.caption), margin: [0, 18, 0, 0] },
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
          bike('platform', [475, 184]),
        ], { left: '*', right: 505, gap: 52 }),
      ], slide.principle);
    case 'reflection':
      return [
        text(brand.toUpperCase(), 15, { bold: true, color: colors.accent, characterSpacing: 1.3, margin: [0, 0, 0, 20] }),
        heading(title, petrol, 44), rule(line, 23),
        twoColumns([
          paragraph(labels.reflectionSummary),
          heading(labels.remaining, colors.accent, 24),
          paragraph(slide.verify),
          text(body, 24, { bold: true, italics: true, color: petrol }),
        ], [
          { ...oscar('reflect', [175, 197]), margin: [0, 0, 0, 10] },
          bike('platform', [455, 178]),
        ], { left: '*', right: 444, gap: 60 }),
      ];
    default:
      throw new Error('Unknown training slide: ' + type);
  }
}

export function buildOscarPresentation(locale, art) {
  const { demo, language, text: { carrierSketch: sketch } } = locale;
  const { labels } = language === 'sv' ? swedish : english;
  const slides = oscarTrainingSlides(locale);
  return trainingPresentation({
    title: demo.title + ' – ' + demo.caseTitle, language, slides, logo: art.logo,
    render: slide => renderSlide(slide, { labels, sketch, demo, art }),
  });
}

function trainingPresentation({ title, language, slides, render, logo }) {
  return {
    pageSize: oscarPageSize,
    pageMargins: [margin, 48, margin, 64],
    defaultStyle: { font: 'Roboto', color: ink, lineHeight: 1.07 },
    info: { title, author: brand, language },
    background: current => [
      { canvas: [
        { type: 'rect', x: 0, y: 0, w: 1280, h: 720, color: page },
        { type: 'rect', x: margin, y: 30, w: 40, h: 3, color: slides[current - 1]?.colors.accent ?? petrol },
      ] },
      ...(logo ? [{ svg: logo, width: 28, height: 28, absolutePosition: { x: 1188, y: 22 } }] : []),
    ],
    footer: (current, total) => ({
      margin: [margin, 12, margin, 0],
      stack: [
        rule(line, 7),
        { columns: [
          text(brand, 13, { color: muted }),
          text(String(current).padStart(2, '0') + ' / ' + total, 13,
            { font: 'TrainingMono', alignment: 'right', color: muted }),
        ] },
      ],
    }),
    content: slides.map((slide, i) => ({
      ...(i > 0 ? { pageBreak: 'before' } : {}),
      stack: render(slide),
    })),
  };
}

export { brand, heading, illustration, palette, rule, standardSlide, technicalTable, text, trainingPresentation, twoColumns };

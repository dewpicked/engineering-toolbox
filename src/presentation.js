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
const phaseCategories = [
  'Understand needs', 'Define functions', 'Generate concepts', 'Reduce uncertainty',
  'Evaluate and refine', 'Evaluate and refine',
];
const toolChapters = new Set([
  'ocmf-classification', 'requirements-development', 'pairwise-comparison-chart', 'functional-analysis',
  'morphological-matrix', 'killer-experiments', 'pugh-matrix',
]);
const milestones = ['user-scenarios', 'functional-analysis', 'killer-experiments'];

export function oscarPdfFilename(language) {
  return `Engineering-Toolbox-The-Adventures-of-Oscar-${language === 'sv' ? 'SV' : 'EN'}.pdf`;
}

function exhibitSlides(step, labels, tool) {
  const { diagram, method } = step;
  const exhibit = (title, rows, extra = {}) => ({ type: 'exhibit', title, diagram: { ...diagram, rows }, ...extra });
  if (method === 'requirements-development') {
    return [[0, 3], [3, 7], [7]].map(([start, end], i) =>
      exhibit(labels.requirementsParts[i], diagram.rows.slice(start, end)));
  }
  if (method === 'killer-experiments') {
    return [0, 2].map((start, i) => exhibit(labels.experimentPairs[i], diagram.rows.slice(start, start + 2)));
  }
  if (method === 'morphological-matrix') {
    return [
      exhibit(diagram.title, diagram.rows),
      ...[0, 2].map((start, i) => ({
        type: 'concepts', title: labels.conceptPairs[i], concepts: step.concepts.slice(start, start + 2),
      })),
    ];
  }
  if (method === 'pugh-matrix') {
    return [
      exhibit(labels.preference, diagram.rows),
      { type: 'statement', style: 'application', title: labels.sensitivity, body: step.learning, pose: 'results' },
    ];
  }
  return [exhibit(diagram.title, diagram.rows, {
    lead: toolChapters.has(method) ? undefined : tool,
    bike: step.art?.variant,
  })];
}

// Each descriptor becomes one page. The teaching sequence can vary by method.
export function oscarTrainingSlides({ demo, methods, language }) {
  const training = language === 'sv' ? swedish : english;
  const { labels } = training;
  const phases = Object.keys(demo.phases);
  const slides = [
    { type: 'cover', title: demo.title, subtitle: demo.caseTitle, colors: palette['Define functions'] },
    { type: 'intro', title: demo.intro.heading, intro: demo.intro, colors: palette['Define functions'] },
  ];
  let lastPhase;
  for (const [index, step] of demo.steps.entries()) {
    const { phase, headline, pose, notebook } = step.story;
    const phaseIndex = phases.indexOf(phase);
    const phaseName = demo.phases[phase];
    if (phase !== lastPhase) {
      slides.push({
        type: 'phase', title: phaseName, phaseIndex, phaseNames: Object.values(demo.phases),
        body: training.phases[phaseIndex], colors: palette[phaseCategories[phaseIndex]],
      });
      lastPhase = phase;
    }

    const method = methods.find(entry => entry.id === step.method);
    const copy = training.chapters[method.id];
    const chapter = demo.stepCount.replace('{current}', index + 1).replace('{total}', demo.steps.length);
    const colors = palette[method.category];
    const shared = { chapter, phaseName, method: method.title, methodId: method.id, colors };
    const sequence = [
      { type: 'statement', style: 'challenge', title: headline, body: copy.challenge, pose },
      ...(copy.exercise ? [{ type: 'discussion', title: copy.exerciseTitle, body: copy.exercise }] : []),
      ...(toolChapters.has(method.id) ? [{
        type: 'statement', style: 'tool', title: method.title, body: copy.tool,
        bike: method.id === 'killer-experiments' ? step.art?.variant : undefined,
      }] : []),
      ...exhibitSlides(step, labels, copy.tool),
      {
        type: 'discovery', title: copy.discoveryTitle, body: copy.discovery,
        next: demo.steps[index + 1]?.story.headline,
      },
    ];
    const milestone = milestones.indexOf(method.id);
    if (milestone !== -1) sequence.push({ type: 'notebook', title: labels.notebookTitles[milestone], notebook });
    slides.push(...sequence.map(slide => ({ ...shared, ...slide })));
  }

  return [...slides,
    { type: 'decision', title: labels.decisionTitle, body: labels.reflectionSummary, verify: demo.steps.at(-1).next,
      colors: palette['Evaluate and refine'] },
    { type: 'reflection', title: labels.reflectionTitle, body: demo.ending.reflection, colors: palette['Define functions'] },
  ];
}

function text(value, fontSize, options = {}) {
  return { text: String(value).replaceAll('→', '>'), fontSize, ...options };
}

function heading(value, color = petrol, fontSize = 42) {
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
    fontSize: 20,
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
      paddingTop: () => 8,
      paddingBottom: () => 8,
    },
  };
}

function technicalExhibit(slide, art) {
  const { diagram, colors, methodId, lead, bike } = slide;
  const layout = [];
  if (lead) layout.push(text(lead, 25, { margin: [0, 0, 0, 23] }));
  if (diagram.type === 'table') layout.push(technicalTable(diagram, colors, methodId));
  if (diagram.type === 'classification') {
    layout.push(...diagram.panels.map(({ code, label, detail }) => ({
      columns: [
        { width: 76, text: code, fontSize: 33, bold: true, color: colors.accent },
        { width: 210, text: label, fontSize: 26, bold: true },
        { width: '*', text: detail, fontSize: 25 },
      ],
      margin: [0, 0, 0, 22],
    })));
  }
  if (diagram.type === 'flow') {
    layout.push(...diagram.tracks.map(({ nodes }) => ({
      table: { widths: nodes.map(() => '*'), body: [
        nodes.map((node, index) => ({
          stack: [
            text(index + 1, 33, { bold: true, color: colors.accent, margin: [0, 0, 0, 8] }),
            text(typeof node === 'string' ? node : node.title, 26, { bold: true }),
          ],
          fillColor: colors.paper,
        })),
      ] },
      layout: {
        hLineWidth: () => 0,
        vLineWidth: i => i === 0 || i === nodes.length ? 0 : 7,
        vLineColor: () => page,
        paddingLeft: () => 18,
        paddingRight: () => 16,
        paddingTop: () => 15,
        paddingBottom: () => 20,
      },
    })));
  }
  if (bike) layout.push(illustration(art.bike(bike, colors), [265, 118], { alignment: 'center', margin: [0, 13, 0, 0] }));
  layout.push(text(diagram.caption, 18, { color: muted, margin: [0, 17, 0, 0] }));
  return layout;
}

function standardSlide(slide, label, content) {
  const { colors, chapter, phaseName, method, title } = slide;
  return [
    text([phaseName, chapter, ...(title === method ? [] : [method])].join('   /   '), 18, { color: colors.accent, bold: true, margin: [0, 0, 0, 9] }),
    text(label, 21, { color: muted, margin: [0, 0, 0, 7] }),
    heading(title),
    rule(colors.accent),
    ...content,
  ];
}

function twoColumns(stack, art, columns = { left: '*', right: 235, gap: 64 }) {
  return { columns: [{ width: columns.left, stack }, { width: columns.right, stack: art }], columnGap: columns.gap };
}

function defaultPose(slide) {
  return slide.style === 'tool' ? 'sketch' : 'think';
}

function renderSlide(slide, { labels, demo, art }) {
  const { colors, type, title, body } = slide;
  const oscar = (pose, fit) => illustration(art.oscar(pose), fit, { alignment: 'center' });
  const bike = (variant, fit) => illustration(art.bike(variant, colors), fit, { alignment: 'center' });

  switch (type) {
    case 'cover':
      return [text(brand.toUpperCase(), 25, { bold: true, color: colors.accent, margin: [0, 65, 0, 27] }),
        twoColumns([
          heading(title, petrol, 58),
          heading(slide.subtitle, ink, 37),
          text(labels.cover, 25, { color: muted }),
        ], [oscar('welcome', [200, 220]), bike('scenario', [255, 115])], { left: '*', right: 300, gap: 45 })];
    case 'intro':
      return [heading(title), rule(colors.accent), twoColumns([
        text(demo.intro.setup, 25, { margin: [0, 0, 0, 28] }),
        text(demo.intro.brief, 29, { color: petrol, bold: true, margin: [0, 0, 0, 28] }),
        text(demo.intro.pause, 25),
      ], [oscar('think', [170, 190])])];
    case 'phase':
      return [
        text(`${labels.phase} ${slide.phaseIndex + 1} / ${slide.phaseNames.length}`, 23, { bold: true, color: colors.accent, margin: [0, 116, 0, 15] }),
        heading(title, petrol, 63),
        text(body, 29, { margin: [0, 0, 0, 60] }),
        { columns: slide.phaseNames.map((name, i) => text(name, 22, {
          alignment: 'center', bold: i === slide.phaseIndex, color: i === slide.phaseIndex ? colors.accent : muted,
        })), columnGap: 5 },
      ];
    case 'statement': {
      const image = slide.bike ? bike(slide.bike, [300, 138]) : oscar(slide.pose ?? defaultPose(slide), [134, 150]);
      return standardSlide(slide, labels[slide.style], [{
        ...twoColumns([text(body, 28)], [image], { left: '*', right: slide.bike ? 330 : 206, gap: 60 }),
        margin: [0, 30, 0, 0],
      }]);
    }
    case 'discussion':
      return standardSlide(slide, labels.exercise, [
        text(body, 31, { color: colors.accent, bold: true, margin: [0, 32, 120, 0] }),
      ]);
    case 'exhibit':
      return standardSlide(slide, labels.application, technicalExhibit(slide, art));
    case 'concepts':
      return standardSlide(slide, demo.labels.concepts, [{
        columns: slide.concepts.map(concept => ({ stack: [
          heading(concept.title, colors.accent, 29),
          bike(concept.variant, [376, 164]),
          text(concept.principle, 23, { margin: [0, 14, 0, 13] }),
          text(concept.open, 22, { color: muted, italics: true }),
        ] })),
        columnGap: 55,
      }]);
    case 'discovery':
      return standardSlide(slide, labels.discovery, [
        text(body, 27, { margin: [0, 25, 115, 0] }),
        ...(slide.next ? [
          text(labels.next, 22, { color: colors.accent, bold: true, margin: [0, 42, 0, 6] }),
          text(slide.next, 26, { color: petrol }),
        ] : []),
      ]);
    case 'notebook':
      return standardSlide(slide, demo.labels.notebook, [{
        columns: Object.entries(slide.notebook).map(([key, note]) => ({ stack: [
          heading(demo.labels[key], colors.accent, 25),
          text(note, 25),
        ] })),
        columnGap: 45,
        margin: [0, 27, 0, 0],
      }]);
    case 'decision':
      return [heading(title), rule(colors.accent), twoColumns([
        text(body, 27, { margin: [0, 0, 0, 32] }),
        heading(labels.remaining, colors.accent, 27),
        text(slide.verify, 25),
      ], [bike('platform', [290, 135])], { left: '*', right: 310, gap: 42 })];
    case 'reflection':
      return [heading(title), rule(colors.accent), twoColumns([
        text(demo.intro.brief, 25, { color: muted, margin: [0, 0, 0, 34] }),
        text(body, 31, { bold: true, italics: true, color: petrol }),
      ], [oscar('reflect', [158, 177])])];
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

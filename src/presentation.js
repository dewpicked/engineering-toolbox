export const oscarPageSize = { width: 1280, height: 720 };

const brand = 'Engineering Toolbox';
const page = '#f7f6f1';
const ink = '#233238';
const muted = '#526067';
const petrol = '#245563';
const line = '#c9d4d0';
const margin = 48;
const width = oscarPageSize.width - margin * 2;

const palette = {
  'Understand needs': { ink: '#416c64', accent: '#2f6156', paper: '#e8f1ed' },
  'Define functions': { ink: '#48667c', accent: '#355a76', paper: '#eaf0f5' },
  'Generate concepts': { ink: '#876630', accent: '#75551b', paper: '#f5eddc' },
  'Reduce uncertainty': { ink: '#885a4c', accent: '#77463a', paper: '#f5eae4' },
  'Evaluate and refine': { ink: '#6b5c82', accent: '#5c4975', paper: '#f0ebf5' },
};

export function oscarPdfFilename(language) {
  return `Engineering-Toolbox-The-Adventures-of-Oscar-${language === 'sv' ? 'SV' : 'EN'}.pdf`;
}

function text(value, fontSize, options = {}) {
  return { text: String(value).replaceAll('→', '>'), fontSize, ...options };
}

function heading(value, color = petrol, fontSize = 21) {
  return text(value, fontSize, { bold: true, color, margin: [0, 0, 0, 4] });
}

function rule(color = line, bottom = 12) {
  return {
    canvas: [{ type: 'line', x1: 0, y1: 0, x2: width, y2: 0, lineWidth: 1, lineColor: color }],
    margin: [0, 0, 0, bottom],
  };
}

function block(label, value, color, fontSize = 17) {
  return [
    heading(label, color, 18),
    text(value, fontSize, { margin: [0, 0, 0, 10] }),
  ];
}

function image(svg, fit, options = {}) {
  return { svg, fit, ...options };
}

function table(diagram, colors, method) {
  const proportions = {
    'requirements-development': [60, 220, '*'],
    'killer-experiments': [160, '*', 230],
    'pugh-matrix': ['*', 67, 67, 67, 67],
    'pairwise-comparison-chart': [170, '*', '*'],
    'morphological-matrix': [200, '*'],
    'assumption-mapping': [125, '*', 155],
    'value-engineering': [158, '*', 220],
  };
  return {
    fontSize: method === 'requirements-development' ? 13 : 14,
    lineHeight: 1,
    table: {
      headerRows: 1,
      dontBreakRows: true,
      widths: proportions[method] ?? diagram.columns.map(() => '*'),
      body: [
        diagram.columns.map(title => ({ text: title, bold: true, fillColor: colors.paper })),
        ...diagram.rows.map((row, i) => row.map((entry, c) => {
          const value = typeof entry === 'string' ? entry : entry.text;
          const total = method === 'pugh-matrix' && i === diagram.rows.length - 1;
          const rating = method === 'pugh-matrix' && c > 0;
          return {
            text: typeof entry !== 'string' && entry.selected ? '✓ ' + value : value,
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
      paddingLeft: () => 8,
      paddingRight: () => 8,
      paddingTop: () => 2.3,
      paddingBottom: () => 2.3,
    },
  };
}

function diagramBody(diagram, colors, method) {
  if (diagram.type === 'table') return [table(diagram, colors, method)];
  if (diagram.type === 'classification') {
    return diagram.panels.map(({ code, label, detail }) => ({
      columns: [
        { width: 32, text: code, fontSize: 24, bold: true, color: colors.accent },
        { width: 135, text: label, fontSize: 17, bold: true },
        { width: '*', text: detail, fontSize: 17 },
      ],
      margin: [0, 2, 0, 9],
    }));
  }
  return diagram.tracks.map(({ nodes }) => ({
    table: { widths: nodes.map(() => '*'), body: [
      nodes.map((node, index) => ({
        stack: [
          text(index + 1, 23, { bold: true, color: colors.accent, margin: [0, 0, 0, 4] }),
          text(typeof node === 'string' ? node : node.title, 17, { bold: true }),
          ...(node.detail ? [text(node.detail, 15)] : []),
        ],
        fillColor: colors.paper,
      })),
    ] },
    layout: {
      hLineWidth: () => 0,
      vLineWidth: i => i === 0 || i === nodes.length ? 0 : 4,
      vLineColor: () => page,
      paddingLeft: () => 12,
      paddingRight: () => 10,
      paddingTop: () => 10,
      paddingBottom: () => 12,
    },
  }));
}

function conceptGallery(concepts, title, colors, art) {
  const pair = concepts.map(concept => ({
    width: '*',
    stack: [
      text(concept.title, 16, { bold: true, color: colors.accent }),
      {
        columns: [
          image(art.bike(concept.variant, colors), [97, 44], { width: 97 }),
          text(concept.principle, 14, { width: '*' }),
        ],
        columnGap: 8,
      },
      text(concept.open, 13, { color: muted, italics: true }),
    ],
  }));
  return [
    heading(title, colors.accent, 18),
    ...[pair.slice(0, 2), pair.slice(2)].map(columns =>
      ({ columns, columnGap: 18, margin: [0, 0, 0, 7] })),
  ];
}

function methodPage(step, index, demo, method, art) {
  const { labels, presentation, steps } = demo;
  const { story, diagram } = step;
  const colors = palette[method.category];
  const next = steps[index + 1];
  const chapters = demo.stepCount.replace('{current}', index + 1).replace('{total}', steps.length);
  const dense = Boolean(step.concepts || ['requirements-development', 'pugh-matrix'].includes(step.method));
  const sensitivity = step.method === 'pugh-matrix';
  const summary = step.presentation ?? {};
  const output = block(labels.output, step.output, colors.accent, 16);
  const learning = block(labels.learning, step.learning, colors.accent, 16);
  const nextQuestion = block(next ? labels.next : labels.investigate, next?.story.headline ?? story.notebook.investigate, colors.accent, 16);
  const header = [
    text(demo.phases[story.phase].toLocaleUpperCase() + '  /  ' + chapters, 15, { bold: true, color: colors.accent, margin: [0, 0, 0, 6] }),
    heading(story.headline, petrol, 37),
    text(method.title, 22, { bold: true, margin: [0, 0, 0, 9] }),
  ];
  return {
    pageBreak: 'before',
    stack: [
      { columns: [
        { width: '*', stack: header },
        ...(story.pose ? [image(art.oscar(story.pose), [64, 72], { width: 70, alignment: 'right' })] : []),
      ], columnGap: 18 },
      rule(colors.accent, 11),
      {
        columns: [
          {
            width: dense ? 400 : 355,
            stack: [
              ...block(labels.situation, summary.situation ?? step.situation, colors.accent),
              ...block(labels.question, step.question, colors.accent),
              ...block(presentation.why, summary.reasoning ?? story.reasoning, colors.accent),
              ...(step.method === 'pairwise-comparison-chart' ?
                block(labels.assume, story.notebook.assume, colors.accent, 16) : []),
              ...(dense ? [...output, ...(sensitivity ? [] : learning), ...nextQuestion] : []),
            ],
          },
          {
            width: '*',
            stack: [
              heading(diagram.title, colors.accent),
              text(summary.action ?? step.action, 17, { margin: [0, 0, 0, 7] }),
              ...diagramBody(diagram, colors, step.method),
              text(diagram.caption, 13, { italics: true, color: muted, margin: [0, 6, 0, 8] }),
              ...(step.concepts ? conceptGallery(step.concepts, labels.concepts, colors, art) : []),
              ...(step.art && ['flow', 'classification'].includes(diagram.type) ?
                [image(art.bike(step.art.variant, colors), [195, 88], { alignment: 'center' })] : []),
              ...(sensitivity ? learning : []),
              ...(!dense ? output : []),
            ],
          },
        ],
        columnGap: 30,
      },
      ...(!dense ? [rule(colors.ink, 7), { columns: [
        { width: '*', stack: learning },
        { width: 355, stack: nextQuestion },
      ], columnGap: 30 }] : []),
    ],
  };
}

export function buildOscarPresentation({ demo, methods }, art) {
  const colors = palette['Define functions'];
  return {
    pageSize: oscarPageSize,
    pageMargins: [margin, 42, margin, 48],
    defaultStyle: { font: 'Roboto', color: ink, lineHeight: 1.05 },
    info: { title: demo.title + ' – ' + demo.caseTitle, author: brand },
    background: { canvas: [
      { type: 'rect', x: 0, y: 0, w: 1280, h: 720, color: page },
      { type: 'rect', x: 0, y: 0, w: 1280, h: 8, color: petrol },
    ] },
    footer: (current, total) => ({
      margin: [margin, 6, margin, 0],
      columns: [
        text(brand, 12, { color: muted }),
        text(current + ' / ' + total, 12, { alignment: 'right', color: muted }),
      ],
    }),
    content: [
      {
        margin: [0, 108, 0, 0],
        columns: [
          { width: '*', stack: [
            text(brand.toUpperCase(), 17, { bold: true, color: colors.accent, margin: [0, 0, 0, 16] }),
            heading(demo.title, petrol, 62),
            text(demo.caseTitle, 36, { bold: true, margin: [0, 4, 0, 18] }),
            text(demo.guidance, 25, { color: muted }),
            text(Object.values(demo.phases).join('  ·  '), 17, { bold: true, color: colors.accent, margin: [0, 26, 0, 0] }),
          ] },
          { width: 330, stack: [
            image(art.oscar('welcome'), [195, 220], { alignment: 'center' }),
            image(art.bike('scenario', colors), [285, 128], { alignment: 'center', margin: [0, 14, 0, 0] }),
          ] },
        ],
        columnGap: 65,
      },
      {
        pageBreak: 'before',
        stack: [
          heading(demo.intro.heading, petrol, 42),
          rule(colors.accent, 26),
          {
            columns: [
              { width: '*', stack: [
                text(demo.intro.setup, 24),
                text(demo.intro.brief, 30, { bold: true, color: petrol, margin: [0, 26, 0, 24] }),
                text(demo.intro.pause, 24),
                text(demo.orientation, 19, { color: muted, margin: [0, 26, 0, 0] }),
              ] },
              { width: 255, stack: [image(art.oscar('think'), [180, 202], { alignment: 'center' })] },
            ],
            columnGap: 60,
          },
        ],
      },
      ...demo.steps.map((step, index) =>
        methodPage(step, index, demo, methods.find(method => method.id === step.method), art)),
      {
        pageBreak: 'before',
        stack: [
          heading(demo.ending.heading, petrol, 42),
          rule(colors.accent, 26),
          {
            columns: [
              { width: '*', stack: [
                text(demo.ending.summary, 23, { margin: [0, 0, 0, 16] }),
                text(demo.ending.decision, 23, { margin: [0, 0, 0, 22] }),
                text(demo.ending.reflection, 25, { color: petrol, bold: true, italics: true }),
              ] },
              { width: 235, stack: [
                image(art.oscar('reflect'), [158, 177], { alignment: 'center' }),
                image(art.bike('platform', colors), [220, 100], { alignment: 'center', margin: [0, 12, 0, 0] }),
              ] },
            ],
            columnGap: 52,
          },
        ],
      },
    ],
  };
}

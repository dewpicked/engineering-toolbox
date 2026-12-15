import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import pdfMake from 'pdfmake/build/pdfmake.js';
import fonts from 'pdfmake/build/vfs_fonts.js';
import { getLocale } from '../src/locales.js';
import { buildOscarPresentation, oscarPageSize, oscarPdfFilename, oscarTrainingSlides, trainingMono } from '../src/presentation.js';
import { buildSarahPresentation, sarahPdfFilename } from '../src/sarah/presentation.js';

pdfMake.addVirtualFileSystem(fonts);
pdfMake.addVirtualFileSystem({ [trainingMono]: readFileSync(new URL('../src/pdf/SourceCodePro-Regular.ttf', import.meta.url)).toString('base64') });
pdfMake.addFonts({ TrainingMono: { normal: trainingMono } });

// Keep the production aspect ratios so the pagination test covers the same layout.
const art = {
  oscar: () => '<svg viewBox="0 0 180 202"><path d="M5 5h20v20z"/></svg>',
  bike: () => '<svg viewBox="10 43 500 194"><path d="M20 70h20v20z"/></svg>',
  principle: figure => {
    const size = figure.kind.startsWith('timeline-') ? '464 187' : figure.kind === 'tradeoff' ? '480 266' : '360 128';
    return `<svg viewBox="0 0 ${size}"><path d="M5 5h20v20z"/></svg>`;
  },
};

const svg = viewBox => `<svg viewBox="${viewBox}"><path d="M5 5h20v20z"/></svg>`;
const sarahArt = {
  sarah: art.oscar,
  trolley: (_, folded) => svg(folded ? '30 99 125 71' : '28 23 130 147'),
  principle: art.principle,
  bounds: () => svg('0 0 342 140'),
  tradeoff: () => svg('0 0 326 207'),
  region: () => svg('0 0 326 227'),
};

for (const language of ['en', 'sv']) {
  test(`Sarah’s ${language} export fits its widescreen slides without continuation pages`, async () => {
    const definition = buildSarahPresentation(getLocale(language), sarahArt);
    const pdf = (await pdfMake.createPdf(definition).getBuffer()).toString('latin1');
    assert.equal([...pdf.matchAll(/\/Type \/Page\b/g)].length, definition.content.length);
    assert.equal([...pdf.matchAll(/\/MediaBox \[0 0 1280 720\]/g)].length, definition.content.length);
    assert.match(definition.info.title, /Set-Based Sarah/);
    assert.equal(sarahPdfFilename(language), 'Engineering-Toolbox-Set-Based-Sarah-' + language.toUpperCase() + '.pdf');
  });
}

for (const language of ['en', 'sv']) {
  test(`the ${language} training PDF renders exactly one widescreen page per teaching slide`, async () => {
    const locale = getLocale(language);
    const slides = oscarTrainingSlides(locale);
    const definition = buildOscarPresentation(locale, art);
    const pageCount = slides.length;
    assert.equal(definition.content.length, pageCount);
    assert.ok(definition.content.slice(1).every(page => page.pageBreak === 'before'));
    assert.equal(oscarPageSize.width * 9, oscarPageSize.height * 16);
    assert.match(oscarPdfFilename(locale.language), new RegExp(`-${language.toUpperCase()}\\.pdf$`));
    const pdf = (await pdfMake.createPdf(definition).getBuffer()).toString('latin1');
    assert.equal([...pdf.matchAll(/\/Type \/Page\b/g)].length, pageCount);
    assert.equal([...pdf.matchAll(/\/MediaBox \[0 0 1280 720\]/g)].length, pageCount);
  });
}

test('both training editions follow the demo order, keep analysis data and reveal exercise answers later', () => {
  const en = oscarTrainingSlides(getLocale('en'));
  const sv = oscarTrainingSlides(getLocale('sv'));
  const signature = slides => slides.map(({ type, methodId }) => [type, methodId]);
  assert.deepEqual(signature(en), signature(sv));
  assert.ok(en.length >= 25 && en.length <= 35);
  assert.equal(en.filter(slide => slide.type === 'notebook').length, 2);
  assert.deepEqual(en.filter(slide => slide.principle === 'Set-Based Design').map(slide => slide.type),
    ['principle-compare', 'principle-ranges', 'principle-evidence']);
  const firstConceptSlide = en.findIndex(slide => slide.type === 'concepts');
  const firstDecisionSlide = en.findIndex(slide => slide.methodId === 'pugh-matrix');
  assert.ok(en.findIndex(slide => slide.type === 'principle-compare' && slide.principle === 'Set-Based Design') < firstConceptSlide);
  assert.ok(en.findIndex(slide => slide.type === 'principle-ranges') > firstConceptSlide);
  assert.ok(en.findIndex(slide => slide.type === 'principle-evidence') < firstDecisionSlide);
  for (const language of ['en', 'sv']) {
    const locale = getLocale(language);
    const slides = oscarTrainingSlides(locale);
    const methodsInOrder = slides.map(slide => slide.methodId)
      .filter((method, index, list) => method && method !== list[index - 1]);
    assert.deepEqual(methodsInOrder,
      locale.demo.steps.map(step => step.method));
    const chapterSizes = new Set();
    for (const step of locale.demo.steps) {
      const chapter = slides.filter(slide => slide.methodId === step.method);
      chapterSizes.add(chapter.length);
      const discussion = chapter.findIndex(slide => slide.type === 'discussion');
      const exhibit = chapter.findIndex(slide => slide.type === 'exhibit');
      assert.ok(exhibit >= 0);
      if (discussion !== -1) {
        assert.ok(discussion < exhibit);
        assert.equal(chapter[discussion].diagram, undefined);
      }
      if (step.diagram.type === 'table') {
        assert.deepEqual(chapter.filter(slide => slide.type === 'exhibit').flatMap(slide => slide.diagram.rows), step.diagram.rows);
      }
      if (step.concepts) {
        assert.deepEqual(chapter.filter(slide => slide.type === 'concepts').flatMap(slide => slide.concepts), step.concepts);
      }
    }
    assert.ok(chapterSizes.size > 1);
  }
});

test('both Oscar PDFs integrate the Concurrent Engineering slides into the relevant chapters', () => {
  for (const language of ['en', 'sv']) {
    const slides = oscarTrainingSlides(getLocale(language));
    const concurrent = slides.filter(slide => slide.principle === 'Concurrent Engineering');
    assert.deepEqual(concurrent.map(slide => [slide.type, slide.methodId]), [
      ['principle-compare', 'requirements-development'],
      ['principle-collaboration', 'value-engineering'],
    ]);
    assert.deepEqual(concurrent[0].figures.map(figure => figure.kind), ['timeline-sequential', 'timeline-concurrent']);
    assert.equal(concurrent[1].roles.length, 3);
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import pdfMake from 'pdfmake/build/pdfmake.js';
import fonts from 'pdfmake/build/vfs_fonts.js';
import { getLocale } from '../src/locales.js';
import { buildOscarPresentation, oscarPageSize, oscarPdfFilename, oscarTrainingSlides } from '../src/presentation.js';

pdfMake.addVirtualFileSystem(fonts);

// Keep the production aspect ratios so the pagination test covers the same layout.
const art = {
  oscar: () => '<svg viewBox="0 0 180 202"><path d="M5 5h20v20z"/></svg>',
  bike: () => '<svg viewBox="0 0 250 112"><path d="M5 5h20v20z"/></svg>',
};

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
  const signature = slides => slides.map(({ type, style, phaseIndex, methodId }) => [type, style, phaseIndex, methodId]);
  assert.deepEqual(signature(en), signature(sv));
  assert.equal(en.filter(slide => slide.type === 'phase').length, 6);
  assert.ok(en.some(slide => slide.type === 'notebook'));
  for (const language of ['en', 'sv']) {
    const locale = getLocale(language);
    const slides = oscarTrainingSlides(locale);
    assert.deepEqual(slides.filter(slide => slide.style === 'challenge').map(slide => slide.methodId),
      locale.demo.steps.map(step => step.method));
    const chapterSizes = new Set();
    for (const step of locale.demo.steps) {
      const chapter = slides.filter(slide => slide.methodId === step.method);
      chapterSizes.add(chapter.length);
      const discussion = chapter.findIndex(slide => slide.type === 'discussion');
      const exhibit = chapter.findIndex(slide => slide.type === 'exhibit');
      const discovery = chapter.findIndex(slide => slide.type === 'discovery');
      assert.ok(exhibit > 0 && discovery > exhibit);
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

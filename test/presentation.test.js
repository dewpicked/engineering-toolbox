import assert from 'node:assert/strict';
import test from 'node:test';
import pdfMake from 'pdfmake/build/pdfmake.js';
import fonts from 'pdfmake/build/vfs_fonts.js';
import { getLocale } from '../src/locales.js';
import { buildOscarPresentation, oscarPageSize, oscarPdfFilename } from '../src/presentation.js';

pdfMake.addVirtualFileSystem(fonts);

// Keep the production aspect ratios so the pagination test covers the same layout.
const art = {
  oscar: () => '<svg viewBox="0 0 180 202"><path d="M5 5h20v20z"/></svg>',
  bike: () => '<svg viewBox="0 0 250 112"><path d="M5 5h20v20z"/></svg>',
};

for (const language of ['en', 'sv']) {
  test(`the ${language} Oscar PDF has exactly one widescreen page per chapter`, async () => {
    const locale = getLocale(language);
    const definition = buildOscarPresentation(locale, art);
    const pageCount = locale.demo.steps.length + 3;
    assert.equal(definition.content.length, pageCount);
    assert.ok(definition.content.slice(1).every(page => page.pageBreak === 'before'));
    assert.equal(oscarPageSize.width * 9, oscarPageSize.height * 16);
    assert.match(oscarPdfFilename(locale.language), new RegExp(`-${language.toUpperCase()}\\.pdf$`));
    const pdf = (await pdfMake.createPdf(definition).getBuffer()).toString('latin1');
    assert.equal([...pdf.matchAll(/\/Type \/Page\b/g)].length, pageCount);
    assert.equal([...pdf.matchAll(/\/MediaBox \[0 0 1280 720\]/g)].length, pageCount);
  });
}

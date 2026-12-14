import { renderToStaticMarkup } from 'react-dom/server';
import pdfMake from 'pdfmake/build/pdfmake.js';
import fonts from 'pdfmake/build/vfs_fonts.js';
import BikeCarrierSketch from './components/BikeCarrierSketch.jsx';
import Oscar from './components/Oscar.jsx';
import PrincipleDiagram from './components/PrincipleDiagram.jsx';
import { buildOscarPresentation, oscarPdfFilename } from './presentation.js';

pdfMake.addVirtualFileSystem(fonts);

const art = {
  oscar: pose => renderToStaticMarkup(<Oscar pose={pose} />),
  principle: figure => renderToStaticMarkup(<PrincipleDiagram kind={figure.kind} labels={figure.labels} />),
  bike(variant, colors) {
    return renderToStaticMarkup(<BikeCarrierSketch variant={variant} />)
      .replaceAll('currentColor', colors.ink)
      .replaceAll('var(--sketch-accent)', colors.accent)
      .replaceAll('var(--sketch-paper)', colors.paper)
      .replaceAll('var(--surface)', '#ffffff');
  },
};

export function createOscarPdf(locale) {
  return pdfMake.createPdf(buildOscarPresentation(locale, art));
}

export function downloadOscarPdf(locale) {
  return createOscarPdf(locale).download(oscarPdfFilename(locale.language));
}

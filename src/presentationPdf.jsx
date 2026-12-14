import { renderToStaticMarkup } from 'react-dom/server';
import pdfMake from 'pdfmake/build/pdfmake.js';
import fonts from 'pdfmake/build/vfs_fonts.js';
import CarrierDrawing from './components/CarrierDrawing.jsx';
import mono from './pdf/SourceCodePro-Regular.ttf?inline';
import Oscar from './components/Oscar.jsx';
import PrincipleDiagram from './components/PrincipleDiagram.jsx';
import { buildOscarPresentation, oscarPdfFilename, trainingMono } from './presentation.js';

pdfMake.addVirtualFileSystem(fonts);
pdfMake.addVirtualFileSystem({ [trainingMono]: mono.split(',')[1] });
pdfMake.addFonts({ TrainingMono: { normal: trainingMono } });

const art = {
  oscar: pose => renderToStaticMarkup(<Oscar pose={pose} />),
  principle: figure => renderToStaticMarkup(<PrincipleDiagram kind={figure.kind} labels={figure.labels} constructionLines />),
  bike(variant, colors, labels) {
    return renderToStaticMarkup(<CarrierDrawing variant={variant} colors={colors} labels={labels} />);
  },
};

export function createOscarPdf(locale) {
  return pdfMake.createPdf(buildOscarPresentation(locale, art));
}

export function downloadOscarPdf(locale) {
  return createOscarPdf(locale).download(oscarPdfFilename(locale.language));
}

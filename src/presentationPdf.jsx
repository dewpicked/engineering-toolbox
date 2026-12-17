import logo from './assets/pd-toolbox-logo-c.svg?raw';
import { renderToStaticMarkup } from 'react-dom/server';
import { createTrainingPdf } from './pdf/trainingPdf.js';
import CarrierDrawing from './components/CarrierDrawing.jsx';
import Oscar from './components/Oscar.jsx';
import PrincipleDiagram from './components/PrincipleDiagram.jsx';
import { buildOscarPresentation, oscarPdfFilename } from './presentation.js';

const art = {
  logo,
  oscar: pose => renderToStaticMarkup(<Oscar pose={pose} />),
  principle: figure => renderToStaticMarkup(<PrincipleDiagram kind={figure.kind} labels={figure.labels} constructionLines />),
  bike(variant, colors, labels) {
    return renderToStaticMarkup(<CarrierDrawing variant={variant} colors={colors} labels={labels} />);
  },
};

export function createOscarPdf(locale) {
  return createTrainingPdf(buildOscarPresentation(locale, art));
}

export function downloadOscarPdf(locale) {
  return createOscarPdf(locale).download(oscarPdfFilename(locale.language));
}

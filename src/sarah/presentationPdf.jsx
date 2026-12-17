import logo from '../assets/pd-toolbox-logo-c.svg?raw';
import { renderToStaticMarkup } from 'react-dom/server';
import { createTrainingPdf } from '../pdf/trainingPdf.js';
import PrincipleDiagram from '../components/PrincipleDiagram.jsx';
import { BoundsMap, Region, Tradeoff } from './Diagrams.jsx';
import { SarahPortrait, TrolleyDrawing } from './Illustrations.jsx';
import { buildSarahPresentation, sarahPdfFilename } from './presentation.js';

const art = {
  logo,
  sarah: pose => renderToStaticMarkup(<SarahPortrait pose={pose} />),
  trolley: (family, folded) => renderToStaticMarkup(<TrolleyDrawing family={family} folded={folded} />),
  principle: figure => renderToStaticMarkup(<PrincipleDiagram kind={figure.kind} labels={figure.labels} constructionLines />),
  bounds: axes => renderToStaticMarkup(<BoundsMap axisLabels={axes} />),
  tradeoff: (kind, axis, label) => renderToStaticMarkup(<Tradeoff kind={kind} axis={axis} label={label} />),
  region: (kind, axes) => renderToStaticMarkup(<Region kind={kind} axes={axes} />),
};

export function createSarahPdf(locale) {
  return createTrainingPdf(buildSarahPresentation(locale, art));
}

export function downloadSarahPdf(locale) {
  return createSarahPdf(locale).download(sarahPdfFilename(locale.language));
}

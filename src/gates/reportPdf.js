import { createTrainingPdf } from '../pdf/trainingPdf.js';
import { buildGateReport } from './report.js';

export function downloadGateReport(assessment, language) {
  return createTrainingPdf(buildGateReport(assessment, language)).download('engineering-toolbox-gate-report-' + language + '.pdf');
}

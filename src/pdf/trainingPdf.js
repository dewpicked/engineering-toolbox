import pdfMake from 'pdfmake/build/pdfmake.js';
import fonts from 'pdfmake/build/vfs_fonts.js';
import mono from './SourceCodePro-Regular.ttf?inline';
import { trainingMono } from '../presentation.js';

pdfMake.addVirtualFileSystem(fonts);
pdfMake.addVirtualFileSystem({ [trainingMono]: mono.split(',')[1] });
pdfMake.addFonts({ TrainingMono: { normal: trainingMono } });

export function createTrainingPdf(document) {
  return pdfMake.createPdf(document);
}

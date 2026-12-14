import { useLocale } from '../LocaleContext.js';
import CarrierDrawing from './CarrierDrawing.jsx';

const webColors = { accent: 'var(--sketch-accent)', paper: 'var(--sketch-paper)' };

export default function BikeCarrierSketch({ variant = 'scenario', label, compact = false }) {
  const { text } = useLocale();
  return <CarrierDrawing variant={variant} colors={webColors} labels={text.carrierSketch} web compact={compact} label={label} />;
}

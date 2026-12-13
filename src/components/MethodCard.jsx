import { methodUrl } from '../catalog.js';
import TechnicalSketch from './TechnicalSketch.jsx';
import { useLocale } from '../LocaleContext.js';

export default function MethodCard({ method, reason, from, heading: Heading = 'h3', featured = false }) {
  const { text } = useLocale();
  return <a className={featured ? 'method-card featured-method' : 'method-card'} href={methodUrl(method.id, from)} data-category={method.category}>
    <span className="sketch-tile method-illustration"><TechnicalSketch name={method.id} /></span>
    <div className="method-card-copy">
      <Heading>{method.title}<span aria-hidden="true">→</span></Heading>
      {!reason && <span className="method-category">{text.categories[method.category] ?? method.category}</span>}
      <p>{reason ?? method.purpose}</p>
    </div>
  </a>;
}

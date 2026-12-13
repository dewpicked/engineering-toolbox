import { methodUrl } from '../catalog.js';
import { useLocale } from '../LocaleContext.js';

export default function MethodCard({ method, reason, from, heading: Heading = 'h3', featured = false }) {
  const { text } = useLocale();
  return <a className={featured ? 'method-card featured-method' : 'method-card'} href={methodUrl(method.id, from)}>
    <Heading>{method.title}<span aria-hidden="true">→</span></Heading>
    {!reason && <span className="method-category">{text.categories[method.category] ?? method.category}</span>}
    <p>{reason ?? method.purpose}</p>
  </a>;
}

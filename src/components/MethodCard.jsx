import { useLocale } from '../LocaleContext.js';

export default function MethodCard({ method, reason }) {
  const { text } = useLocale();
  return <a className="method-card" href={'/methods/' + method.id}>
    <span className="eyebrow">{text.categories[method.category] ?? method.category}</span>
    <h3>{method.title}<span aria-hidden="true">↗</span></h3>
    <p>{reason ?? method.purpose}</p>
  </a>;
}

export default function MethodCard({ method, reason }) {
  return <a className="method-card" href={'/methods/' + method.id}>
    <span className="eyebrow">{method.category}</span>
    <h3>{method.title}<span aria-hidden="true">↗</span></h3>
    <p>{reason ?? method.purpose}</p>
  </a>;
}

export default function FixtureLayouts({ diagram }) {
  return <figure className="method-diagram fixture-layouts" aria-labelledby="demo-layouts-title">
    <h4 id="demo-layouts-title">{diagram.title}</h4>
    <div className="fixture-layout-grid">
      {diagram.layouts.map(({ position, label, detail }) => <div key={position} className="fixture-layout">
        <strong>{label}</strong>
        <div className={'fixture-plan fixture-plan-' + position} aria-hidden="true">
          <span className="fixture-base" />
          <span className="fixture-workpiece" />
          <span className="fixture-locator" />
          <span className="fixture-hold" />
          <span className="fixture-probe">←</span>
        </div>
        <p>{detail}</p>
      </div>)}
    </div>
    <figcaption>{diagram.caption}</figcaption>
  </figure>;
}

import { useLocale } from '../LocaleContext.js';

function Flow({ tracks, direction, boundary }) {
  const { text: { diagram } } = useLocale();
  return <div className={boundary ? 'diagram-tracks diagram-boundary' : 'diagram-tracks'}>
    {direction === 'both' && <div className="diagram-direction"><span>← {diagram.why}</span><span>{diagram.how} →</span></div>}
    {tracks.map(({ label, nodes }, trackIndex) => <div key={label ?? trackIndex}>
      {label && <p className="diagram-track-label">{label}</p>}
      <ol className="diagram-flow">
        {nodes.map((node, index) => {
          const { title, detail, emphasis, branch } = typeof node === 'string' ? { title: node } : node;
          return <li key={title}>
            {index > 0 && <span className="diagram-arrow" aria-hidden="true">
              {direction === 'both' ? '↔' : '→'}
            </span>}
            <div className="diagram-stage">
              <div className={emphasis ? 'diagram-node diagram-emphasis' : 'diagram-node'}>
                <strong>{title}</strong>
                {detail && <span>{detail}</span>}
              </div>
              {branch && <div className="diagram-branch">
                <span aria-hidden="true">↓</span>
                <span className="diagram-node"><strong>{branch}</strong></span>
              </div>}
            </div>
          </li>;
        })}
      </ol>
    </div>)}
  </div>;
}

function DiagramTable({ columns, rows, title }) {
  const { text: { diagram } } = useLocale();
  return <div className="diagram-table-wrap" tabIndex={0} role="region" aria-label={title + ', ' + diagram.table}>
    <table className="diagram-table">
      <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
      <tbody>{rows.map(([label, ...cells]) => <tr key={label}>
        <th scope="row">{label}</th>
        {cells.map((cell, index) => {
          const { text, selected } = typeof cell === 'string' ? { text: cell } : cell;
          return <td key={columns[index + 1]} className={selected ? 'diagram-selected' : undefined}>
            {selected && <span aria-label={diagram.highlighted}>✓ </span>}{text}
          </td>;
        })}
      </tr>)}</tbody>
    </table>
  </div>;
}

const clampActuators = {
  above: { x: 17, y: 7, link: 'M24 19v13' },
  beside: { x: 44, y: 29, link: 'M44 35H29' },
  within: { x: 17, y: 29, link: 'M24 41v6' },
};

function ClampLayouts({ layouts }) {
  const { text: { diagram } } = useLocale();
  return <div className="diagram-layouts">
    {layouts.map(({ label, position }) => {
      const { x, y, link } = clampActuators[position];
      return <div className="diagram-layout" key={position}>
        <strong>{label}</strong>
        <svg className="clamp-sketch" width="62" height="56" viewBox="0 0 62 56" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 52h55M24 3v49" stroke="var(--sketch-ink)" opacity=".48" strokeDasharray="3 2" />
          <path d="M11 22h26l5 4v22H6V26zM6 45h36m-33 0 3 3m4-3 3 3m4-3 3 3m4-3 3 3" fill="var(--sketch-paper)" stroke="var(--sketch-ink)" />
          <path d={link} stroke="var(--sketch-ink)" strokeWidth="1.5" />
          <rect x={x} y={y} width="14" height="12" rx="1.5" fill="var(--blue)" />
          <path d={`M${x + 3} ${y + 3}h8`} stroke="var(--surface)" opacity=".65" />
        </svg>
      </div>;
    })}
    <p className="diagram-legend"><span>■ {diagram.actuator}</span><span>▭ {diagram.jaw}</span></p>
  </div>;
}

export function ClassificationPanels({ panels }) {
  return <dl className="classification-panels">
    {panels.map(({ code, label, question, detail }) => <div key={code}>
      <dt><span>{code}</span> {label}</dt>
      <dd>{question && <strong>{question}</strong>}{detail}</dd>
    </div>)}
  </dl>;
}

export default function MethodDiagram({ diagram, methodId, headingLevel: Heading = 'h3' }) {
  const titleId = methodId + '-diagram';
  return <figure className="method-diagram" aria-labelledby={titleId}>
    <Heading id={titleId}>{diagram.title}</Heading>
    {diagram.type === 'table' ? <DiagramTable {...diagram} /> :
      diagram.type === 'classification' ? <ClassificationPanels panels={diagram.panels} /> :
      diagram.type === 'layouts' ? <ClampLayouts layouts={diagram.layouts} /> :
        <Flow tracks={diagram.tracks} direction={diagram.direction} boundary={diagram.type === 'box'} />}
    <figcaption>{diagram.caption}</figcaption>
  </figure>;
}

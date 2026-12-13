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

function ClampLayouts({ layouts }) {
  const { text: { diagram } } = useLocale();
  return <div className="diagram-layouts">
    {layouts.map(({ label, position }) => <div className="diagram-layout" key={position}>
      <strong>{label}</strong>
      <div className={'clamp-sketch clamp-' + position} aria-hidden="true">
        <span className="clamp-jaw" /><span className="clamp-actuator" />
      </div>
    </div>)}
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

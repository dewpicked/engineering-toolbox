import { Fragment } from 'react';

function Arrow({ direction = 'right' }) {
  const shape = direction === 'both' ? 'M3 8h21m-4-4 4 4-4 4M7 4 3 8l4 4' : 'M3 8h21m-5-5 5 5-5 5';
  return <svg className="pam-diagram-arrow" data-direction={direction} viewBox="0 0 28 16" aria-hidden="true" focusable="false">
    <path d={shape} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function Node({ label, detail, tone }) {
  return <div className="pam-diagram-node" data-tone={tone}>
    <strong>{label}</strong>
    {detail && <span>{detail}</span>}
  </div>;
}

function Flow({ nodes, relation = 'right', stack = false }) {
  return <div className="pam-diagram-flow" data-stack={stack || undefined}>
    {nodes.map(([label, detail], index) => <Fragment key={label}>
      {index > 0 && <Arrow direction={relation} />}
      <Node label={label} detail={detail} tone={index % 3} />
    </Fragment>)}
  </div>;
}

function Converge({ sources, result }) {
  return <>
    <div className="pam-diagram-inputs">
      {sources.map(([label, detail], index) => <Node key={label} {...{ label, detail }} tone={index % 3} />)}
    </div>
    <div className="pam-diagram-join" aria-hidden="true"><Arrow direction="down" /></div>
    <div className="pam-diagram-target"><Node label={result[0]} detail={result[1]} tone={0} /></div>
  </>;
}

function ParallelTracks({ labels: [requirements, solutions, risks, share, review, iterate] }) {
  return <>
    <Flow nodes={[[requirements], [solutions], [risks]]} relation="both" />
    <div className="pam-diagram-join" aria-hidden="true"><Arrow direction="down" /></div>
    <Flow nodes={[[share], [review], [iterate]]} stack />
  </>;
}

function LeakyGate({ labels: [investigate, continueWork, gate, openIssue, restricted, review] }) {
  return <>
    <div className="pam-diagram-gate">
      <Node label={gate} tone={1} />
      <div className="pam-diagram-overlap">
        <Node label={investigate} tone={0} />
        <Arrow />
        <Node label={continueWork} tone={0} />
      </div>
      <div className="pam-diagram-carry"><strong>{openIssue}</strong><Arrow /></div>
    </div>
    <div className="pam-diagram-limit">
      <Node label={restricted} tone={2} /><Arrow /><Node label={review} tone={1} />
    </div>
  </>;
}

export default function PamDiagram({ chapter, title, labels: [a, b, c, d, e, f] }) {
  const pairs = [[a, b], [c, d], [e, f]];
  let content;
  switch (chapter) {
    case 'mandate':
    case 'knowledge':
      content = <Converge sources={[[a], [b], [c], [d], [e]]} result={[f]} />;
      break;
    case 'parallel-tracks':
      content = <ParallelTracks labels={[a, b, c, d, e, f]} />;
      break;
    case 'leaky-gate':
      content = <LeakyGate labels={[a, b, c, d, e, f]} />;
      break;
    case 'green':
      content = <div className="pam-diagram-comparison"><Node label={a} detail={[b, c].join(' · ')} tone={1} /><Node label={d} detail={[e, f].join(' · ')} tone={0} /></div>;
      break;
    case 'experiment':
      content = <Converge sources={[[e, f], [c, d]]} result={[a, b]} />;
      break;
    case 'checklist':
      content = <Converge sources={pairs.slice(0, 2)} result={pairs[2]} />;
      break;
    case 'decision':
      content = <Converge sources={[[a], [b], [d]]} result={[c, [e, f].join(' · ')]} />;
      break;
    case 'change':
      content = <Flow nodes={[[a, b], [c, d], [e, f]]} stack />;
      break;
    default:
      content = <Flow nodes={pairs} stack />;
  }
  return <figure className="pam-exhibit pam-diagram" aria-label={title}>{content}</figure>;
}

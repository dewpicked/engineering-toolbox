import { useState } from 'react';
import diagrams from '../content/diagrams.json';
import MethodDiagram from './MethodDiagram.jsx';

const sections = [
  ['purpose', 'Purpose'], ['when', 'When to use'], ['inputs', 'Required input'],
  ['steps', 'Step-by-step instructions'], ['example', 'Practical engineering example'],
  ['output', 'Expected output'], ['pitfalls', 'Common pitfalls'],
  ['prompt', 'Microsoft Copilot prompt'], ['references', 'References'],
];

function CopyPrompt({ prompt }) {
  const [message, setMessage] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setMessage('Copied to clipboard.');
    } catch {
      setMessage('Select the prompt text to copy it manually.');
    }
  }
  return <div className="prompt">
    <p>{prompt}</p>
    <button className="button secondary" onClick={copy}>Copy prompt</button>
    <span className="copy-status" role="status">{message}</span>
  </div>;
}

export default function MethodDetail({ method }) {
  return <>
    <a className="back" href="/methods">← Method Library</a>
    <header className="page-heading">
      <span className="eyebrow">{method.category}</span>
      <h1>{method.title}</h1>
    </header>
    <div className="detail-grid">
      <nav className="contents" aria-label="On this page">
        <h2>On this page</h2>
        {sections.map(([key, title]) => <a key={key} href={'#' + key}>{title}</a>)}
      </nav>
      <article className="method-detail">
        {sections.map(([key, title]) => {
          const value = method[key];
          const List = key === 'steps' ? 'ol' : 'ul';
          return <section className={key === 'example' ? 'example' : ''} id={key} key={key}>
            <h2>{title}</h2>
            {key === 'prompt' ? <CopyPrompt prompt={value} /> :
              Array.isArray(value) ? <List>{value.map(item => <li key={item}>{item}</li>)}</List> : <p>{value}</p>}
            {key === 'example' && diagrams[method.id] && <MethodDiagram diagram={diagrams[method.id]} methodId={method.id} />}
          </section>;
        })}
      </article>
    </div>
  </>;
}

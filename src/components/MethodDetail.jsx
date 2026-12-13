import { useState } from 'react';
import { useLocale } from '../LocaleContext.js';
import MethodDiagram from './MethodDiagram.jsx';

function CopyPrompt({ prompt }) {
  const { text } = useLocale();
  const [message, setMessage] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setMessage(text.copied);
    } catch {
      setMessage(text.copyError);
    }
  }
  return <div className="prompt">
    <p>{prompt}</p>
    <button className="button secondary" onClick={copy}>{text.copy}</button>
    <span className="copy-status" role="status">{message}</span>
  </div>;
}

export default function MethodDetail({ method }) {
  const { text, diagrams, methods } = useLocale();
  const related = methods.find(entry => entry.id === method.relatedMethod);
  const sections = Object.entries(text.sections).filter(([key]) => method[key]);
  return <>
    <a className="back" href="/methods">← {text.library}</a>
    <header className="page-heading">
      <span className="eyebrow">{text.categories[method.category] ?? method.category}</span>
      <h1>{method.title}</h1>
    </header>
    <div className="detail-grid">
      <nav className="contents" aria-label={text.contents}>
        <h2>{text.contents}</h2>
        {sections.map(([key, title]) => <a key={key} href={'#' + key}>{title}</a>)}
      </nav>
      <article className="method-detail">
        {sections.map(([key, title]) => {
          const value = method[key];
          const List = key === 'steps' ? 'ol' : 'ul';
          return <section className={key === 'example' ? 'example' : ''} id={key} key={key}>
            <h2>{title}</h2>
            {key === 'prompt' ? <CopyPrompt key={value} prompt={value} /> :
              Array.isArray(value) ? <List>{value.map(item => <li key={item}>{item}</li>)}</List> : <p>{value}</p>}
            {key === 'steps' && related && <p className="related-method">
              {text.relatedMethod} <a href={'/methods/' + related.id}>{related.title}</a>
            </p>}
            {key === 'example' && diagrams[method.id] && <MethodDiagram diagram={diagrams[method.id]} methodId={method.id} />}
          </section>;
        })}
      </article>
    </div>
  </>;
}

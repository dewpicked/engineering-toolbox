import { useEffect, useRef, useState } from 'react';
import { methodContext, methodUrl } from '../catalog.js';
import { useLocale } from '../LocaleContext.js';
import MethodDiagram from './MethodDiagram.jsx';

function MethodValue({ name, value }) {
  if (!Array.isArray(value)) return <p>{value}</p>;
  const List = name === 'steps' ? 'ol' : 'ul';
  return <List>{value.map(item => <li key={item}>{item}</li>)}</List>;
}

function CopyPrompt({ prompt }) {
  const { text } = useLocale();
  const [message, setMessage] = useState('');
  const preview = useRef(null);
  const placeholders = [...new Set(prompt.match(/\[[^\]]+\]/g) ?? [])];

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setMessage(text.copied);
    } catch {
      preview.current.open = true;
      setMessage(text.copyError);
    }
  }

  return <section className="prompt-section" id="prompt">
    <div className="prompt-heading">
      <h2>{text.sections.prompt}</h2>
      <button type="button" className="button" onClick={copy}>{text.copy}</button>
    </div>
    <details className="disclosure" ref={preview}>
      <summary>{text.promptPreview}</summary>
      <div className="disclosure-content">
        {placeholders.length > 0 && <>
          <p><strong>{text.promptInputs}</strong></p>
          <ul>{placeholders.map(value => <li key={value}>{value.slice(1, -1)}</li>)}</ul>
        </>}
        <p className="prompt-text">{prompt}</p>
      </div>
    </details>
    <p className="copy-status" role="status">{message}</p>
  </section>;
}

export default function MethodDetail({ method }) {
  const { text, diagrams, methods } = useLocale();
  const from = methodContext(location.search);
  const related = methods.find(entry => entry.id === method.relatedMethod);
  const diagram = diagrams[method.id];
  const article = useRef(null);
  const essentials = ['purpose', 'when', 'whenNot', 'output', 'inputs', 'steps'];
  const more = ['example', 'pitfalls', 'references'];

  useEffect(() => {
    function showAnchor() {
      const section = document.getElementById(location.hash.slice(1));
      if (!section || !article.current?.contains(section)) return;
      if (section instanceof HTMLDetailsElement) section.open = true;
      if (section.id === 'prompt') section.querySelector('details').open = true;
      section.scrollIntoView();
    }
    showAnchor();
    window.addEventListener('hashchange', showAnchor);
    return () => window.removeEventListener('hashchange', showAnchor);
  }, []);

  return <>
    <a className="back" href={from.href}>← {text[from.label]}</a>
    <header className="page-heading method-heading">
      <span className="eyebrow">{text.categories[method.category] ?? method.category}</span>
      <h1>{method.title}</h1>
    </header>
    <article className="method-detail" ref={article}>
      <nav className="method-jumps" aria-label={text.contents}>
        <a href="#steps">{text.sections.steps}</a>
        <a href="#example">{text.sections.example}</a>
        <a href="#prompt">{text.sections.prompt}</a>
      </nav>
      <div className="essentials">
        {essentials.filter(key => method[key]).map(key => <section id={key} key={key}>
          <h2>{text.sections[key]}</h2>
          <MethodValue name={key} value={method[key]} />
        </section>)}
      </div>
      {related && <p className="related-method">
        {text.relatedMethod} <a href={methodUrl(related.id, from.label === 'library' ? undefined : from.href)}>{related.title} <span aria-hidden="true">→</span></a>
      </p>}
      <CopyPrompt key={method.prompt} prompt={method.prompt} />
      <div className="method-extras">
        {more.filter(key => method[key]).map(key => <details className="disclosure" id={key} key={key}>
          <summary>{text.sections[key]}</summary>
          <div className="disclosure-content">
            <MethodValue name={key} value={method[key]} />
            {key === 'example' && diagram && <MethodDiagram diagram={diagram} methodId={method.id} />}
          </div>
        </details>)}
      </div>
    </article>
  </>;
}

import { useEffect, useRef, useState } from 'react';
import { methodContext, methodUrl } from '../catalog.js';
import { useLocale } from '../LocaleContext.js';
import TechnicalSketch from './TechnicalSketch.jsx';
import MethodDiagram, { ClassificationPanels } from './MethodDiagram.jsx';
import { RelatedPrinciple } from './Principles.jsx';

function MethodValue({ name, value }) {
  if (!Array.isArray(value)) return <p>{value}</p>;
  const List = name === 'steps' ? 'ol' : 'ul';
  return <List>{value.map(item => <li key={item}>{item}</li>)}</List>;
}

function CopyPrompt({ prompt }) {
  const { text } = useLocale();
  const [message, setMessage] = useState('');
  const placeholders = [...new Set(prompt.match(/\[[^\]]+\]/g) ?? [])];

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setMessage(text.copied);
    } catch {
      setMessage(text.copyError);
    }
  }

  return <section className="prompt-section" id="prompt">
    <div className="prompt-heading">
      <h2>{text.sections.prompt}</h2>
      <button type="button" className="button" onClick={copy}>{text.copy}</button>
    </div>
    {placeholders.length > 0 && <>
      <p><strong>{text.promptInputs}</strong></p>
      <ul>{placeholders.map(value => <li key={value}>{value.slice(1, -1)}</li>)}</ul>
    </>}
    <p className="prompt-text">{prompt}</p>
    <p className="copy-status" role="status">{message}</p>
  </section>;
}

export default function MethodDetail({ method }) {
  const { text, diagrams, methods, principles } = useLocale();
  const from = methodContext(location.search);
  const related = (method.relatedMethods ?? [method.relatedMethod])
    .map(id => methods.find(entry => entry.id === id)).filter(Boolean);
  const diagram = diagrams[method.id];
  const article = useRef(null);
  const essentials = ['purpose', 'when', 'whenNot', 'output', 'inputs', 'steps'];
  const more = ['example', 'pitfalls', 'prompt', 'references'];

  useEffect(() => {
    function showAnchor() {
      const section = document.getElementById(location.hash.slice(1));
      if (!section || !article.current?.contains(section)) return;
      section.scrollIntoView();
    }
    showAnchor();
    window.addEventListener('hashchange', showAnchor);
    return () => window.removeEventListener('hashchange', showAnchor);
  }, []);

  return <>
    <a className="back" href={from.href}>← {from.label === 'backPrinciple' ? principles.backArticle : text[from.label]}</a>
    <header className="page-heading method-heading" data-category={method.category}>
      <span className="sketch-tile"><TechnicalSketch name={method.id} /></span>
      <span className="eyebrow">{text.categories[method.category] ?? method.category}</span>
      <h1>{method.title}</h1>
    </header>
    <article className="method-detail" data-category={method.category} ref={article}>
      <nav className="method-jumps" aria-label={text.contents}>
        <a href="#steps">{text.sections.steps}</a>
        <a href="#example">{text.sections.example}</a>
        <a href="#prompt">{text.sections.prompt}</a>
      </nav>
      <div className="essentials">
        {essentials.filter(key => method[key]).map(key => <section id={key} key={key}>
          <h2>{text.sections[key]}</h2>
          <MethodValue name={key} value={method[key]} />
          {key === 'purpose' && diagram?.panels && <ClassificationPanels panels={diagram.panels} />}
        </section>)}
      </div>
      {related.length > 0 && <p className="related-method">
        {text.relatedMethod}{' '}
        {related.map((entry, index) => <span key={entry.id}>
          {index > 0 && ' · '}<a href={methodUrl(entry.id, from.label === 'library' ? undefined : from.href)}>{entry.title} <span aria-hidden="true">→</span></a>
        </span>)}
      </p>}
      <RelatedPrinciple methodId={method.id} />
      <div className="method-extras">
        {more.filter(key => method[key]).map(key => key === 'prompt'
          ? <CopyPrompt key={method.prompt} prompt={method.prompt} />
          : <section id={key} key={key}>
            <h2>{text.sections[key]}</h2>
            <MethodValue name={key} value={method[key]} />
            {key === 'example' && diagram && <MethodDiagram diagram={diagram} methodId={method.id} />}
          </section>)}
      </div>
    </article>
  </>;
}

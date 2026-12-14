import { useEffect } from 'react';
import { methodUrl, principleUrl } from '../catalog.js';
import { useLocale } from '../LocaleContext.js';
import PrincipleDiagram from './PrincipleDiagram.jsx';

function ComparisonSketch({ article }) {
  const figure = article.sections.find(section => section.id === 'comparison').figures[1];
  return <PrincipleDiagram kind={figure.kind} />;
}

export function PrinciplesHomeLink() {
  const { principles } = useLocale();
  return <p className="principles-home-link related-method">
    <a className="back" href={principleUrl()}>{principles.title} <span aria-hidden="true">→</span></a>
    <span>{principles.home}</span>
  </p>;
}

export function PrinciplesOverview() {
  const { principles, text } = useLocale();
  return <>
    <a className="back" href="/">← {text.home}</a>
    <header className="page-heading principles-heading">
      <h1>{principles.title}</h1>
      <p><strong>{principles.heading}</strong> {principles.intro}</p>
    </header>
    <div className="principles-list">
      {principles.articles.map(article => <a key={article.id} className="entry principle-entry" href={principleUrl(article.id)} data-category="Define functions">
        <div className="principle-entry-art"><ComparisonSketch article={article} /></div>
        <div>
          <h2>{article.title}<span aria-hidden="true">→</span></h2>
          <p className="principle-entry-tagline">{article.cardTagline ?? article.subtitle}</p>
          <p>{article.summary}</p>
          <p className="principle-meta">{article.readingTime}</p>
        </div>
      </a>)}
    </div>
  </>;
}

export function PrincipleArticle({ article }) {
  const { principles, methods, demo } = useLocale();
  const href = principleUrl(article.id);
  useEffect(() => {
    const target = document.getElementById(location.hash.slice(1));
    target?.scrollIntoView();
  }, [article.id]);
  const demoStep = demo.steps.findIndex(step => step.method === (article.caseMethod ?? 'morphological-matrix')) + 1;
  return <>
    <a className="back" href={principleUrl()}>← {principles.back}</a>
    <header className="page-heading principles-heading">
      <p className="eyebrow">{principles.title}</p>
      <h1>{article.title}</h1>
      <p>{article.subtitle}</p>
      <p className="principle-meta">{article.readingTime}</p>
    </header>
    <article className="principle-article">
      <h2>{article.introTitle}</h2>
      {article.intro.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      {article.sections.map(({ id, title, paragraphs, topics, figures, matrix, related }) => <section key={id} id={id} aria-labelledby={id + '-title'}>
        <h2 id={id + '-title'}>{title}</h2>
        {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        {topics?.map(topic => <div className="principle-topic" key={topic.title}>
          <h3>{topic.title}</h3>
          <p>{topic.paragraph}</p>
        </div>)}
        {figures && <div className="principle-figures">
          {figures.map(figure => <figure key={figure.kind} className="principle-figure" data-kind={figure.kind} data-category="Define functions">
            <h3>{figure.title}</h3>
            <PrincipleDiagram kind={figure.kind} labels={figure.labels} />
            <figcaption>{figure.caption}</figcaption>
          </figure>)}
        </div>}
        {matrix && <table className="principle-matrix" aria-labelledby={id + '-title'}>
          <thead><tr>{matrix.columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{matrix.rows.map(([heading, ...cells]) => <tr key={heading}>
            <th scope="row">{heading}</th>
            {cells.map(cell => <td key={cell}>{cell}</td>)}
          </tr>)}</tbody>
        </table>}
        {related && <p className="related-method"><a href={principleUrl(related.id) + '#' + related.anchor}>{related.text} →</a></p>}
        {id === 'oscar' && <p className="related-method"><a href={'/demo?step=' + demoStep}>{article.caseLink} →</a></p>}
      </section>)}
      <section aria-labelledby="principle-methods">
        <h2 id="principle-methods">{article.methodsTitle}</h2>
        <dl className="principle-methods">
          {article.methods.map(({ id, reason }) => <div key={id}>
            <dt><a href={methodUrl(id, href)}>{methods.find(method => method.id === id).title}</a></dt>
            <dd>{reason}</dd>
          </div>)}
        </dl>
      </section>
      <section aria-labelledby="principle-references">
        <h2 id="principle-references">{article.referenceTitle}</h2>
        <ul className="principle-references">
          {article.references.map(reference => <li key={reference.url}>
            {reference.authors} <a href={reference.url}><cite>{reference.title}</cite></a>. {reference.publication}
          </li>)}
        </ul>
      </section>
    </article>
  </>;
}

export function RelatedPrinciple({ methodId, demoContext = false }) {
  const { principles } = useLocale();
  const article = principles.articles.find(entry => demoContext ? entry.caseNotes[methodId] : entry.relatedMethods.includes(methodId));
  if (!article) return null;
  const note = demoContext ? article.caseNotes[methodId] : null;
  return <div className="related-method principle-related">
    {note && <><h4>{note.title}</h4><p>{note.body}</p></>}
    {!note && <span>{principles.title} · </span>}
    <a href={principleUrl(article.id)}>{note ? article.explore : article.title} <span aria-hidden="true">→</span></a>
  </div>;
}

import { useEffect, useRef, useState } from 'react';
import { methodUrl, principleUrl, sarahUrl } from '../catalog.js';
import { useLocale } from '../LocaleContext.js';
import PrincipleDiagram from '../components/PrincipleDiagram.jsx';
import { BoundsMap, Region, Tradeoff } from './Diagrams.jsx';
import { SarahPortrait, TrolleyDrawing } from './Illustrations.jsx';
import { caseText, intersectionRows } from './format.js';
import { trolley } from './case.js';
import { getSarahStory } from './story.js';
import PresentationDownload from '../components/PresentationDownload.jsx';
import './sarah.css';

function EvidenceTable({ data, headers, label, format }) {
  return <div className="diagram-table-wrap sarah-table" tabIndex={0} role="region" aria-label={label}>
    <table className="diagram-table">
      <thead><tr>{headers.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
      <tbody>{data.map(([row, ...cells]) => <tr key={row}>
        <th scope="row">{format(row)}</th>
        {cells.map((cell, index) => <td key={headers[index + 1]}>{format(cell)}</td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}

function StoryFigure({ title, caption, children }) {
  return <figure className="principle-figure sarah-figure">
    <h4>{title}</h4>
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

function Exhibit({ kind, story, principle, format, language }) {
  const f = story.figure;
  const table = (key, label = story.ui[19]) =>
    <EvidenceTable data={story.tables[key]} headers={story.headers[key]} label={label} format={format} />;
  switch (kind) {
    case 'comparison':
      return <div className="principle-figures">
        {principle.sections.find(section => section.id === 'comparison').figures.map(figure =>
          <StoryFigure key={figure.kind} title={figure.kind === 'point' ? 'Point-Based Design' : 'Set-Based Design'} caption={figure.caption}>
            <PrincipleDiagram {...figure} constructionLines />
          </StoryFigure>)}
      </div>;
    case 'families':
      return <div className="demo-concept-grid">
        {Object.keys(trolley.families).map((id, i) => <figure className="demo-concept sarah-family" key={id}>
          <h4>{id} · {story.families[i][0]}</h4>
          <div className="sarah-mechanism">
            {f.trolley.map((description, index) => <div key={description}>
              <TrolleyDrawing family={id} folded={index === 1} />
              <span>{description}</span>
            </div>)}
          </div>
          <figcaption>{story.families[i][1]}</figcaption>
        </figure>)}
      </div>;
    case 'initial':
      return <section className="sarah-map">
        <h4>{story.ui[5]}</h4>
        <StoryFigure title={f.initial[0]} caption={f.initial[1]}>
          <BoundsMap axisLabels={f.axes} />
        </StoryFigure>
        <EvidenceTable headers={story.headers.initial} label={f.initial[0]} format={format}
          data={Object.entries(trolley.families).map(([id, family], index) =>
            [id + ' · ' + story.families[index][0], family.diameter.join('–'), family.track.join('–')])} />
      </section>;
    case 'force':
    case 'stability': {
      const [title, label, caption] = f[kind];
      return <StoryFigure title={title} caption={format(caption)}>
        <Tradeoff kind={kind} label={label} axis={f.axes[kind === 'force' ? 0 : 1]} />
      </StoryFigure>;
    }
    case 'intersection':
      return <section className="sarah-map">
        <h4>{story.ui[5]} · {f.intersection[0]}</h4>
        <div className="sarah-region-grid">
          {['user', 'pack', 'shop', 'overlap'].map((region, i) =>
            <StoryFigure key={region} title={f.intersection[i + 1]}>
              <Region kind={region} axes={f.axes} />
            </StoryFigure>)}
        </div>
        <p>{format(f.intersection[5])}</p>
        <EvidenceTable data={intersectionRows(language)} headers={story.headers.intersection} label={f.intersection[4]} format={format} />
        <p>{f.intersection[6]}</p>
      </section>;
    case 'narrowed': {
      const status = { screened: story.ui[17], unknown: story.ui[16], paused: story.ui[18], excluded: story.ui[14] };
      return <section className="sarah-map">
        <h4>{story.ui[5]}</h4>
        <StoryFigure title={f.narrowed[0]} caption={f.narrowed[1]}><Region kind="screened" axes={f.axes} /></StoryFigure>
        <dl className="sarah-outcomes">
          {story.outcomes.map(([id, state, detail]) =>
            <div key={id}><dt>{id} · {status[state]}</dt><dd>{format(detail)}</dd></div>)}
        </dl>
      </section>;
    }
    case 'commitment':
      return <section className="sarah-map">
        <h4>{story.ui[5]} · {story.ui[15]} {trolley.commitment.family}</h4>
        {table(kind)}
      </section>;
    default:
      return table(kind);
  }
}

export default function SarahStory() {
  const locale = useLocale();
  const { language, text, methods, principles } = locale;
  const sarah = getSarahStory(language);
  const readChapter = () => Math.max(0, sarah.chapters.findIndex(entry => entry.id === new URLSearchParams(location.search).get('chapter')));
  const [index, setIndex] = useState(readChapter);
  const heading = useRef(null);
  const overview = useRef(null);
  const pendingFocus = useRef(false);
  const current = sarah.chapters[index];
  const format = caseText(language);
  const foundation = principles.articles.find(article => article.id === 'set-based-design');
  const from = sarahUrl(current.id);

  useEffect(() => {
    function restore() {
      pendingFocus.current = true;
      setIndex(Math.max(0, sarah.chapters.findIndex(entry => entry.id === new URLSearchParams(location.search).get('chapter'))));
    }
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [sarah.chapters]);

  useEffect(() => {
    if (pendingFocus.current) {
      heading.current.focus();
      pendingFocus.current = false;
    }
  }, [index]);

  function selectChapter(next) {
    if (next === index) return;
    pendingFocus.current = true;
    history.pushState(null, '', sarahUrl(sarah.chapters[next].id));
    setIndex(next);
  }
  function chapterLink(event, next) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    selectChapter(next);
  }

  return <>
    <a className="back" href="/">← {text.home}</a>
    <header className="page-heading">
      <p className="eyebrow">{text.demo}</p>
      <h1>{text.sarahStory.title}</h1>
      <p>{text.sarahStory.subtitle}</p>
      <PresentationDownload locale={locale} story="sarah" />
    </header>
    <section className="demo-case sarah-case" aria-labelledby="sarah-case-title">
      <h2 id="sarah-case-title" className="section-title">{text.sarahStory.caseTitle}</h2>
      <article className="demo-slide" data-category={['Understand needs','Generate concepts','Define functions','Reduce uncertainty','Evaluate and refine'][current.phase]} aria-labelledby="sarah-chapter">
        <ol className="demo-phases sarah-journey" aria-label={sarah.navigation.journey}>
          {sarah.navigation.phases.map((phase, i) => <li key={phase} aria-current={i === current.phase ? 'step' : undefined}>
            {phase}
          </li>)}
        </ol>
        <ol className="demo-phases sarah-chapter-numbers" aria-label={sarah.ui[6]}>
          {sarah.chapters.map(({ id, title }, i) => <li key={id} aria-current={i === index ? 'step' : undefined}>
            <a href={sarahUrl(id)} onClick={event => chapterLink(event, i)} aria-label={title}>{i + 1}</a>
          </li>)}
        </ol>
        {index === 0 && <p className="demo-orientation">{sarah.intro.educationalNote}</p>}
        <details ref={overview} className="sarah-chapter-overview" id="sarah-overview">
          <summary>{sarah.navigation.overview}</summary>
          <ol>{sarah.chapters.map(({ id, title }, i) => <li key={id}>
            <a href={sarahUrl(id)} onClick={event => chapterLink(event, i)} aria-current={i === index ? 'step' : undefined}>
              {i + 1}. {title}
            </a>
          </li>)}</ol>
        </details>
        <label className="demo-step-picker">
          {sarah.ui[7]}
          <select value={index} onChange={event => selectChapter(Number(event.target.value))}>
            {sarah.chapters.map(({ id, title }, i) => <option value={i} key={id}>{i + 1}. {title}</option>)}
          </select>
        </label>
        <div className="demo-method-heading">
          <div><p className="eyebrow">{sarah.ui[6]} {index + 1} / {sarah.chapters.length}</p>
            <h3 id="sarah-chapter" ref={heading} tabIndex={-1}>{current.title}</h3>
          </div>
        </div>
        <section className="demo-bookend">
          <div>
            {index === 0 && <><h4>{sarah.intro.heading}</h4><p>{sarah.intro.bio}</p><blockquote>{sarah.intro.brief}</blockquote></>}
            <p>{current.scene}</p>
          </div>
          <SarahPortrait pose={current.pose} opening={index === 0} />
        </section>
        <div className="sarah-answers">
          {current.answers.slice(0, 3).map((answer, i) => <section key={sarah.ui[i]}>
            <h4>{sarah.ui[i]}</h4><p>{format(answer)}</p>
          </section>)}
        </div>
        <div className={current.visuals[0] === 'force' ? 'sarah-region-grid sarah-exhibits' : 'sarah-exhibits'}>
          {current.visuals.map(kind => <Exhibit key={kind} kind={kind} story={sarah} principle={foundation} format={format} language={language} />)}
        </div>
        {(index === 2 || index === 5 || index === 8) &&
          <p className="eyebrow sarah-practice">{sarah.principles[index === 2 ? 0 : index === 5 ? 1 : 2]}</p>}
        <section className="demo-output sarah-output"><h4>{sarah.ui[3]}</h4><p>{format(current.answers[3])}</p></section>
        <section className="demo-next-question"><h4>{sarah.ui[4]}</h4><p>{format(current.answers[4])}</p></section>
        {current.links.length > 0 && <section className="related-method">
          <h4>{sarah.ui[10]}</h4>
          <ul>{current.links.map(id => {
            const principle = principles.articles.find(article => article.id === id);
            const title = principle?.title ?? methods.find(method => method.id === id).title;
            return <li key={id}><a href={principle ? principleUrl(id) : methodUrl(id, from)}>{title} →</a></li>;
          })}</ul>
        </section>}
        <nav className="demo-controls" aria-label={sarah.ui[6]}>
          {index > 0 && <a className="button secondary" href={sarahUrl(sarah.chapters[index - 1].id)} onClick={event => chapterLink(event, index - 1)}>← {sarah.ui[8]}</a>}
          {index < sarah.chapters.length - 1 && <a className="button" href={sarahUrl(sarah.chapters[index + 1].id)} onClick={event => chapterLink(event, index + 1)}>
            <span>{sarah.ui[9]} <small>{sarah.chapters[index + 1].title}</small></span><span aria-hidden="true">→</span>
          </a>}
        </nav>
        <p className="related-method"><a href="#sarah-overview" onClick={() => {
          overview.current.open = true;
          overview.current.querySelector('summary').focus();
        }}>{sarah.navigation.back}</a></p>
        {index === sarah.chapters.length - 1 && <section className="demo-notebook sarah-references">
          <h4>{sarah.ui[11]}</h4><p>{sarah.referenceIntro}</p>
          <ul>{foundation.references.map(({ title, authors, publication, url }) =>
            <li key={url}>{authors} <a href={url}>{title}</a>. {publication}</li>)}</ul>
        </section>}
      </article>
    </section>
  </>;
}

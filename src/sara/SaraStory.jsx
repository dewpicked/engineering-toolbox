import { useEffect, useRef, useState } from 'react';
import { methodUrl, principleUrl, saraUrl } from '../catalog.js';
import { useLocale } from '../LocaleContext.js';
import PrincipleDiagram from '../components/PrincipleDiagram.jsx';
import { BoundsMap, Region, Tradeoff } from './Diagrams.jsx';
import { SaraPortrait, TrolleyDrawing } from './Illustrations.jsx';
import { caseText } from './format.js';
import { aEnvelope, compatibleTrack, trolley } from './case.js';
import englishStory from '../content/sara.json';
import swedishStory from '../content/sv/sara.json';
import './sara.css';

function EvidenceTable({ data, headers, label, format }) {
  return <div className="diagram-table-wrap sara-table" tabIndex={0} role="region" aria-label={label}>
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
  return <figure className="principle-figure sara-figure">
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
          <StoryFigure key={figure.kind} title={figure.title} caption={figure.caption}>
            <PrincipleDiagram {...figure} constructionLines />
          </StoryFigure>)}
      </div>;
    case 'families':
      return <div className="demo-concept-grid">
        {Object.keys(trolley.families).map((id, i) => <figure className="demo-concept sara-family" key={id}>
          <h4>{id} · {story.families[i][0]}</h4>
          <div className="sara-mechanism">
            {f.trolley.map((description, index) => <div key={description}>
              <TrolleyDrawing family={id} folded={index === 1} />
              <span>{description}</span>
            </div>)}
          </div>
          <figcaption>{story.families[i][1]}</figcaption>
        </figure>)}
      </div>;
    case 'initial':
      return <section className="sara-map">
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
    case 'intersection': {
      const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 });
      const rows = aEnvelope.compatibleSizes.map(size => {
        const [low, high] = compatibleTrack(size);
        return [String(size), number.format(Math.ceil(low * 10) / 10) + '–' + number.format(Math.floor(high * 10) / 10)];
      });
      return <section className="sara-map">
        <h4>{story.ui[5]} · {f.intersection[0]}</h4>
        <div className="sara-region-grid">
          {['user', 'pack', 'shop', 'overlap'].map((region, i) =>
            <StoryFigure key={region} title={f.intersection[i + 1]}>
              <Region kind={region} axes={f.axes} />
            </StoryFigure>)}
        </div>
        <p>{format(f.intersection[5])}</p>
        <EvidenceTable data={rows} headers={story.headers.intersection} label={f.intersection[4]} format={format} />
        <p>{f.intersection[6]}</p>
      </section>;
    }
    case 'narrowed': {
      const status = { screened: story.ui[17], unknown: story.ui[16], paused: story.ui[18], excluded: story.ui[14] };
      return <section className="sara-map">
        <h4>{story.ui[5]}</h4>
        <StoryFigure title={f.narrowed[0]} caption={f.narrowed[1]}><Region kind="screened" axes={f.axes} /></StoryFigure>
        <dl className="sara-outcomes">
          {story.outcomes.map(([id, state, detail]) =>
            <div key={id}><dt>{id} · {status[state]}</dt><dd>{format(detail)}</dd></div>)}
        </dl>
      </section>;
    }
    case 'commitment':
      return <section className="sara-map">
        <h4>{story.ui[5]} · {story.ui[15]} {trolley.commitment.family}</h4>
        {table(kind)}
      </section>;
    default:
      return table(kind);
  }
}

export default function SaraStory() {
  const { language, text, methods, principles } = useLocale();
  const sara = language === 'sv' ? swedishStory : englishStory;
  const readChapter = () => Math.max(0, sara.chapters.findIndex(entry => entry.id === new URLSearchParams(location.search).get('chapter')));
  const [index, setIndex] = useState(readChapter);
  const heading = useRef(null);
  const pendingFocus = useRef(false);
  const current = sara.chapters[index];
  const format = caseText(language);
  const foundation = principles.articles.find(article => article.id === 'set-based-design');
  const from = saraUrl(current.id);

  useEffect(() => {
    function restore() {
      pendingFocus.current = true;
      setIndex(Math.max(0, sara.chapters.findIndex(entry => entry.id === new URLSearchParams(location.search).get('chapter'))));
    }
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [sara.chapters]);

  useEffect(() => {
    if (pendingFocus.current) {
      heading.current.focus();
      pendingFocus.current = false;
    }
  }, [index]);

  function selectChapter(next) {
    if (next === index) return;
    pendingFocus.current = true;
    history.pushState(null, '', saraUrl(sara.chapters[next].id));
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
      <h1>{text.saraStory.title}</h1>
      <p>{text.saraStory.subtitle}</p>
    </header>
    <section className="demo-case sara-case" aria-labelledby="sara-case-title">
      <h2 id="sara-case-title" className="section-title">{text.saraStory.caseTitle}</h2>
      <article className="demo-slide" data-category={['Understand needs','Generate concepts','Define functions','Reduce uncertainty','Evaluate and refine'][current.phase]} aria-labelledby="sara-chapter">
        <ol className="demo-phases" aria-label={sara.ui[6]}>
          {sara.chapters.map(({ id, title }, i) => <li key={id} aria-current={i === index ? 'step' : undefined}>
            <a href={saraUrl(id)} onClick={event => chapterLink(event, i)} aria-label={title}>{i + 1}</a>
          </li>)}
        </ol>
        <p className="demo-orientation">{sara.intro.note}</p>
        <label className="demo-step-picker">
          {sara.ui[7]}
          <select value={index} onChange={event => selectChapter(Number(event.target.value))}>
            {sara.chapters.map(({ id, title }, i) => <option value={i} key={id}>{i + 1}. {title}</option>)}
          </select>
        </label>
        <div className="demo-method-heading">
          <div><p className="eyebrow">{sara.ui[6]} {index + 1} / {sara.chapters.length}</p>
            <h3 id="sara-chapter" ref={heading} tabIndex={-1}>{current.title}</h3>
          </div>
        </div>
        <section className="demo-bookend">
          <div>
            {index === 0 && <><h4>{sara.intro.heading}</h4><p>{sara.intro.bio}</p><blockquote>{sara.intro.brief}</blockquote></>}
            <p>{current.scene}</p>
          </div>
          <SaraPortrait pose={current.pose} opening={index === 0} />
        </section>
        <div className="sara-answers">
          {current.answers.slice(0, 3).map((answer, i) => <section key={sara.ui[i]}>
            <h4>{sara.ui[i]}</h4><p>{format(answer)}</p>
          </section>)}
        </div>
        <div className={current.visuals[0] === 'force' ? 'sara-region-grid sara-exhibits' : 'sara-exhibits'}>
          {current.visuals.map(kind => <Exhibit key={kind} kind={kind} story={sara} principle={foundation} format={format} language={language} />)}
        </div>
        {(index === 2 || index === 5 || index === 8) &&
          <p className="eyebrow sara-practice">{sara.principles[index === 2 ? 0 : index === 5 ? 1 : 2]}</p>}
        <section className="demo-output sara-output"><h4>{sara.ui[3]}</h4><p>{format(current.answers[3])}</p></section>
        <section className="demo-next-question"><h4>{sara.ui[4]}</h4><p>{format(current.answers[4])}</p></section>
        {current.links.length > 0 && <section className="related-method">
          <h4>{sara.ui[10]}</h4>
          <ul>{current.links.map(id => {
            const principle = principles.articles.find(article => article.id === id);
            const title = principle?.title ?? methods.find(method => method.id === id).title;
            return <li key={id}><a href={principle ? principleUrl(id) : methodUrl(id, from)}>{title} →</a></li>;
          })}</ul>
        </section>}
        <nav className="demo-controls" aria-label={sara.ui[6]}>
          {index > 0 && <a className="button secondary" href={saraUrl(sara.chapters[index - 1].id)} onClick={event => chapterLink(event, index - 1)}>← {sara.ui[8]}</a>}
          {index < sara.chapters.length - 1 && <a className="button" href={saraUrl(sara.chapters[index + 1].id)} onClick={event => chapterLink(event, index + 1)}>
            <span>{sara.ui[9]} <small>{sara.chapters[index + 1].title}</small></span><span aria-hidden="true">→</span>
          </a>}
        </nav>
        {index === sara.chapters.length - 1 && <section className="demo-notebook sara-references">
          <h4>{sara.ui[11]}</h4><p>{sara.referenceIntro}</p>
          <ul>{foundation.references.map(({ title, authors, publication, url }) =>
            <li key={url}>{authors} <a href={url}>{title}</a>. {publication}</li>)}</ul>
        </section>}
      </article>
    </section>
  </>;
}

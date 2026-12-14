import { useRef, useState } from 'react';
import { methodUrl } from '../catalog.js';
import { useLocale } from '../LocaleContext.js';
import BikeCarrierSketch from './BikeCarrierSketch.jsx';
import TechnicalSketch from './TechnicalSketch.jsx';
import MethodDiagram from './MethodDiagram.jsx';
import Oscar from './Oscar.jsx';
import { RelatedPrinciple } from './Principles.jsx';

function ProjectPhases({ phases, active, label }) {
  return <ol className="demo-phases" aria-label={label}>
    {Object.entries(phases).map(([key, title]) =>
      <li key={key} aria-current={key === active ? 'step' : undefined}>{title}</li>)}
  </ol>;
}

function OscarNotebook({ labels, notes }) {
  return <aside className="demo-notebook" aria-labelledby="oscar-notebook">
    <h4 id="oscar-notebook">{labels.notebook}</h4>
    <dl>{Object.entries(notes).map(([key, note]) => <div key={key}>
      <dt>{labels[key]}</dt><dd>{note}</dd>
    </div>)}</dl>
  </aside>;
}

function StoryBookend({ content, closing = false }) {
  return <section className={'demo-bookend' + (closing ? ' demo-ending' : '')}>
    <div>
      <h4>{content.heading}</h4>
      {closing ? <>
        <p>{content.summary}</p>
        <p>{content.decision}</p>
        <blockquote>{content.reflection}</blockquote>
      </> : <>
        <p>{content.setup}</p>
        <blockquote>{content.brief}</blockquote>
        <p>{content.pause}</p>
      </>}
    </div>
    <Oscar pose={closing ? 'reflect' : 'welcome'} size={closing ? 'chapter' : 'opening'} />
  </section>;
}

function DemoExhibit({ diagram, id }) {
  const exhibit = <MethodDiagram diagram={diagram} methodId={id} headingLevel="h5" />;
  return diagram.type === 'table' ? <details className="demo-exhibit">
    <summary>{diagram.title}</summary>{exhibit}
  </details> : exhibit;
}

function PresentationDownload({ locale }) {
  const { download, preparing, error } = locale.demo.presentation;
  const [status, setStatus] = useState('idle');

  async function exportPdf() {
    setStatus('preparing');
    try {
      const { downloadOscarPdf } = await import('../presentationPdf.jsx');
      await downloadOscarPdf(locale);
      setStatus('idle');
    } catch {
      setStatus('error');
    }
  }

  return <>
    <button className="button secondary demo-pdf-download" type="button" onClick={exportPdf} disabled={status === 'preparing'} aria-busy={status === 'preparing'}>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
      </svg>
      {status === 'preparing' ? preparing : download}
    </button>
    {status === 'error' && <p role="alert">{error}</p>}
  </>;
}

export default function Demo() {
  const locale = useLocale();
  const { text, demo, methods, diagrams } = locale;
  const [index, setIndex] = useState(() => {
    const stepNumber = Number(new URLSearchParams(location.search).get('step'));
    return Number.isInteger(stepNumber) && stepNumber >= 1 && stepNumber <= demo.steps.length ? stepNumber - 1 : 0;
  });

  const stepHeading = useRef(null);

  function selectStep(next) {
    setIndex(next);
    history.replaceState(null, '', '/demo?step=' + (next + 1));
    stepHeading.current.focus();
  }
  const step = demo.steps[index];
  const { story } = step;
  const method = methods.find(entry => entry.id === step.method);
  const last = index === demo.steps.length - 1;
  const previous = demo.steps[index - 1]?.story.headline;
  const next = demo.steps[index + 1]?.story.headline;
  const count = demo.stepCount
    .replace('{current}', index + 1)
    .replace('{total}', demo.steps.length);

  return <>
    <a className="back" href="/">← {text.home}</a>
    <header className="page-heading">
      <span className="eyebrow">{text.demo}</span>
      <h1>{demo.title}</h1>
      <p>{demo.guidance}</p>
      <PresentationDownload locale={locale} />
    </header>
    <section className="demo-case" aria-labelledby="demo-case-title">
      <h2 id="demo-case-title" className="section-title">{demo.caseTitle}</h2>
      <article className="demo-slide" data-category={method.category} aria-labelledby="demo-slide-title">
        <ProjectPhases phases={demo.phases} active={story.phase} label={demo.labels.phases} />
        <p className="demo-orientation">{demo.orientation}</p>
        <label className="demo-step-picker">
          {demo.labels.jump}
          <select value={index} onChange={event => selectStep(Number(event.target.value))}>
            {demo.steps.map(({ method, story }, position) => <option value={position} key={method}>
              {position + 1}. {story.headline}
            </option>)}
          </select>
        </label>
        <div className="demo-method-heading">
          <div>
            <p className="eyebrow">{count}</p>
            <h3 id="demo-slide-title" ref={stepHeading} tabIndex={-1} aria-live="polite" aria-atomic="true">{story.headline}</h3>
            <p className="demo-method-name">{demo.labels.method} · {method.title}</p>
          </div>
          <span className="sketch-tile"><TechnicalSketch name={method.id} /></span>
        </div>
        {index === 0 && <StoryBookend content={demo.intro} />}
        <section className="demo-explanation">
          <div>
            <h4>{demo.labels.situation}</h4>
            <p>{step.situation}</p>
            <h4>{demo.labels.question}</h4>
            <p>{step.question}</p>
          </div>
          {story.pose && story.pose !== 'think' && <Oscar pose={story.pose} />}
        </section>
        {story.reflection && <blockquote className="demo-reflection">
          {story.pose === 'think' && <Oscar pose={story.pose} size="small" />}
          <p>{story.reflection}</p>
        </blockquote>}
        <section className="demo-worked">
          <h4>{demo.labels.action}</h4>
          <p className="demo-reasoning">{story.reasoning}</p>
          <RelatedPrinciple methodId={method.id} demoContext />
          {step.art && <BikeCarrierSketch {...step.art} />}
          <p>{step.action}</p>
          <DemoExhibit diagram={step.diagram} id={'demo-' + step.method} />
          {step.method === 'ocmf-classification' && <DemoExhibit diagram={diagrams[step.method]} id="demo-ocmf-example" />}
          {step.concepts && <section className="demo-concepts">
            <h4>{demo.labels.concepts}</h4>
            <div className="demo-concept-grid">
              {step.concepts.map(concept => <section key={concept.variant} className="demo-concept">
                <h5>{concept.title}</h5>
                <BikeCarrierSketch variant={concept.variant} label={concept.title + ' · ' + concept.principle} />
                <dl>
                  {['principle','advantage','tradeoff','open'].map(key => <div key={key}>
                    <dt>{demo.labels[key]}</dt><dd>{concept[key]}</dd>
                  </div>)}
                </dl>
              </section>)}
            </div>
          </section>}
        </section>
        <div className="demo-output">
          <h4>{demo.labels.output}</h4>
          <p>{step.output}</p>
        </div>
        <section className="demo-takeaways"><h4>{demo.labels.learning}</h4><p>{step.learning}</p></section>
        <OscarNotebook labels={demo.labels} notes={story.notebook} />
        {next && <section className="demo-next-question">
          <h4>{demo.labels.next}</h4><p>{step.next}</p><p><strong>{next}</strong></p>
        </section>}
        {last && <>
          <section className="demo-next-question"><h4>{demo.labels.investigate}</h4><p>{step.next}</p></section>
          <StoryBookend content={demo.ending} closing />
        </>}
      </article>
      <div className="demo-controls">
        <button type="button" className="button secondary" onClick={() => selectStep(index - 1)} disabled={index === 0}>
          <span aria-hidden="true">←</span>
          <span>{demo.previous}{previous && <small>{previous}</small>}</span>
        </button>
        <button type="button" className="button" onClick={() => selectStep(last ? 0 : index + 1)}>
          <span>{last ? demo.restart : demo.next}{next && <small>{next}</small>}</span>
          <span aria-hidden="true">{last ? '↺' : '→'}</span>
        </button>
      </div>
      <a className="demo-method-link" href={methodUrl(method.id, '/demo?step=' + (index + 1))}>{demo.methodLabel} · {method.title}</a>
    </section>
  </>;
}

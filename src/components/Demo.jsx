import { useRef, useState } from 'react';
import { methodUrl } from '../catalog.js';
import { useLocale } from '../LocaleContext.js';
import BikeCarrierSketch from './BikeCarrierSketch.jsx';
import TechnicalSketch from './TechnicalSketch.jsx';
import MethodDiagram from './MethodDiagram.jsx';

export default function Demo() {
  const { text, demo, methods } = useLocale();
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
  const method = methods.find(entry => entry.id === step.method);
  const title = step.title ?? method.title;
  const last = index === demo.steps.length - 1;
  const count = demo.stepCount
    .replace('{current}', index + 1)
    .replace('{total}', demo.steps.length);

  return <>
    <a className="back" href="/">← {text.home}</a>
    <header className="page-heading">
      <span className="eyebrow">{text.demo}</span>
      <h1>{demo.title}</h1>
      <p>{demo.guidance}</p>
    </header>
    <section className="demo-case" aria-labelledby="demo-case-title">
      <h2 id="demo-case-title" className="section-title">{demo.caseTitle}</h2>
      <article className="demo-slide" data-category={method.category} aria-labelledby="demo-slide-title">
        <label className="demo-step-picker">
          {demo.labels.jump}
          <select value={index} onChange={event => selectStep(Number(event.target.value))}>
            {demo.steps.map(({ method }, position) => <option value={position} key={method}>
              {position + 1}. {methods.find(entry => entry.id === method).title}
            </option>)}
          </select>
        </label>
        <div className="demo-method-heading">
          <div>
            <p className="eyebrow">{count}</p>
            <h3 id="demo-slide-title" ref={stepHeading} tabIndex={-1} aria-live="polite" aria-atomic="true">{title}</h3>
          </div>
          <span className="sketch-tile"><TechnicalSketch name={method.id} /></span>
        </div>
        <div className="demo-explanation">
          <div>
            <h4>{demo.labels.situation}</h4>
            <p>{step.situation}</p>
            <h4>{demo.labels.question}</h4>
            <p>{step.question}</p>
          </div>
          {step.art && <BikeCarrierSketch {...step.art} />}
        </div>
        <section className="demo-worked">
          <h4>{demo.labels.action}</h4>
          <p>{step.action}</p>
          {step.diagram.type === 'table' ? <details className="demo-exhibit">
            <summary>{step.diagram.title}</summary>
            <MethodDiagram diagram={step.diagram} methodId={'demo-' + step.method} headingLevel="h5" />
          </details> : <MethodDiagram diagram={step.diagram} methodId={'demo-' + step.method} headingLevel="h5" />}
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
        <div className="demo-takeaways">
          <div><h4>{demo.labels.learning}</h4><p>{step.learning}</p></div>
          <div><h4>{demo.labels.next}</h4><p>{step.next}</p></div>
        </div>
      </article>
      <div className="demo-controls">
        <button type="button" className="button secondary" onClick={() => selectStep(index - 1)} disabled={index === 0}>
          <span aria-hidden="true">←</span> {demo.previous}
        </button>
        <button type="button" className="button" onClick={() => selectStep(last ? 0 : index + 1)}>
          {last ? demo.restart : demo.next} <span aria-hidden="true">{last ? '↺' : '→'}</span>
        </button>
      </div>
      <a className="demo-method-link" href={methodUrl(method.id, '/demo?step=' + (index + 1))}>{demo.methodLabel} · {method.title}</a>
    </section>
  </>;
}

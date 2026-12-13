import { useState } from 'react';
import { methodUrl } from '../catalog.js';
import { useLocale } from '../LocaleContext.js';
import FixtureLayouts from './FixtureLayouts.jsx';
import TechnicalSketch from './TechnicalSketch.jsx';
import MethodDiagram from './MethodDiagram.jsx';

export default function Demo() {
  const { text, demo, methods } = useLocale();
  const [index, setIndex] = useState(() => {
    const stepNumber = Number(new URLSearchParams(location.search).get('step'));
    return Number.isInteger(stepNumber) && stepNumber >= 1 && stepNumber <= demo.steps.length ? stepNumber - 1 : 0;
  });

  function selectStep(next) {
    setIndex(next);
    history.replaceState(null, '', '/demo?step=' + (next + 1));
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
        <div className="demo-method-heading">
          <div>
            <p className="eyebrow">{count}</p>
            <h3 id="demo-slide-title" aria-live="polite" aria-atomic="true">{title}</h3>
          </div>
          <span className="sketch-tile"><TechnicalSketch name={method.id} /></span>
        </div>
        <p>{step.action}</p>
        {step.diagram.type === 'fixture-layouts'
          ? <FixtureLayouts diagram={step.diagram} />
          : <MethodDiagram diagram={step.diagram} methodId={'demo-' + step.method} headingLevel="h4" />}
        <p className="demo-output">{step.output}</p>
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

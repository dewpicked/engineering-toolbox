import { useLocale } from '../LocaleContext.js';

export default function Demo() {
  const { text, demo, methods } = useLocale();
  return <>
    <a className="back" href="/">← {text.home}</a>
    <header className="page-heading">
      <span className="eyebrow">{text.demo}</span>
      <h1>{demo.title}</h1>
      <p>{demo.guidance}</p>
    </header>
    <section className="demo-case" aria-labelledby="demo-case-title">
      <h2 id="demo-case-title" className="section-title">{demo.caseTitle}</h2>
      <p>{demo.brief}</p>
      <ol className="demo-path">
        {demo.steps.map(step => {
          const method = methods.find(entry => entry.id === step.method);
          return <li key={step.method}>
            <h3>{step.title ?? method.title}</h3>
            <p>{step.action}</p>
            <p className="demo-output">{step.output}</p>
            <a href={'/methods/' + method.id}>{demo.methodLabel} · {method.title}</a>
          </li>;
        })}
      </ol>
      <div className="demo-result">
        <h3>{demo.resultLabel}</h3>
        <p>{demo.result}</p>
      </div>
    </section>
  </>;
}

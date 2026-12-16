import { methodUrl, pamUrl, principleUrl } from '../catalog.js';
import { useLocale } from '../LocaleContext.js';
import Oscar from '../components/Oscar.jsx';
import { PamPortrait } from './Illustrations.jsx';
import PamDiagram from './PamDiagram.jsx';
import { chapters, references } from './story.js';

const dashboard = {
  en: {
    areas: ['Mandate', 'User needs', 'Requirements', 'Feasibility', 'Risk understanding', 'Cost and business', 'Manufacturing', 'Resources and schedule', 'Open commitments'],
    status: ['Supported for this decision', 'Partly supported', 'Yet to investigate', 'Evidence shows a problem', 'Critical uncertainty'],
    views: {
      3: ['The project is on schedule. Plan the trials and hold off on tooling.', [0,1,1,2,4,1,2,0,1]],
      6: ['The simulated screen supports further verification of B. C’s instability remains evidence against the current tilt concept.', [0,1,1,1,4,1,2,0,1]],
      8: ['Conditional Go for verification. PM-01 carries forward. Tooling and production release remain outside the approved scope.', [0,1,1,1,4,1,2,0,0]],
      10: ['B remains provisional. PM-01 remains open. Fit, retention, manufacturing and updated estimates still need evidence.', [0,1,1,1,4,1,1,0,0]],
    },
  },
  sv: {
    areas: ['Mandat', 'Användarbehov', 'Krav', 'Genomförbarhet', 'Riskförståelse', 'Kostnad och affär', 'Tillverkning', 'Resurser och tidplan', 'Öppna åtaganden'],
    status: ['Underbyggt för beslutet', 'Delvis underbyggt', 'Ännu inte undersökt', 'Underlaget visar ett problem', 'Kritisk osäkerhet'],
    views: {
      3: ['Projektet ligger enligt tidplan. Planera proven och avvakta med verktygsbeställning.', [0,1,1,2,4,1,2,0,1]],
      6: ['De simulerade proven ger stöd för fortsatt verifiering av B. Instabiliteten talar mot C i dess nuvarande utförande.', [0,1,1,1,4,1,2,0,1]],
      8: ['Conditional Go för verifiering. PM-01 förs vidare. Verktyg och produktionsfrisläppning ligger utanför beslutet.', [0,1,1,1,4,1,2,0,0]],
      10: ['B är fortfarande preliminärt. PM-01 är öppet. Passning, fasthållning, tillverkning och uppdaterade kalkyler kräver fortsatt underlag.', [0,1,1,1,4,1,1,0,0]],
    },
  },
};

const gateExamples = {
  en: {
    headings: ['Deliverable question', 'Knowledge question'],
    rows: [
      ['Is there a requirements specification?', 'Are the requirements relevant, justified and verifiable?'],
      ['Is there a risk analysis?', 'Is the impact of the major uncertainties understood?'],
      ['Is there a concept description?', 'Does the available evidence support the feasibility claim?'],
      ['Is there a cost estimate?', 'Are the major cost drivers and uncertainty understood?'],
      ['Is there a project plan?', 'Can the team credibly plan the next commitment with this knowledge?'],
    ],
  },
  sv: {
    headings: ['Fråga om leveransen', 'Fråga om kunskapsläget'],
    rows: [
      ['Finns en kravspecifikation?', 'Är kraven relevanta, motiverade och verifierbara?'],
      ['Finns en riskanalys?', 'Förstår gruppen följderna av de viktigaste osäkerheterna?'],
      ['Finns en konceptbeskrivning?', 'Stöder underlaget slutsatserna om genomförbarhet?'],
      ['Finns en kostnadskalkyl?', 'Är de största kostnadsdrivarna och osäkerheten förstådda?'],
      ['Finns en projektplan?', 'Kan gruppen planera nästa åtagande trovärdigt med dagens kunskap?'],
    ],
  },
};

function GateExamples({ language }) {
  const { headings, rows } = gateExamples[language];
  return <table className="pam-gate-table">
    <thead><tr>{headings.map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
    <tbody>{rows.map(([deliverable, knowledge]) => <tr key={deliverable}><td>{deliverable}</td><td>{knowledge}</td></tr>)}</tbody>
  </table>;
}

function LegacyAssessmentDownload({ language }) {
  let backup;
  try {
    backup = localStorage.getItem('engineering-toolbox-gate-assessments-v1');
  } catch {
    return null;
  }
  if (!backup) return null;
  function download() {
    const url = URL.createObjectURL(new Blob([backup], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'engineering-toolbox-assessments.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <button type="button" className="button secondary" onClick={download}>
    {language === 'sv' ? 'Hämta tidigare lokala bedömningar (JSON)' : 'Download previous local assessments (JSON)'}
  </button>;
}

function Dashboard({ language, index, title }) {
  const { views, areas, status } = dashboard[language];
  if (!views[index]) return null;
  const [summary, levels] = views[index];
  return <aside className="pam-dashboard">
    <h3>{title}</h3><p>{summary}</p>
    <dl>{areas.map((area, i) => <div key={area}><dt>{area}</dt><dd data-level={levels[i]}>{status[levels[i]]}</dd></div>)}</dl>
  </aside>;
}

export default function PamStory() {
  const { language, text, methods, demo } = useLocale();
  const copy = text.pam;
  const active = new URLSearchParams(location.search).get('chapter');
  const index = chapters.findIndex(chapter => chapter.id === active);
  const chapter = chapters[index];
  const jump = <nav aria-label={copy.chapters} className="pam-chapters"><h2>{copy.chapters}</h2><ol>
    {chapters.map((item, i) => <li key={item.id}><a href={pamUrl(item.id)} aria-current={i === index ? 'page' : undefined}><span>{i + 1}</span>{item[language][0]}</a></li>)}
  </ol></nav>;

  if (!chapter) return <>
    <header className="page-heading pam-hero"><div><p className="eyebrow">{copy.eyebrow}</p><h1>{copy.title}</h1>
      <p>{copy.intro}</p><a className="button" href={pamUrl(chapters[0].id)}>{copy.start} →</a></div>
      <PamPortrait />
    </header>
    <p className="pam-note">{copy.educationalNote}</p>
    {jump}
    <section className="pam-related"><a href="/demo">{demo.title} →</a></section>
    <section className="pam-refs"><h2 className="section-title">{copy.sources}</h2><p>{copy.attribution}</p>
      <ul>{references.map(([label, url]) => <li key={url}><a href={url}>{label}</a></li>)}</ul>
    </section>
  </>;

  const [title, topic, situation, reasoning, action, outcome, labels] = chapter[language];
  return <>
    <a className="back" href={pamUrl()}>← {copy.overview}</a>
    <header className="page-heading"><p className="eyebrow">{copy.chapter} {index + 1} / {chapters.length} · {topic}</p><h1>{title}</h1></header>
    <div className="pam-story-layout">
      <article className="pam-story-body">
        <div className="pam-scene">
          <div className="pam-cast"><PamPortrait step={index} />{[0, 4, 5, 6, 9].includes(index) && <Oscar pose={index === 4 ? 'test' : 'listen'} />}</div>
          <div><p>{situation}</p><p>{reasoning}</p></div>
        </div>
        <p>{action}</p>
        <PamDiagram title={topic} chapter={chapter.id} labels={labels} />
        {index === 6 && <GateExamples language={language} />}
        <p className="pam-outcome">{outcome}</p>
        <Dashboard language={language} index={index} title={copy.dashboard} />
        <section className="pam-related" aria-label={copy.related}>
          {chapter.methods.map(id => <a key={id} href={methodUrl(id, pamUrl(chapter.id))}>{methods.find(method => method.id === id).title} →</a>)}
          <a href={'/demo?step=' + chapter.oscar[0]}>{copy.oscar} →</a>
          {index === 2 && <a href={principleUrl('concurrent-engineering')}>Concurrent Engineering →</a>}
          {index === 5 && <a href="/sarah">{text.sarahStory.navigation} →</a>}
          {index === 6 && <LegacyAssessmentDownload language={language} />}
        </section>
        <nav className="pam-pagination" aria-label={copy.chapters}>
          <a className="button secondary" href={index ? pamUrl(chapters[index - 1].id) : pamUrl()}>← {index ? copy.previous : copy.overview}</a>
          <a className="button" href={chapters[index + 1] ? pamUrl(chapters[index + 1].id) : pamUrl()}>{chapters[index + 1] ? copy.next : copy.overview} →</a>
        </nav>
      </article>
      {jump}
    </div>
  </>;
}

import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../LocaleContext.js';
import { pamUrl } from '../catalog.js';
import { getGateCopy, statusLabels } from './copy.js';
import { gates, localItem } from './templates.js';
import {
  carryAssessment, compareTemplate, decodeAssessment, importCopy, makeAssessment, makeIssue,
  overview, readLibrary, storageKey, updateIssue,
} from './model.js';
import { aiReviewText } from './report.js';
import { CopyText, Fields } from './Fields.jsx';
import { Actions, Decision, IssueCard, ResponseCard } from './AssessmentSections.jsx';
import './gates.css';

function openWorkspace() {
  try {
    return { data: readLibrary(localStorage), baseline: localStorage.getItem(storageKey), blocked: false };
  } catch {
    return { data: { active: '', records: [] }, baseline: null, blocked: true };
  }
}

function downloadJson(value) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'engineering-toolbox-gate-' + value.id + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function TemplateSelect({ gate, setGate, copy, language }) {
  return <label className="sg-field">{copy.selectGate}
    <select value={gate} onChange={event => setGate(event.target.value)}>
      {gates.map(item => <option value={item.id} key={item.id}>{copy.gate} {item.number} · {item[language][0]}</option>)}
    </select>
  </label>;
}

function Summary({ assessment, summary, filter, copy, language }) {
  const mandatory = summary.criticalIssues.some(issue => issue.criticality === 'mandatory') ||
    summary.critical.some(id => assessment.responses[id].criticality === 'mandatory');
  return <section className="sg-panel sg-overview" id="overview" aria-labelledby="sg-overview-title">
    <h2 id="sg-overview-title">{copy.overview}</h2>
    <div className="sg-totals">
      <div><strong>{summary.total}</strong><span>{copy.total}</span></div>
      <div><strong>{summary.assessed.length}</strong><span>{copy.assessed}</span></div>
      <div><strong>{summary.unassessed.length}</strong><span>{copy.unassessed}</span></div>
    </div>
    {(summary.critical.length > 0 || summary.criticalIssues.length > 0) && <div className="sg-alert">
      <h3>{copy.critical}</h3><p>{copy.problem}</p>
      <ul>{summary.critical.map(id => <li key={id}><a href={'#' + id} onClick={() => filter('all')}>{assessment.template.items.find(item => item.id === id)[language][0]}</a></li>)}
        {summary.criticalIssues.map(issue => <li key={issue.id}><a href={'#issue-' + issue.id} onClick={() => filter('all')}>{issue.uncertainty || copy.issue + ' ' + issue.id}</a>
          {issue.restricted && <small>{copy.restricted} · {issue.restricted}</small>}</li>)}</ul>
      {mandatory && <p>{copy.mandatory}</p>}
    </div>}
    <div className="sg-overview-links">
      {[['evidenceFilter', summary.evidence.length, 'questions'], ['unassessed', summary.unassessed.length, 'questions'],
        ['communicationFilter', summary.communication.length, 'issues'], ['acceptanceFilter', summary.acceptance.length, 'issues'],
        ['restrictedFilter', summary.restricted.length, 'issues'], ['carried', summary.carried.length, 'issues'],
        ['actionFilter', summary.actions.length, 'actions']].map(([key, count, target]) =>
        <a key={key} href={'#' + target} onClick={() => filter(key)}><strong>{count}</strong> {copy[key]}</a>)}
    </div>
    <details>
      <summary>{copy.deliverable} · {copy.knowledge}</summary>
      <div className="sg-grid">{['deliverable', 'knowledge'].map(key => <div key={key}>
        <h3>{copy[key]}</h3>
        <dl className="sg-distribution">{Object.entries(summary[key]).map(([status, count]) => <div key={status}>
          <dt>{statusLabels[key][language][status]}</dt><dd>{count}</dd>
        </div>)}</dl>
      </div>)}</div>
    </details>
  </section>;
}

function Outputs({ assessment, copy, language }) {
  const [prompt, setPrompt] = useState(null);
  const [reportState, setReportState] = useState('');
  async function report() {
    setReportState('reportBusy');
    try {
      const { downloadGateReport } = await import('./reportPdf.js');
      await downloadGateReport(assessment, language);
      setReportState('');
    } catch {
      setReportState('reportError');
    }
  }
  return <section className="sg-panel" id="export" aria-labelledby="sg-export-title">
    <h2 id="sg-export-title">{copy.exportSection}</h2>
    <p>{copy.reportPrint}</p>
    <div className="sg-toolbar">
      <button className="button secondary" type="button" onClick={() => downloadJson(assessment)}>{copy.export}</button>
      <button className="button" type="button" disabled={reportState === 'reportBusy'} onClick={report}>{copy.report}</button>
      <span className="sg-message" role="status">{copy[reportState]}</span>
    </div>
    <details>
      <summary>{copy.prompt}</summary>
      <p className="sg-note">{copy.promptHelp}</p>
      <button type="button" className="button secondary" onClick={() => setPrompt(aiReviewText(assessment, language))}>{copy.prompt}</button>
      {prompt !== null && <>
        <label className="sg-field">{copy.prompt}<textarea rows="12" value={prompt} onChange={event => setPrompt(event.target.value)} /></label>
        <CopyText value={prompt} copy={copy} /><span className="sg-message" role="status" />
      </>}
    </details>
  </section>;
}

function Assessment({ assessment, update, methods, copy, language }) {
  const [filter, setFilter] = useState('all');
  const [category, setCategory] = useState('');
  const [newIssue, setNewIssue] = useState('');
  const summary = overview(assessment);
  const difference = compareTemplate(assessment, language);
  const scope = assessment.template[language];
  const contextualLinks = [
    ['overview', copy.overview], ['context', copy.projectContext], ['questions', copy.assessment],
    ['issues', copy.issues], ['actions', copy.actions], ['decision', copy.decision], ['export', copy.exportSection],
  ];
  const questionFilters = { critical: summary.critical, evidenceFilter: summary.evidence, unassessed: summary.unassessed };
  const issueFilters = {
    critical: summary.criticalIssues, communicationFilter: summary.communication,
    acceptanceFilter: summary.acceptance, restrictedFilter: summary.restricted, carried: summary.carried,
  };
  const questions = assessment.template.items.filter(item => (!category || item.category === category) &&
    (!questionFilters[filter] || questionFilters[filter].includes(item.id)));
  const issues = issueFilters[filter] ?? assessment.issues;
  const categoryChoices = [...new Map(assessment.template.items.map(item => [item.category, localItem(item, language).category]))];
  const group = new Map(questions.map(item => [item.category, []]));
  questions.forEach(item => group.get(item.category).push(item));

  function changeFilter(value) {
    setCategory('');
    setFilter(value);
  }

  useEffect(() => {
    const target = newIssue ? 'issue-' + newIssue : location.hash.slice(1);
    if (target) document.getElementById(target)?.scrollIntoView();
  }, [newIssue]);

  function addIssue(itemId = '') {
    const issue = makeIssue(itemId, assessment.responses[itemId]);
    update({ issues: [...assessment.issues, issue] });
    changeFilter('all');
    setNewIssue(issue.id);
  }

  return <>
    <div className="sg-assessment-head">
      <p className="eyebrow">{copy.gate} {assessment.template.number} · {scope[0]}</p>
      <h2>{assessment.context.project || copy.untitled}</h2>
      <p>{scope[1]}</p>
    </div>
    {difference.differs && <details className="sg-alert">
      <summary>{copy.templateChanged}</summary>
      {['added', 'removed', 'changed'].map((key, index) => <p key={key}>
        <strong>{copy[['templateAdded', 'templateRemoved', 'templateModified'][index]]}</strong> {difference[key].join(' · ') || '—'}
      </p>)}
    </details>}
    <nav className="sg-section-nav" aria-label={copy.library}>
      {contextualLinks.map(([id, label]) => <a key={id} href={'#' + id} onClick={() => changeFilter('all')}>{label}</a>)}
    </nav>
    <Summary {...{ assessment, summary, copy, language }} filter={changeFilter} />
    <section className="sg-panel" id="context" aria-labelledby="sg-context-title">
      <h2 id="sg-context-title">{copy.projectContext}</h2>
      <Fields fields={['project', 'date', 'scope', 'context', 'recommendation']} record={assessment.context}
        change={(name, value) => update({ context: { ...assessment.context, [name]: value } })} copy={copy} />
    </section>
    <section className="sg-panel" id="questions" aria-labelledby="sg-questions-title">
      <h2 id="sg-questions-title">{copy.assessment}</h2>
      <div className="sg-grid">
        <label className="sg-field">{copy.assessment}<select value={Object.hasOwn(questionFilters, filter) ? filter : 'all'} onChange={event => setFilter(event.target.value)}>
          {['all', ...Object.keys(questionFilters)].map(key => <option value={key} key={key}>{copy[key]}</option>)}
        </select></label>
        <label className="sg-field">{language === 'sv' ? 'Kategori' : 'Category'}<select value={category} onChange={event => setCategory(event.target.value)}>
          <option value="">{copy.all}</option>
          {categoryChoices.map(([key, name]) => <option value={key} key={key}>{name}</option>)}
        </select></label>
      </div>
      {!questions.length && <p>{copy.questionNone}</p>}
      {[...group].map(([key, items]) => <div className="sg-category" key={key}>
        <h3>{localItem(items[0], language).category}</h3>
        {items.map(item => <ResponseCard key={item.id} {...{ item, assessment, update, addIssue, methods, copy, language }} />)}
      </div>)}
    </section>
    <section className="sg-panel" id="issues" aria-labelledby="sg-issues-title">
      <h2 id="sg-issues-title">{copy.issues}</h2><p>{copy.issueHelp}</p>
      <div className="sg-toolbar">
        <button className="button secondary" type="button" onClick={() => addIssue()}>{copy.issueAdd}</button>
        <label className="sg-field">{copy.issue}<select value={Object.hasOwn(issueFilters, filter) ? filter : 'all'} onChange={event => setFilter(event.target.value)}>
          <option value="all">{language === 'sv' ? 'Alla ärenden' : 'All issues'}</option>
          {Object.keys(issueFilters).map(key => <option value={key} key={key}>{copy[key]}</option>)}
        </select></label>
      </div>
      {!issues.length && <p>{copy.issueNone}</p>}
      {issues.map(issue => <IssueCard key={issue.id} issue={issue} item={assessment.template.items.find(item => item.id === issue.itemId)} {...{ copy, language }}
        change={patch => update({ issues: assessment.issues.map(entry => entry.id === issue.id ? updateIssue(entry, patch, assessment.id) : entry) })} />)}
    </section>
    <Actions {...{ assessment, update, language, copy }} onlyOpen={filter === 'actionFilter'}
      setOnlyOpen={enabled => changeFilter(enabled ? 'actionFilter' : 'all')} makeId={() => 'manual:' + crypto.randomUUID()} />
    <Decision {...{ assessment, update, language }} />
    <Outputs {...{ assessment, copy, language }} />
  </>;
}

export default function GateChecker() {
  const { language, methods } = useLocale();
  const copy = getGateCopy(language);
  const [initial] = useState(openWorkspace);
  const [data, setData] = useState(initial.data);
  const [gate, chooseGate] = useState(gates[0].id);
  const [message, setMessage] = useState(initial.blocked ? 'storageError' : '');
  const baseline = useRef(initial.baseline);
  const latest = useRef(data);
  const fileInput = useRef(null);
  const assessment = data.records.find(record => record.id === data.active);

  function save(next, success = '') {
    latest.current = next;
    setData(next);
    if (initial.blocked) return setMessage('storageError');
    try {
      if (localStorage.getItem(storageKey) !== baseline.current) return setMessage('conflict');
      const value = JSON.stringify(next);
      localStorage.setItem(storageKey, value);
      baseline.current = value;
      setMessage(success);
    } catch {
      setMessage('saveError');
    }
  }

  function insert(record, success) {
    save({ active: record.id, records: [record, ...latest.current.records] }, success);
  }

  function update(patch) {
    save({ ...data, records: data.records.map(record => record.id === data.active ?
      { ...record, ...patch, updated: new Date().toISOString() } : record) });
  }

  async function loadFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      if (file.size > 12_000_000) throw new Error('invalid');
      insert(importCopy(decodeAssessment(await file.text())), 'imported');
    } catch (error) {
      setMessage(error.message === 'incompatible' ? 'incompatible' : 'invalid');
    }
  }

  function remove() {
    if (!window.confirm(copy.deleteConfirm)) return;
    const records = data.records.filter(record => record.id !== data.active);
    save({ records, active: records[0]?.id ?? '' });
  }

  return <div className="sg">
    <header className="page-heading"><h1>{copy.title}</h1><p>{copy.intro}</p></header>
    <div className="sg-intro"><p>{copy.generic}</p><a className="back" href={pamUrl('checklist')}>{copy.story} →</a></div>
    <section className="sg-panel sg-workspace" aria-labelledby="sg-workspace-title">
      <h2 id="sg-workspace-title">{copy.library}</h2>
      <p className="sg-note">{copy.privacy}</p>
      {data.records.length > 0 && <label className="sg-field">{copy.active}
        <select value={data.active} onChange={event => save({ ...data, active: event.target.value })}>
          <option value="">{copy.select}</option>
          {data.records.map(item => <option key={item.id} value={item.id}>{item.context.project || copy.untitled} · {item.template[language][0]} · {item.context.date}</option>)}
        </select>
      </label>}
      <div className="sg-toolbar">
        <TemplateSelect gate={gate} setGate={chooseGate} {...{ copy, language }} />
        <button className="button" type="button" onClick={() => insert(makeAssessment(gate))}>{copy.create}</button>
        <button className="button secondary" type="button" onClick={() => fileInput.current.click()}>{copy.import}</button>
        <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={loadFile} />
      </div>
      {assessment && <>
        <div className="sg-toolbar">
          <button className="button secondary" type="button" onClick={() => save(data, 'saved')}>{copy.save}</button>
          <button className="button secondary" type="button" onClick={() => insert(carryAssessment(assessment, gate))}>{copy.carry}</button>
          <button className="sg-plain" type="button" onClick={remove}>{copy.delete}</button>
        </div>
        <p className="sg-note">{copy.carryHelp}</p>
      </>}
      <p className="sg-message" role="status">{copy[message]}</p>
    </section>
    {assessment && <Assessment key={assessment.id} {...{ assessment, update, methods, copy, language }} />}
  </div>;
}

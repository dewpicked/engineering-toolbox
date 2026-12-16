import { useState } from 'react';
import { methodUrl } from '../catalog.js';
import { localItem } from './templates.js';
import { getGateCopy, statusLabels } from './copy.js';
import {
  actionFields, consolidatedActions, decisionFields, issueFields, makeResponse, mergeActions,
  needsEvidence, responseAddressed, responseFields,
} from './model.js';
import { communicationText } from './report.js';
import { CopyText, Field, Fields, StatusField } from './Fields.jsx';

export function ResponseCard({ item, assessment, update, addIssue, methods, copy, language }) {
  const response = assessment.responses[item.id] ?? makeResponse();
  const content = localItem(item, language);
  const related = assessment.issues.find(issue => issue.itemId === item.id);
  const adjust = (name, value) => update({ responses: {
    ...assessment.responses, [item.id]: { ...response, [name]: value },
  } });
  const needsRationale = [response.deliverable, response.knowledge].includes('na') && !response.rationale.trim();
  const showMethods = needsEvidence(response) || response.uncertainty.trim();
  return <article className="sg-question" id={item.id}>
    <header>
      <h3>{content.question}</h3>
      <span className="sg-badge">{responseAddressed(response) ? copy.assessed : null}</span>
    </header>
    <div className="sg-grid">
      {['deliverable', 'knowledge'].map(name => <StatusField key={name} name={name} value={response[name]} change={value => adjust(name, value)} {...{ copy, language }} />)}
    </div>
    {needsRationale && <div className="sg-inline-note"><p>{copy.naHelp}</p><Field name="rationale" record={response} change={adjust} copy={copy} /></div>}
    {response.criticality === 'mandatory' && <p className="sg-alert">{copy.mandatory}</p>}
    <details>
      <summary>{copy.details}</summary>
      <div className="sg-guidance">
        <p><strong>{copy.purpose}</strong> {content.purpose}</p>
        <p><strong>{copy.expected}</strong> {content.document}</p>
        <p><strong>{copy.expectedKnowledge}</strong> {content.evidence}</p>
        <p><strong>{copy.guidance}</strong> {content.guide} {content.consequences} {content.criticality}</p>
      </div>
      <StatusField name="criticality" value={response.criticality} change={value => adjust('criticality', value)} {...{ copy, language }} />
      <Fields fields={responseFields} record={response} change={adjust} copy={copy} />
    </details>
    {showMethods && item.methods.some(id => methods.some(method => method.id === id)) && <div className="sg-methods">
      <strong>{copy.suggested}</strong>
      {item.methods.flatMap(id => {
        const method = methods.find(entry => entry.id === id);
        return method ? [<a key={id} href={methodUrl(id, '/stage-gate-checker#' + item.id)}>{method.title} →</a>] : [];
      })}
    </div>}
    {related ? <a className="back" href={'#issue-' + related.id}>{copy.issueLinked} →</a> :
      <button className="sg-plain" type="button" onClick={() => addIssue(item.id)}>{copy.issueFrom} +</button>}
  </article>;
}

export function IssueCard({ issue, item, change, copy, language }) {
  const adjust = (name, value) => change({ [name]: value });
  const disabledAcceptance = issue.criticality === 'mandatory' || issue.communication === 'pending' ||
    !issue.authority.trim() || !issue.acceptanceRef.trim() || !issue.communicationRecord.trim();
  const disabledClosure = !issue.closure.trim() || !issue.reviewRecord.trim() || (issue.carriedFrom && !issue.reviewedHere);
  const reviewAllowed = Boolean(issue.reviewRecord.trim());
  const statusFields = { copy, language };
  return <article className="sg-issue" id={'issue-' + issue.id}>
    <header><h3>{issue.uncertainty || copy.issue}</h3><span className="sg-badge">{statusLabels.riskStatus[language][issue.riskStatus]}</span></header>
    <p className="sg-id">ID {issue.id}{item && <> · <a href={'#' + item.id}>{item[language][0]}</a></>}</p>
    {issue.carriedFrom && <p className="sg-alert">{copy.carried} · {issue.reviewedHere ? issue.reviewedAt : copy.carriedReview}</p>}
    {issue.criticality === 'mandatory' && <p className="sg-alert">{copy.mandatory}</p>}
    <Fields fields={['uncertainty', 'consequences', 'permitted', 'restricted']} record={issue} change={adjust} copy={copy} />
    <StatusField name="criticality" value={issue.criticality} change={value => adjust('criticality', value)} {...statusFields} />
    <details>
      <summary>{copy.details}</summary>
      <Fields fields={issueFields.filter(field => !['uncertainty', 'consequences', 'permitted', 'restricted', 'recipients', 'communicationRecord', 'authority', 'acceptanceRef', 'acceptanceConditions', 'reviewRecord', 'closure', 'review'].includes(field))} record={issue} change={adjust} copy={copy} />
    </details>
    <details>
      <summary>{copy.communicationSummary}</summary>
      <Fields fields={['recipients', 'communicationRecord']} record={issue} change={adjust} copy={copy} />
      <StatusField name="communication" value={issue.communication} change={value => adjust('communication', value)} disabled={issue.communicationRecord.trim() ? [] : ['sent', 'acknowledged']} {...statusFields} />
      <p className="sg-note">{copy.communicationHelp}</p>
      <label className="sg-field">{copy.communicationSummary}<textarea readOnly rows="6" value={communicationText(issue, language)} /></label>
      <CopyText value={communicationText(issue, language)} copy={copy} /><span className="sg-message" role="status" />
    </details>
    <details>
      <summary>{copy.authority} · {copy.riskStatus}</summary>
      <Fields fields={['authority', 'acceptanceRef', 'acceptanceConditions', 'closure', 'review', 'reviewRecord']} record={issue} change={adjust} copy={copy} />
      {issue.carriedFrom && !issue.reviewedHere && <button className="button secondary" type="button" disabled={!reviewAllowed} onClick={() => change({ reviewedHere: true })}>{copy.reviewHere}</button>}
      <StatusField name="riskStatus" value={issue.riskStatus} change={value => adjust('riskStatus', value)}
        disabled={[...(disabledAcceptance ? ['accepted'] : []), ...(disabledClosure ? ['closed'] : []), ...(issue.communication === 'pending' ? ['communicated'] : [])]} {...statusFields} />
      <p className="sg-note">{copy.acceptanceHelp} {copy.closeHelp}</p>
    </details>
    {issue.history.length > 0 && <details>
      <summary>{copy.history}</summary>
      <ol className="sg-history">{issue.history.map(({ at, record, assessmentId }, i) => <li key={at + i}>
        <strong>{at.slice(0, 10)} · {statusLabels.riskStatus[language][record.riskStatus]}</strong>
        <span className="sg-id">{assessmentId}</span>
        <dl>{['evidence', 'riskOwner', 'actionOwner', 'restricted', 'acceptanceRef', 'acceptanceConditions', 'closure', 'reviewRecord'].filter(key => record[key]).map(key => (
          <div key={key}><dt>{copy[key]}</dt><dd>{record[key]}</dd></div>
        ))}</dl>
      </li>)}</ol>
    </details>}
  </article>;
}

export function Actions({ assessment, update, makeId, language, copy, onlyOpen, setOnlyOpen }) {
  const [picked, setPicked] = useState([]);
  const list = consolidatedActions(assessment);
  const actions = onlyOpen ? list.filter(action => action.actionStatus !== 'done') : list;
  function edit(action, name, value) {
    update({ actions: { ...assessment.actions, [action.id]: { ...action, [name]: value } } });
  }
  return <section className="sg-panel" id="actions" aria-labelledby="sg-actions-title">
    <h2 id="sg-actions-title">{copy.actions}</h2>
    <div className="sg-toolbar">
      <button className="button secondary" type="button" onClick={() => {
        const id = makeId();
        update({ actions: { ...assessment.actions, [id]: {
          ...Object.fromEntries(actionFields.map(key => [key, ''])), id, sources: [id], actionStatus: 'open',
        } } });
      }}>{copy.actionAdd}</button>
      <label className="sg-check"><input type="checkbox" checked={onlyOpen} onChange={event => { setOnlyOpen(event.target.checked); setPicked([]); }} /> {copy.actionFilter}</label>
      {actions.length > 1 && <button className="button secondary" type="button" disabled={actions.filter(action => picked.includes(action.id)).length < 2}
        onClick={() => { update({ actions: mergeActions(assessment, actions.filter(action => picked.includes(action.id)).map(action => action.id)) }); setPicked([]); }}>{copy.merge}</button>}
    </div>
    {!actions.length && <p>{copy.actionNone}</p>}
    {actions.map(action => <details className="sg-action" key={action.id}>
      <summary>{action.description || copy.description} · {statusLabels.actionStatus[language][action.actionStatus]}</summary>
      <p className="sg-id">ID {action.id} · {copy.actionTrace} {action.sources.join(', ')}</p>
      <label className="sg-check"><input type="checkbox" checked={picked.includes(action.id)}
        onChange={event => setPicked(event.target.checked ? [...picked, action.id] : picked.filter(id => id !== action.id))} /> {copy.selectAction}</label>
      <Fields fields={actionFields.filter(key => key !== 'actionStatus')} record={action} change={(key, value) => edit(action, key, value)} copy={copy} />
      <StatusField name="actionStatus" value={action.actionStatus} change={value => edit(action, 'actionStatus', value)} {...{ copy, language }} />
    </details>)}
  </section>;
}

export function Decision({ assessment, update, language }) {
  const copy = getGateCopy(language);
  const { decision, history } = assessment;
  const adjust = (name, value) => {
    const next = { ...decision, [name]: value };
    if (!next.authority.trim() || !next.date) next.status = 'pending';
    update({ decision: next });
  };
  return <section className="sg-panel" id="decision" aria-labelledby="sg-decision-title">
    <h2 id="sg-decision-title">{copy.decision}</h2>
    <p>{copy.decisionHelp}</p>
    <details open={decision.status !== 'pending' || undefined}>
      <summary>{statusLabels.decisionStatus[language][decision.status]}</summary>
      <Fields fields={decisionFields} record={decision} change={adjust} copy={copy} />
      <StatusField name="decisionStatus" value={decision.status} change={value => adjust('status', value)}
        disabled={decision.authority.trim() && decision.date ? [] : ['go','conditional','recycle','hold','stop']} {...{ copy, language }} />
      {(!decision.authority.trim() || !decision.date) && <p className="sg-note">{copy.authorityRequired}</p>}
      <p className="sg-note">{copy.issueSafety}</p>
    </details>
    {history.length > 0 && <details><summary>{copy.history}</summary>
      <ol className="sg-history">{history.map(({ assessmentId, at, decision: previous }, i) =>
        <li key={assessmentId + i}>{at.slice(0, 10)} · {statusLabels.decisionStatus[language][previous.status]}
          <p>{previous.authority} {previous.rationale}</p>
          <p>{previous.scope} {previous.restricted}</p>
          <p className="sg-id">{assessmentId}</p>
        </li>)}</ol>
    </details>}
  </section>;
}

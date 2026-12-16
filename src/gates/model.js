import { gates, templateVersion } from './templates.js';

export const schemaVersion = 1;
export const storageKey = 'engineering-toolbox-gate-assessments-v1';
export const deliverableStatuses = ['unassessed', 'supported', 'partial', 'missing', 'na'];
export const knowledgeStatuses = [...deliverableStatuses, 'contradicted'];
export const criticalities = ['unclassified', 'minor', 'follow-up', 'acceptance', 'blocking', 'mandatory'];
export const riskStatuses = ['identified', 'communicated', 'reviewed', 'accepted', 'declined', 'reduced', 'closed'];
export const communicationStatuses = ['pending', 'sent', 'acknowledged'];
export const decisions = ['pending', 'go', 'conditional', 'recycle', 'hold', 'stop'];

export const contextFields = ['project', 'date', 'scope', 'context', 'recommendation'];
export const responseFields = ['evidence', 'rationale', 'uncertainty', 'consequences', 'action', 'owner', 'due', 'review'];
export const issueFields = [
  'uncertainty', 'why', 'evidence', 'consequences', 'technical', 'schedule', 'cost', 'qualitySafety', 'affected',
  'permitted', 'restricted', 'riskOwner', 'actionOwner', 'action', 'due', 'closure', 'review', 'escalation',
  'recipients', 'communicationRecord', 'authority', 'acceptanceRef', 'acceptanceConditions', 'reviewRecord',
];
export const actionFields = ['description', 'objective', 'owner', 'due', 'priority', 'dependencies', 'closure', 'actionStatus'];
export const decisionFields = ['date', 'authority', 'rationale', 'evidence', 'scope', 'permitted', 'restricted', 'accepted', 'conditions', 'followup', 'review'];

const blank = keys => Object.fromEntries(keys.map(key => [key, '']));
const now = () => new Date().toISOString();
const localDate = () => new Intl.DateTimeFormat('sv-SE').format(new Date());
const uid = () => globalThis.crypto.randomUUID();

export function makeAssessment(gateId = gates[0].id) {
  const template = gates.find(gate => gate.id === gateId);
  return {
    id: uid(), schemaVersion, templateVersion, gateId, template, created: now(), updated: now(),
    context: { ...blank(contextFields), date: localDate() },
    responses: {}, issues: [], actions: {}, decision: { ...blank(decisionFields), status: 'pending' },
    history: [],
  };
}

export function makeResponse() {
  return { ...blank(responseFields), deliverable: 'unassessed', knowledge: 'unassessed', criticality: 'unclassified' };
}

export function makeIssue(itemId = '', response = makeResponse()) {
  return {
    ...blank(issueFields), id: uid(), itemId, criticality: response.criticality, riskStatus: 'identified',
    communication: 'pending', carriedFrom: '', reviewedHere: false, reviewedAt: '', history: [],
    uncertainty: response.uncertainty, evidence: response.evidence, consequences: response.consequences,
    action: response.action, actionOwner: response.owner, due: response.due, review: response.review,
  };
}

export function needsEvidence(response) {
  return ['partial', 'missing', 'contradicted'].includes(response?.knowledge);
}

export function responseAddressed(response) {
  return Boolean(response && ![response.deliverable, response.knowledge].includes('unassessed') &&
    (![response.deliverable, response.knowledge].includes('na') || response.rationale.trim()));
}

export function consequential(criticality) {
  return ['acceptance', 'blocking', 'mandatory'].includes(criticality);
}

export function issueOpen(issue) {
  return issue.riskStatus !== 'closed' || (issue.carriedFrom && !issue.reviewedHere);
}

export function pendingCommunication(issue) {
  return issueOpen(issue) && (consequential(issue.criticality) || issue.recipients.trim()) && issue.communication === 'pending';
}

export function pendingAcceptance(issue) {
  return issueOpen(issue) && ['acceptance', 'blocking'].includes(issue.criticality) &&
    !['accepted', 'reduced'].includes(issue.riskStatus);
}

export function updateIssue(issue, patch, assessmentId) {
  const next = { ...issue, ...patch };
  if (!next.communicationRecord.trim()) next.communication = 'pending';
  if (next.riskStatus === 'communicated' && next.communication === 'pending') next.riskStatus = 'identified';
  // Acceptance is tied to the authority and decision that were actually recorded.
  if (next.riskStatus === 'accepted' && (next.criticality === 'mandatory' || !next.authority.trim() || !next.acceptanceRef.trim() ||
    next.communication === 'pending' || !next.communicationRecord.trim() ||
    (issue.riskStatus === 'accepted' && ['authority', 'acceptanceRef', 'uncertainty', 'consequences', 'technical', 'schedule', 'cost',
      'qualitySafety', 'affected', 'permitted', 'restricted', 'closure', 'acceptanceConditions', 'criticality'].some(key => next[key] !== issue[key])))) {
    next.riskStatus = 'identified';
  }
  if (next.riskStatus === 'closed' && (!next.closure.trim() || !next.reviewRecord.trim() ||
    (next.carriedFrom && !next.reviewedHere))) {
    next.riskStatus = 'identified';
  }
  if (patch.reviewedHere && !issue.reviewedHere) next.reviewedAt = now();
  const tracked = ['criticality', 'riskStatus', 'communication', 'reviewedHere'];
  if (tracked.some(key => next[key] !== issue[key])) {
    const { history, ...record } = issue;
    next.history = [...history, { assessmentId, at: now(), record }];
  }
  return next;
}

export function carryAssessment(assessment, gateId = assessment.gateId) {
  const next = makeAssessment(gateId);
  const issues = assessment.issues.filter(issueOpen);
  const related = new Set(issues.map(issue => 'issue:' + issue.id));
  const actions = Object.fromEntries(consolidatedActions(assessment)
    .filter(action => action.sources.some(source => related.has(source)))
    .map(action => [action.id, action]));
  return {
    ...next, context: { ...next.context, project: assessment.context.project, context: assessment.context.context },
    issues: issues.map(issue => ({
      ...issue, carriedFrom: assessment.id, reviewedHere: false, reviewedAt: '',
      history: [...issue.history, {
        assessmentId: assessment.id, at: now(), record: Object.fromEntries(Object.entries(issue).filter(([key]) => key !== 'history')),
      }],
    })),
    actions,
    history: [...assessment.history, { assessmentId: assessment.id, gateId: assessment.gateId, at: now(), decision: assessment.decision }],
  };
}

function derivedAction(id, description, owner, due, closure, objective) {
  return { ...blank(actionFields), id, sources: [id], description, owner, due, closure, objective, actionStatus: 'open' };
}

export function consolidatedActions(assessment) {
  const saved = Object.values(assessment.actions);
  const covered = new Set(saved.flatMap(action => action.sources));
  const derived = [
    ...Object.entries(assessment.responses).filter(([, response]) => response.action.trim())
      .map(([id, response]) => derivedAction('item:' + id, response.action, response.owner, response.due, '', response.uncertainty)),
    ...assessment.issues.filter(issue => issue.action.trim())
      .map(issue => derivedAction('issue:' + issue.id, issue.action, issue.actionOwner, issue.due, issue.closure, issue.uncertainty)),
  ];
  return [...saved, ...derived.filter(action => !covered.has(action.id))];
}

export function mergeActions(assessment, ids) {
  const selected = consolidatedActions(assessment).filter(action => ids.includes(action.id));
  if (selected.length < 2) return assessment.actions;
  const merged = {
    ...Object.fromEntries(actionFields.map(key => [key, [...new Set(selected.map(action => action[key]).filter(Boolean))].join('\n')])),
    id: uid(), sources: [...new Set(selected.flatMap(action => action.sources))],
    actionStatus: selected.every(action => action.actionStatus === 'done') ? 'done' : 'open',
  };
  if (selected.some(action => action.due !== merged.due)) {
    merged.due = selected.map(action => action.due).filter(Boolean).sort()[0] || '';
  }
  return { ...Object.fromEntries(Object.entries(assessment.actions).filter(([id]) => !ids.includes(id))), [merged.id]: merged };
}

export function overview(assessment) {
  const { items } = assessment.template;
  const itemsIn = fn => items.filter(item => fn(assessment.responses[item.id] ?? makeResponse(), item)).map(item => item.id);
  const issues = assessment.issues.filter(issueOpen);
  const assessed = itemsIn(responseAddressed);
  return {
    total: items.length, assessed,
    unassessed: itemsIn(response => !responseAddressed(response)),
    evidence: itemsIn(response => needsEvidence(response) || response.deliverable === 'missing'),
    critical: itemsIn((response, item) => consequential(response.criticality) &&
      (response.knowledge !== 'supported' || response.deliverable !== 'supported') &&
      !issues.some(issue => issue.itemId === item.id && issue.criticality === response.criticality)),
    deliverable: Object.fromEntries(deliverableStatuses.map(status => [status, itemsIn(response => response.deliverable === status).length])),
    knowledge: Object.fromEntries(knowledgeStatuses.map(status => [status, itemsIn(response => response.knowledge === status).length])),
    issues, criticalIssues: issues.filter(issue => consequential(issue.criticality)),
    communication: issues.filter(pendingCommunication), acceptance: issues.filter(pendingAcceptance),
    restricted: issues.filter(issue => issue.restricted.trim()),
    carried: issues.filter(issue => issue.carriedFrom),
    actions: consolidatedActions(assessment).filter(action => action.actionStatus !== 'done'),
  };
}

const object = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const string = value => typeof value === 'string';
const fields = (value, names) => object(value) && names.every(key => string(value[key]));
const keys = (value, names) => names.every(key => Object.hasOwn(value, key));
const validDecision = entry => fields(entry, decisionFields) && decisions.includes(entry.status) &&
  (entry.status === 'pending' || Boolean(entry.authority.trim() && entry.date));
const stringArray = value => Array.isArray(value) && value.every(string);
const validLocale = (value, count) => stringArray(value) && value.length === count;
const validId = value => string(value) && /^[a-zA-Z0-9][a-zA-Z0-9:.-]{0,135}$/.test(value) &&
  !Object.hasOwn(Object.prototype, value);
const validEntry = (entry, gateId) => fields(entry, ['id', 'category', 'gate']) && validId(entry.id) && entry.gate === gateId &&
  validLocale(entry.en, 2) && validLocale(entry.sv, 2) && stringArray(entry.methods) &&
  (!Object.hasOwn(entry, 'guidance') || (object(entry.guidance) && ['en', 'sv'].every(language =>
    fields(entry.guidance[language], ['category', 'document', 'purpose', 'guide', 'consequences', 'criticality'])))) &&
  ['mandate', 'requirements', 'solution', 'risk', 'delivery'].includes(entry.category);
const validTemplate = (value, gateId) => object(value) && value.id === gateId && Number.isInteger(value.number) && value.number > 0 &&
  validLocale(value.en, 2) && validLocale(value.sv, 2) && Array.isArray(value.items) && value.items.length > 0 &&
  value.items.every(item => validEntry(item, gateId)) && new Set(value.items.map(item => item.id)).size === value.items.length;
const validResponse = value => fields(value, responseFields) && deliverableStatuses.includes(value.deliverable) &&
  knowledgeStatuses.includes(value.knowledge) && criticalities.includes(value.criticality);
const validIssueRecord = value => fields(value, ['id', 'itemId', 'carriedFrom', 'reviewedAt', ...issueFields]) && validId(value.id) &&
  (!value.itemId || validId(value.itemId)) && (!value.carriedFrom || validId(value.carriedFrom)) &&
  typeof value.reviewedHere === 'boolean' && criticalities.includes(value.criticality) &&
  riskStatuses.includes(value.riskStatus) && communicationStatuses.includes(value.communication) &&
  (value.communication === 'pending' || Boolean(value.communicationRecord.trim())) &&
  (value.riskStatus !== 'accepted' || (value.criticality !== 'mandatory' && value.communication !== 'pending' &&
    Boolean(value.authority.trim() && value.acceptanceRef.trim() && value.communicationRecord.trim()))) &&
  (value.riskStatus !== 'closed' || Boolean(value.closure.trim() && value.reviewRecord.trim() && (!value.carriedFrom || value.reviewedHere)));
const validIssue = value => validIssueRecord(value) && Array.isArray(value.history) && value.history.every(entry =>
  fields(entry, ['assessmentId', 'at']) && validIssueRecord(entry.record));
const validAction = (value, id) => fields(value, actionFields) && validId(id) && value.id === id &&
  stringArray(value.sources) && value.sources.length > 0 && value.sources.every(validId) && ['open', 'doing', 'done'].includes(value.actionStatus);

export function decodeAssessment(source) {
  const value = typeof source === 'string' ? JSON.parse(source) : source;
  if (!object(value) || !keys(value, ['schemaVersion', 'template', 'gateId', 'context', 'responses', 'issues', 'actions', 'decision', 'history'])) {
    throw new Error('invalid');
  }
  if (value.schemaVersion !== schemaVersion) throw new Error('incompatible');
  if (!fields(value, ['id', 'gateId', 'templateVersion', 'created', 'updated']) || !validId(value.id) || !validId(value.gateId) ||
    !value.templateVersion.trim() || !validTemplate(value.template, value.gateId) || !fields(value.context, contextFields) ||
    !object(value.responses) || !Object.entries(value.responses).every(([id, response]) => value.template.items.some(item => item.id === id) && validResponse(response)) ||
    !Array.isArray(value.issues) || !value.issues.every(validIssue) || new Set(value.issues.map(issue => issue.id)).size !== value.issues.length ||
    !object(value.actions) || !Object.entries(value.actions).every(([id, action]) => validAction(action, id)) ||
    !validDecision(value.decision) || !Array.isArray(value.history) ||
    !value.history.every(entry => fields(entry, ['assessmentId', 'gateId', 'at']) && validDecision(entry.decision))) {
    throw new Error('invalid');
  }
  return value;
}

export function compareTemplate(assessment, language) {
  const current = gates.find(gate => gate.id === assessment.gateId);
  const saved = new Map(assessment.template.items.map(item => [item.id, item]));
  const live = new Map((current?.items ?? []).map(item => [item.id, item]));
  const common = [...saved.keys()].filter(id => live.has(id));
  return {
    differs: assessment.templateVersion !== templateVersion || JSON.stringify(assessment.template) !== JSON.stringify(current),
    added: [...live.keys()].filter(id => !saved.has(id)).map(id => live.get(id)[language][0]),
    removed: [...saved.keys()].filter(id => !live.has(id)).map(id => saved.get(id)[language][0]),
    changed: common.filter(id => JSON.stringify(saved.get(id)) !== JSON.stringify(live.get(id))).map(id => saved.get(id)[language][0]),
  };
}

export function importCopy(assessment) {
  // A new local ID prevents import from replacing a draft or rewriting its history.
  return { ...assessment, id: uid(), importedFrom: assessment.importedFrom ?? assessment.id };
}

export function readLibrary(storage) {
  const raw = storage.getItem(storageKey);
  if (!raw) return { active: '', records: [] };
  const library = JSON.parse(raw);
  if (!object(library) || !string(library.active) || !Array.isArray(library.records)) throw new Error('invalid');
  return { ...library, records: library.records.map(decodeAssessment) };
}

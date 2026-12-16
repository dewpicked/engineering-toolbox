import { getGateCopy, statusLabels } from './copy.js';
import { localItem } from './templates.js';
import { actionFields, consolidatedActions, decisionFields, issueFields, makeResponse, overview, responseFields } from './model.js';

const entries = (object, fields, copy) => fields.filter(key => object[key]?.trim()).map(key => [copy[key], object[key]]);
const getStatus = (language, key, value) => statusLabels[key][language][value];

export function communicationText(issue, language) {
  const copy = getGateCopy(language);
  const items = ['uncertainty', 'why', 'consequences', 'technical', 'schedule', 'cost', 'qualitySafety', 'affected',
    'permitted', 'restricted', 'action', 'riskOwner', 'actionOwner', 'recipients', 'authority', 'acceptanceConditions', 'closure', 'review', 'escalation'];
  return [
    copy.issue + ' ' + issue.id,
    ...items.map(key => copy[key] + ' — ' + (issue[key]?.trim() || copy.blank)),
    copy.communication + ' — ' + getStatus(language, 'communication', issue.communication),
    copy.riskStatus + ' — ' + getStatus(language, 'riskStatus', issue.riskStatus),
  ].join('\n');
}

function labelledText(rows) {
  return rows.map(([label, value]) => ({ text: [{ text: label + ' — ', bold: true }, value], margin: [0, 0, 0, 3] }));
}

const section = text => ({ text, style: 'section', headlineLevel: 1 });
const sub = text => ({ text, style: 'sub', headlineLevel: 2 });

export function buildGateReport(assessment, language) {
  const copy = getGateCopy(language);
  const summary = overview(assessment);
  const [gate, question] = assessment.template[language];
  const issueList = list => list.flatMap(issue => [
    sub((issue.uncertainty || copy.issue) + ' · ' + issue.id),
    ...labelledText([
      [copy.criticality, getStatus(language, 'criticality', issue.criticality)],
      [copy.communication, getStatus(language, 'communication', issue.communication)],
      [copy.riskStatus, getStatus(language, 'riskStatus', issue.riskStatus)],
      ...(issue.carriedFrom ? [[copy.carried, issue.carriedFrom], [copy.carriedReview, issue.reviewedAt || copy.blank]] : []),
      ...entries(issue, issueFields.filter(key => key !== 'uncertainty'), copy),
    ]),
  ]);
  const distributions = key => Object.entries(summary[key]).map(([status, count]) => [
    getStatus(language, key, status), String(count),
  ]);
  const distributionParagraphs = key => labelledText(distributions(key));
  const content = [
    { text: copy.reportName.toUpperCase(), style: 'kicker' },
    { text: assessment.context.project || copy.untitled, style: 'title' },
    { text: copy.gate + ' ' + assessment.template.number + ' · ' + gate, style: 'lead' },
    { text: question, margin: [0, 3, 0, 6] },
    { text: copy.generic, color: '#526067', margin: [0, 0, 0, 8] },
    ...labelledText(entries(assessment.context, ['date', 'scope', 'context'], copy)),
    section(copy.overview),
    ...labelledText([
      [copy.total, String(summary.total)], [copy.assessed, String(summary.assessed.length)], [copy.unassessed, String(summary.unassessed.length)],
    ]),
    section(copy.critical),
    ...summary.critical.map(id => {
      const item = assessment.template.items.find(entry => entry.id === id);
      return { text: item[language][0] + ' · ' + getStatus(language, 'criticality', assessment.responses[id].criticality) + ' (' + id + ')' };
    }),
    ...(!summary.critical.length && !summary.criticalIssues.length ? [{ text: copy.issueNone }] : []),
    ...summary.criticalIssues.flatMap(issue => [
      sub(issue.uncertainty || copy.issue),
      ...labelledText([
        [copy.criticality, getStatus(language, 'criticality', issue.criticality)],
        [copy.restricted, issue.restricted || copy.blank],
        [copy.communication, getStatus(language, 'communication', issue.communication)],
        [copy.riskStatus, getStatus(language, 'riskStatus', issue.riskStatus)],
      ]),
    ]),
    section(copy.restrictedFilter),
    ...(!summary.restricted.length ? [{ text: copy.blank }] :
      labelledText(summary.restricted.flatMap(issue => [
        [copy.issue + ' ' + issue.id, issue.uncertainty || copy.blank],
        [copy.permitted, issue.permitted || copy.blank], [copy.restricted, issue.restricted],
      ]))),
    ...(summary.critical.some(id => assessment.responses[id].criticality === 'mandatory') || summary.criticalIssues.some(issue => issue.criticality === 'mandatory')
      ? [{ text: copy.mandatory, bold: true, color: '#78372a' }] : []),
    ...(assessment.context.recommendation.trim() ? [section(copy.recommendation), { text: assessment.context.recommendation }] : []),
    section(copy.decision),
    { text: copy.decisionHelp, color: '#526067' },
    ...labelledText([[copy.decisionStatus, getStatus(language, 'decisionStatus', assessment.decision.status)], ...entries(assessment.decision, decisionFields, copy)]),
    section(copy.communicationSummary),
    ...summary.issues.filter(issue => summary.criticalIssues.includes(issue) || issue.recipients.trim()).flatMap(issue => [
      sub(issue.uncertainty || copy.issue),
      ...labelledText([
        [copy.communication, getStatus(language, 'communication', issue.communication)],
        [copy.riskStatus, getStatus(language, 'riskStatus', issue.riskStatus)],
        ...entries(issue, ['recipients', 'communicationRecord', 'authority', 'acceptanceRef', 'acceptanceConditions', 'escalation', 'review'], copy),
      ]),
    ]),
    ...(!summary.issues.length ? [{ text: copy.issueNone }] : []),
    section(copy.issues),
    ...issueList(summary.issues),
    ...(!summary.issues.length ? [{ text: copy.issueNone }] : []),
    section(copy.carried),
    ...labelledText(summary.carried.map(issue => [issue.id, (issue.uncertainty || copy.blank) + '\n' + copy.carriedReview + ' — ' + (issue.reviewedAt || copy.blank)])),
    ...(!summary.carried.length ? [{ text: copy.issueNone }] : []),
    section(copy.actions),
    ...(!consolidatedActions(assessment).length ? [{ text: copy.actionNone }] : []),
    ...consolidatedActions(assessment).flatMap(action => [
      sub(action.description || copy.description),
      ...labelledText([
        [copy.issue + ' / ID', action.id], [copy.actionTrace, action.sources.join(', ')],
        [copy.actionStatus, getStatus(language, 'actionStatus', action.actionStatus)],
        ...entries(action, actionFields.filter(key => !['actionStatus', 'description'].includes(key)), copy),
      ]),
    ]),
    {
      columns: ['deliverable', 'knowledge'].map(key => ({
        width: '*', stack: [section(copy[key]), ...distributionParagraphs(key)],
      })),
      columnGap: 18,
    },
    { ...section(copy.appendix), id: 'assessment-appendix' },
    ...assessment.template.items.flatMap(item => {
      const response = assessment.responses[item.id] ?? makeResponse();
      const { question, category, evidence } = localItem(item, language);
      const responseRows = entries(response, responseFields, copy);
      const stack = [
        sub(question),
        { text: category + ' · ' + item.id, color: '#526067', fontSize: 9, margin: [0, 0, 0, 3] },
        ...labelledText([
          [copy.deliverable, getStatus(language, 'deliverable', response.deliverable)],
          [copy.knowledge, getStatus(language, 'knowledge', response.knowledge)],
          ...(response.criticality === 'unclassified' ? [] : [[copy.criticality, getStatus(language, 'criticality', response.criticality)]]),
          [copy.expectedKnowledge, evidence],
          ...responseRows,
        ]),
      ];
      return [{ stack, unbreakable: responseRows.reduce((length, [, value]) => length + value.length, 0) < 280 }];
    }),
  ];
  return {
    info: { title: copy.reportName, subject: gate, creator: 'Engineering Toolbox' },
    pageSize: 'A4',
    pageMargins: [44, 48, 44, 49],
    defaultStyle: { fontSize: 10.5, color: '#233238', lineHeight: 1.17 },
    styles: {
      kicker: { fontSize: 9, bold: true, color: '#245563', characterSpacing: 0.8, margin: [0, 0, 0, 7] },
      title: { fontSize: 23, bold: true, margin: [0, 0, 0, 7] },
      lead: { fontSize: 14, color: '#245563', bold: true },
      section: { fontSize: 15, bold: true, color: '#245563', margin: [0, 14, 0, 5] },
      sub: { fontSize: 11, bold: true, margin: [0, 9, 0, 5] },
    },
    footer: (page, pages) => ({
      columns: [{ text: 'Engineering Toolbox · ' + copy.title, color: '#526067' }, { text: page + ' / ' + pages, alignment: 'right' }],
      fontSize: 8, margin: [44, 13, 44, 0],
    }),
    pageBreakBefore: (current, container) => Boolean(current.headlineLevel && container.getFollowingNodesOnPage().length < 2),
    content,
  };
}

export function aiReviewText(assessment, language) {
  const copy = getGateCopy(language);
  const document = buildGateReport(assessment, language);
  const flat = value => Array.isArray(value) ? value.map(flat).join('') :
    typeof value === 'string' ? value : value?.text ? flat(value.text) :
      (value?.stack ?? value?.columns ?? []).map(flat).join('\n');
  return copy.promptText + '\n\n' + document.content.map(flat).filter(Boolean).join('\n');
}

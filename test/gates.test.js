import assert from 'node:assert/strict';
import test from 'node:test';
import pdfMake from 'pdfmake/build/pdfmake.js';
import fonts from 'pdfmake/build/vfs_fonts.js';
import { methods, methodContext, methodUrl, pamUrl, resolveRoute } from '../src/catalog.js';
import { getLocale } from '../src/locales.js';
import { getGateCopy } from '../src/gates/copy.js';
import { gates, localItem } from '../src/gates/templates.js';
import {
  carryAssessment, compareTemplate, consolidatedActions, decodeAssessment, importCopy, issueOpen,
  makeAssessment, makeIssue, makeResponse, mergeActions, overview, pendingAcceptance, pendingCommunication,
  readLibrary, responseAddressed, storageKey, updateIssue,
} from '../src/gates/model.js';
import { aiReviewText, buildGateReport, communicationText } from '../src/gates/report.js';
import { chapters } from '../src/pam/story.js';

const wellSupported = () => {
  const assessment = makeAssessment('concept');
  assessment.responses = Object.fromEntries(assessment.template.items.map(item => [
    item.id, { ...makeResponse(), knowledge: 'supported', deliverable: 'supported', evidence: 'EVD-2026-001' },
  ]));
  return assessment;
};

const risk = assessment => ({
  ...makeIssue('concept-risk'), uncertainty: 'Transport retention is unverified', criticality: 'acceptance',
  permitted: 'Supplier conversations', restricted: 'Tooling purchase', riskOwner: 'Engineering',
  actionOwner: 'Oscar', action: 'Verify R8', due: '2027-01-05', closure: 'Review evidence covering the agreed load profile',
  evidence: 'RIG-001 rev A', review: 'Before tooling', recipients: 'Manufacturing and Quality',
});
const accept = (issue, assessment) => updateIssue(issue, {
  communication: 'acknowledged', communicationRecord: 'Quality and Manufacturing acknowledged at gate',
  authority: 'Steering committee', acceptanceRef: 'DEC-014', riskStatus: 'accepted',
}, assessment.id);

test('Pam and the checker have local routes and preserve method back links', () => {
  for (const [path, page, label] of [[pamUrl('mandate'), 'pam', 'backPam'], ['/stage-gate-checker#concept-risk', 'gateChecker', 'backGate']]) {
    assert.equal(resolveRoute(new URL(path, 'https://example.test').pathname).page, page);
    const method = new URL(methodUrl('needs-analysis', path), 'https://example.test');
    assert.deepEqual(methodContext(method.search), { href: path, label });
    assert.ok(getLocale('sv').text[label]);
  }
});

test('story chapter mappings and the 60 bilingual gate items use real identifiers', () => {
  const known = new Set(methods.map(method => method.id));
  const ids = new Set();
  for (const gate of gates) {
    assert.equal(gate.items.length, 12);
    for (const item of gate.items) {
      assert.equal(item.gate, gate.id);
      assert.ok(!ids.has(item.id));
      ids.add(item.id);
      assert.ok(item.methods.every(id => known.has(id)));
      for (const language of ['en', 'sv']) {
        const content = localItem(item, language);
        assert.ok(content.question && content.evidence && content.criticality);
      }
    }
  }
  assert.equal(chapters.length, 11);
  for (const chapter of chapters) {
    assert.ok(chapter.methods.every(id => known.has(id)));
    for (const language of ['en', 'sv']) {
      assert.equal(chapter[language][6].length, 6);
      assert.ok(chapter.oscar.every(step => Boolean(getLocale(language).demo.steps[step - 1])));
    }
  }
});

test('A. fully supported evidence leaves the actual decision pending', () => {
  const assessment = wellSupported();
  const summary = overview(assessment);
  assert.equal(summary.assessed.length, summary.total);
  assert.equal(assessment.decision.status, 'pending');
  assert.equal(summary.knowledge.supported, summary.total);
});

test('B. a single consequential uncertainty is prominent independently of progress', () => {
  const assessment = wellSupported();
  assessment.issues.push(risk(assessment));
  const summary = overview(assessment);
  assert.equal(summary.assessed.length, summary.total);
  assert.equal(summary.criticalIssues.length, 1);
  assert.equal(summary.restricted[0].restricted, 'Tooling purchase');
  assert.ok(summary.actions.length);
});

test('C. controlled commitments record evidence, limits, actions and authorised acceptance separately', () => {
  const assessment = wellSupported();
  const initial = risk(assessment);
  const issue = accept(initial, assessment);
  assert.equal(issue.riskStatus, 'accepted');
  assert.equal(issue.acceptanceRef, 'DEC-014');
  assert.equal(issue.authority, 'Steering committee');
  assert.equal(issue.permitted, 'Supplier conversations');
  assert.equal(issue.restricted, 'Tooling purchase');
  assert.equal(issue.actionOwner, 'Oscar');
  assert.ok(issue.evidence && issue.closure && issue.review);
  assert.ok(issueOpen(issue));
  assert.equal(updateIssue(issue, { restricted: 'Production release' }, assessment.id).riskStatus, 'identified');
});

test('D. generating a communication summary never communicates or accepts risk', () => {
  const assessment = wellSupported();
  const issue = risk(assessment);
  assert.match(communicationText(issue, 'en'), /Communication pending/);
  assert.ok(pendingCommunication(issue));
  assert.ok(pendingAcceptance(issue));
  const edited = updateIssue(issue, { riskStatus: 'accepted', acceptanceRef: 'DEC-014' }, assessment.id);
  assert.equal(edited.riskStatus, 'identified');
  const cleared = updateIssue(accept(issue, assessment), { communicationRecord: '' }, assessment.id);
  assert.equal(cleared.communication, 'pending');
  assert.equal(cleared.riskStatus, 'identified');
});

test('E. a mandatory issue cannot be accepted as ordinary risk or hidden by a linked minor issue', () => {
  const assessment = wellSupported();
  const issue = { ...risk(assessment), criticality: 'mandatory' };
  const id = 'concept-risk';
  assessment.responses[id] = { ...makeResponse(), deliverable: 'supported', knowledge: 'contradicted', criticality: 'mandatory' };
  assessment.issues.push({ ...issue, criticality: 'minor' });
  assert.deepEqual(overview(assessment).critical, [id]);
  assert.equal(accept(issue, assessment).riskStatus, 'identified');
  assert.equal(pendingAcceptance(issue), false);
});

test('F. a follow-up preserves identity, evidence and restrictions and requires explicit review before closure', () => {
  const assessment = wellSupported();
  assessment.issues.push(accept(risk(assessment), assessment));
  assessment.decision = { ...assessment.decision, status: 'conditional', authority: 'Steering committee', date: '2026-12-16' };
  const next = carryAssessment(assessment, 'freeze');
  const [issue] = next.issues;
  assert.equal(issue.id, assessment.issues[0].id);
  for (const key of ['evidence', 'riskOwner', 'actionOwner', 'restricted', 'permitted', 'closure', 'acceptanceRef'])
    assert.equal(issue[key], assessment.issues[0][key]);
  assert.equal(issue.history.at(-1).record.riskStatus, 'accepted');
  assert.equal(next.history.at(-1).decision.status, 'conditional');
  assert.equal(issue.reviewedHere, false);
  assert.equal(updateIssue(issue, { riskStatus: 'closed', reviewRecord: 'EVD-R8' }, next.id).riskStatus, 'identified');
  const reviewed = updateIssue(issue, { reviewedHere: true, reviewRecord: 'EVD-R8' }, next.id);
  assert.equal(updateIssue(reviewed, { riskStatus: 'closed' }, next.id).riskStatus, 'closed');
  assert.deepEqual(decodeAssessment(JSON.stringify(next)), next);
});

test('G. not applicable requires rationale and remains a separate distribution', () => {
  const assessment = wellSupported();
  const id = assessment.template.items[0].id;
  assessment.responses[id].knowledge = 'na';
  assert.equal(responseAddressed(assessment.responses[id]), false);
  assert.ok(overview(assessment).unassessed.includes(id));
  assessment.responses[id].rationale = 'No physical interface in scope.';
  assert.equal(responseAddressed(assessment.responses[id]), true);
  assert.equal(overview(assessment).knowledge.na, 1);
  assert.equal(overview(assessment).knowledge.supported, assessment.template.items.length - 1);
});

test('H. a reopened local library restores records and selected assessment', () => {
  const assessment = wellSupported();
  const value = { active: assessment.id, records: [assessment, makeAssessment()] };
  const entries = new Map([[storageKey, JSON.stringify(value)]]);
  const storage = { getItem: id => entries.get(id) };
  assert.deepEqual(readLibrary(storage), value);
});

test('I. JSON round trip retains issues, decision and consolidated source references', () => {
  const assessment = wellSupported();
  const issue = accept(risk(assessment), assessment);
  assessment.issues.push(issue);
  assessment.responses['concept-risk'].action = 'Check R8';
  assessment.actions = mergeActions(assessment, consolidatedActions(assessment).map(action => action.id));
  assessment.decision = { ...assessment.decision, status: 'conditional', authority: 'Steering committee', date: '2026-12-16' };
  const imported = importCopy(decodeAssessment(JSON.stringify(assessment)));
  assert.notEqual(imported.id, assessment.id);
  const { importedFrom, ...snapshot } = imported;
  assert.equal(importedFrom, assessment.id);
  assert.deepEqual({ ...snapshot, id: assessment.id }, assessment);
  assert.equal(consolidatedActions(imported)[0].sources.length, 2);
});

test('J. malformed and incompatible data are rejected and older questions are preserved', () => {
  const assessment = wellSupported();
  assert.throws(() => decodeAssessment('{'));
  assert.throws(() => decodeAssessment('{}'), /invalid/);
  assert.throws(() => decodeAssessment({ ...assessment, schemaVersion: 999 }), /incompatible/);
  assert.throws(() => decodeAssessment({ ...assessment, actions: null }), /invalid/);
  const snapshot = structuredClone(assessment);
  snapshot.template.items[0].sv[0] = 'En äldre fråga';
  snapshot.templateVersion = '0.9.9';
  assert.deepEqual(decodeAssessment(JSON.stringify(snapshot)), snapshot);
  assert.deepEqual(compareTemplate(snapshot, 'sv').changed, ['En äldre fråga']);
});

test('K. localisation changes interface and generated copy while retaining user text', () => {
  const assessment = wellSupported();
  assessment.context.project = 'Shared project input';
  assert.notEqual(getGateCopy('en').restricted, getGateCopy('sv').restricted);
  for (const language of ['en', 'sv']) assert.match(aiReviewText(assessment, language), /Shared project input/);
  assert.match(aiReviewText(assessment, 'sv'), /Skilj på belägg/);
});

test('L. real A4 reports prioritise blockers and paginate long comments and evidence', async () => {
  pdfMake.addVirtualFileSystem(fonts);
  const assessment = wellSupported();
  const issue = risk(assessment);
  issue.consequences = 'A long consequence statement. '.repeat(95);
  assessment.issues.push(issue, { ...risk(assessment), uncertainty: 'Separate manufacturing issue' });
  for (const language of ['en', 'sv']) {
    const report = buildGateReport(assessment, language);
    const appendix = report.content.findIndex(node => node.id === 'assessment-appendix');
    const before = JSON.stringify(report.content.slice(0, appendix));
    assert.equal(report.pageSize, 'A4');
    assert.match(before, /Tooling purchase/);
    assert.match(before, /RIG-001 rev A/);
    assert.match(before, /Separate manufacturing issue/);
    assert.match(JSON.stringify(report.content.slice(appendix)), /EVD-2026-001/);
    const pdf = (await pdfMake.createPdf(report).getBuffer()).toString('latin1');
    const pages = [...pdf.matchAll(/\/Type \/Page\b/g)].length;
    assert.ok(pages > 2);
    assert.equal([...pdf.matchAll(/\/MediaBox \[0 0 595\.28 841\.89\]/g)].length, pages);
  }
});

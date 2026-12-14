import assert from 'node:assert/strict';
import test from 'node:test';
import { categories, recommendedMethods, resolveRoute, searchMethods } from '../src/catalog.js';
import { getLocale } from '../src/locales.js';

test('English is the default and Swedish covers the same catalog', () => {
  const en = getLocale('en');
  const sv = getLocale('sv');
  assert.equal(getLocale(undefined), en);
  assert.equal(getLocale('unknown'), en);
  assert.deepEqual(sv.methods.map(method => method.id), en.methods.map(method => method.id));
  const fields = ['purpose', 'when', 'inputs', 'steps', 'example', 'output', 'pitfalls', 'prompt'];
  for (const [index, method] of sv.methods.entries()) {
    for (const field of fields) assert.notDeepEqual(method[field], en.methods[index][field], method.id + '.' + field);
  }
  assert.deepEqual(Object.keys(sv.diagrams).sort(), Object.keys(en.diagrams).sort());
  assert.deepEqual(Object.keys(sv.text.categories), categories);
  assert.deepEqual(sv.objectives.map(objective => objective.id), en.objectives.map(objective => objective.id));
  for (const objective of sv.objectives) {
    for (const { method, reason } of recommendedMethods(objective, sv.methods)) {
      assert.ok(method && reason?.trim(), objective.id);
    }
  }
});

test('Swedish search and filters use translated content and stable category values', () => {
  const sv = getLocale('sv');
  assert.deepEqual(searchMethods('Pugh-matris', 'Evaluate and refine', sv.methods, sv.text.categories).map(method => method.id), ['pugh-matrix']);
  assert.ok(searchMethods('Förstå behoven', '', sv.methods, sv.text.categories).some(method => method.id === 'needs-analysis'));
});

test('both demo paths connect to methods with localised guidance on when to skip', () => {
  assert.equal(resolveRoute('/demo/').page, 'demo');
  const en = getLocale('en');
  const sv = getLocale('sv');
  assert.deepEqual(sv.demo.steps.map(step => step.method), en.demo.steps.map(step => step.method));
  for (const locale of [en, sv]) {
    assert.ok(locale.text.sections.whenNot);
    for (const method of locale.methods) assert.ok(method.whenNot?.trim(), method.id);
    for (const step of locale.demo.steps) {
      assert.ok(locale.methods.some(method => method.id === step.method), step.method);
      assert.ok(step.action && step.output);
      assert.ok(step.diagram?.title && step.diagram.caption, step.method);
      if (step.diagram.type === "table") {
        assert.ok(step.diagram.rows.every(row => row.length === step.diagram.columns.length), step.method);
      }
    }
  }
  for (const [index, method] of sv.methods.entries()) {
    assert.notEqual(method.whenNot, en.methods[index].whenNot, method.id);
  }
});

test('the bicycle carrier case follows the same thirteen methods, concepts and scoring in both languages', () => {
  const expected = [
    'needs-analysis', 'stakeholder-analysis', 'user-scenarios', 'ocmf-classification', 'requirements-development',
    'requirements-prioritisation', 'pairwise-comparison-chart', 'functional-analysis',
    'morphological-matrix', 'assumption-mapping', 'killer-experiments', 'pugh-matrix', 'value-engineering',
  ];
  for (const language of ['en', 'sv']) {
    const { steps } = getLocale(language).demo;
    assert.deepEqual(steps.map(step => step.method), expected);
    for (const step of steps) {
      for (const field of ['situation', 'question', 'action', 'output', 'learning', 'next']) assert.ok(step[field]?.trim(), step.method + '.' + field);
    }
    assert.deepEqual(steps.find(step => step.method === 'morphological-matrix').concepts.map(concept => concept.variant), ['ramp', 'platform', 'tilt', 'modular']);
    const rows = steps.find(step => step.method === 'pugh-matrix').diagram.rows;
    const value = { '+': 1, '−': -1, '0': 0, '?': 0 };
    assert.deepEqual(rows.slice(0, -1).reduce((totals, [, ...ratings]) => totals.map((total, i) => total + value[ratings[i]]), [0, 0, 0, 0]), rows.at(-1).slice(1).map(text => Number(text.replace('−', '-'))));
  }
});

test('OCMF links the method library, objectives and demonstration in both languages', () => {
  const id = 'ocmf-classification';
  assert.equal(resolveRoute('/methods/omcf-classification').data.id, id);
  for (const language of ['en', 'sv']) {
    const { methods, objectives, diagrams, demo } = getLocale(language);
    const [method] = searchMethods('OCMF', 'Understand needs', methods);
    assert.equal(method.id, id);
    assert.deepEqual(method.relatedMethods, ['needs-analysis', 'stakeholder-analysis', 'requirements-development', 'functional-analysis', 'morphological-matrix']);
    assert.ok(method.relatedMethods.every(related => methods.some(entry => entry.id === related)));
    const panels = diagrams[id].panels;
    assert.equal(panels.map(panel => panel.code).join(''), 'OCMF');
    assert.deepEqual(demo.steps[3].diagram.panels.map(panel => panel.label), panels.map(panel => panel.label));
    assert.deepEqual(demo.steps[3].diagram.panels.map(panel => panel.code), panels.map(panel => panel.code));
    assert.match(method.references[1], /978-1-118-32458-5.*42–43/);
    assert.match(demo.steps[3].diagram.caption, /3\.1.*42/);
    assert.equal(diagrams[id].rows.length, 8);
    assert.equal(objectives.find(objective => objective.id === 'specify').start, id);
    assert.ok(objectives.find(objective => objective.id === 'understand').recommendations.some(entry => entry.method === id));
  }
});

test('Oscar’s chapters have matching phases, translated questions and a complete notebook', () => {
  const { demo: en } = getLocale('en');
  const { demo: sv } = getLocale('sv');
  const phases = ['understand', 'define', 'explore', 'learn', 'decide', 'optimise'];
  for (const demo of [en, sv]) {
    assert.deepEqual(Object.keys(demo.phases), phases);
    assert.deepEqual([...new Set(demo.steps.map(step => step.story.phase))], phases);
    assert.ok(demo.intro.brief && demo.ending.decision && demo.ending.reflection);
    assert.equal(new Set(demo.steps.map(step => step.story.headline)).size, demo.steps.length);
  }
  for (const [index, { story }] of en.steps.entries()) {
    const translated = sv.steps[index].story;
    assert.equal(translated.phase, story.phase);
    assert.equal(translated.pose, story.pose);
    assert.notEqual(translated.headline, story.headline);
    assert.notEqual(translated.reasoning, story.reasoning);
    for (const key of ['know', 'assume', 'investigate']) {
      assert.ok(story.notebook[key]?.trim() && translated.notebook[key]?.trim(), key);
      assert.notEqual(translated.notebook[key], story.notebook[key]);
    }
  }
});

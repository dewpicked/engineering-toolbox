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

test('the bicycle carrier case follows the same twelve methods, concepts and scoring in both languages', () => {
  const expected = [
    'needs-analysis', 'stakeholder-analysis', 'user-scenarios', 'requirements-development',
    'requirements-prioritisation', 'pairwise-comparison-chart', 'functional-analysis',
    'morphological-matrix', 'assumption-mapping', 'killer-experiments', 'pugh-matrix', 'value-engineering',
  ];
  for (const language of ['en', 'sv']) {
    const { steps } = getLocale(language).demo;
    assert.deepEqual(steps.map(step => step.method), expected);
    for (const step of steps) {
      for (const field of ['situation', 'question', 'action', 'output', 'learning', 'next']) assert.ok(step[field]?.trim(), step.method + '.' + field);
    }
    assert.deepEqual(steps[7].concepts.map(concept => concept.variant), ['ramp', 'platform', 'tilt', 'modular']);
    const rows = steps[10].diagram.rows;
    const value = { '+': 1, '−': -1, '0': 0, '?': 0 };
    assert.deepEqual(rows.slice(0, -1).reduce((totals, [, ...ratings]) => totals.map((total, i) => total + value[ratings[i]]), [0, 0, 0, 0]), rows.at(-1).slice(1).map(text => Number(text.replace('−', '-'))));
  }
});

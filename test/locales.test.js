import assert from 'node:assert/strict';
import test from 'node:test';
import { categories, recommendedMethods, searchMethods } from '../src/catalog.js';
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

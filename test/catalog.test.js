import assert from 'node:assert/strict';
import test from 'node:test';
import { methods, objectives, resolveRoute, recommendedMethods, searchMethods } from '../src/catalog.js';

test('both entry points and every published detail route resolve', () => {
  for (const [path, page] of [['/', 'home'], ['/methods/', 'library'], ['/objectives', 'objectives'], ['/missing', 'missing']]) {
    assert.equal(resolveRoute(path).page, page);
  }
  for (const method of methods) assert.equal(resolveRoute('/methods/' + method.id).data, method);
  for (const objective of objectives) assert.equal(resolveRoute('/objectives/' + objective.id).data, objective);
});

test('each method has complete content and a unique public identifier', () => {
  assert.ok(methods.length >= 19);
  assert.equal(new Set(methods.map(method => method.id)).size, methods.length);
  for (const method of methods) {
    assert.match(method.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    for (const field of ['title', 'category', 'purpose', 'when', 'example', 'output', 'prompt']) {
      assert.ok(method[field]?.trim(), method.id + ' missing ' + field);
    }
    for (const field of ['inputs', 'steps', 'pitfalls', 'references']) {
      assert.ok(method[field]?.length && method[field].every(value => value.trim()), method.id + ' missing ' + field);
    }
  }
});

test('recommendations point to canonical methods and include reasons', () => {
  assert.equal(new Set(objectives.map(objective => objective.id)).size, objectives.length);
  const covered = new Set();
  for (const objective of objectives) {
    assert.ok(objective.recommendations.length);
    for (const { method, reason } of recommendedMethods(objective)) {
      assert.ok(method && reason.trim(), 'Invalid recommendation in ' + objective.id);
      assert.equal(resolveRoute('/methods/' + method.id).data, method);
      covered.add(method.id);
    }
  }
  assert.equal(covered.size, methods.length);
});

test('search combines case-insensitive terms with a category and handles empty results', () => {
  assert.equal(searchMethods('   ').length, methods.length);
  assert.deepEqual(searchMethods('  MATRIX PUGH ' ).map(method => method.id), ['pugh-matrix']);
  assert.deepEqual(searchMethods('Pugh', 'Understand needs'), []);
  assert.deepEqual(searchMethods('unfindable123'), []);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { libraryFilters, libraryResults, libraryUrl, methodContext, methodUrl, objectiveMethods } from '../src/catalog.js';
import { getLocale } from '../src/locales.js';

test('the library defaults to ten core methods and searches the full catalog', () => {
  for (const language of ['en', 'sv']) {
    const { methods, text } = getLocale(language);
    const filters = libraryFilters('');
    assert.equal(filters.view, 'core');
    const core = libraryResults(filters, methods, text.categories);
    assert.equal(core.length, 10);
    assert.ok(core.every(method => method.core));
    assert.deepEqual(libraryResults({ ...filters, view: 'all' }, methods, text.categories), methods);
    assert.ok(!core.some(method => method.id === 'scamper'));
    assert.deepEqual(libraryResults({ ...filters, query: 'SCAMPER' }, methods, text.categories).map(method => method.id), ['scamper']);
    assert.ok(libraryResults({ ...filters, category: 'Generate concepts' }, methods, text.categories).every(method => method.category === 'Generate concepts'));
  }
});

test('each objective identifies one starting method with reasons for all recommendations', () => {
  for (const language of ['en', 'sv']) {
    const { objectives, methods } = getLocale(language);
    for (const objective of objectives) {
      const { start, complementary } = objectiveMethods(objective, methods);
      assert.equal(start.method.id, objective.start);
      assert.ok(start.reason.trim());
      assert.equal(complementary.length, objective.recommendations.length - 1);
      assert.ok(complementary.every(item => item.method.id !== objective.start && item.reason.trim()));
    }
  }
});

test('method links preserve library filters, objective and demo contexts', () => {
  const library = libraryUrl({ query: 'Pugh-matris', category: 'Evaluate and refine', view: 'all' });
  assert.deepEqual(libraryFilters(new URL(library, 'https://example.test').search), {
    query: 'Pugh-matris', category: 'Evaluate and refine', view: 'all',
  });
  for (const [href, label] of [
    [library, 'backResults'],
    ['/objectives/choose', 'backRecommendations'],
    ['/demo?step=3', 'backDemo'],
  ]) {
    const url = new URL(methodUrl('pugh-matrix', href), 'https://example.test');
    assert.deepEqual(methodContext(url.search), { href, label });
  }
  assert.deepEqual(methodContext('?from=%2F%2Fexample.test'), { href: '/methods', label: 'library' });
  assert.deepEqual(methodContext('?from=%2Fobjectives%2Fmissing'), { href: '/methods', label: 'library' });
});

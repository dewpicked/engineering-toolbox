import assert from 'node:assert/strict';
import test from 'node:test';
import { libraryFilters, libraryGroups, libraryUrl, methodContext, methodUrl, objectiveMethods } from '../src/catalog.js';
import { getLocale } from '../src/locales.js';

test('the unified library groups all methods and hides empty categories', () => {
  for (const language of ['en', 'sv']) {
    const { methods, text } = getLocale(language);
    const filters = libraryFilters('?view=core');
    const groups = libraryGroups(filters, methods, text.categories);
    assert.deepEqual(groups.flatMap(group => group.methods), methods);
    assert.ok(groups.every(group => group.methods.every(method => method.category === group.category)));
    assert.deepEqual(libraryGroups({ ...filters, query: 'SCAMPER' }, methods, text.categories).map(group => group.category), ['Generate concepts']);
    const filtered = libraryGroups({ ...filters, category: 'Generate concepts' }, methods, text.categories);
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].category, 'Generate concepts');
    assert.deepEqual(libraryGroups({ ...filters, query: 'unfindable123' }, methods, text.categories), []);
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
  const library = libraryUrl({ query: 'Pugh-matris', category: 'Evaluate and refine' });
  assert.deepEqual(libraryFilters(new URL(library, 'https://example.test').search), {
    query: 'Pugh-matris', category: 'Evaluate and refine',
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

test('bilingual aliases rank the intended method in both interfaces and respect filters', () => {
  for (const language of ['sv', 'en']) {
    const { methods, text } = getLocale(language);
    for (const [query, id] of [
      ['Concept evaluation', 'pugh-matrix'], ['Konceptutvärdering', 'pugh-matrix'],
      ['Tillverkningsbarhet', 'dfma'], ['Design for assembly', 'dfma'],
      ['Teknisk genomförbarhet', 'killer-experiments'], ['Assumption testing', 'killer-experiments'],
      ['Osäkerhet', 'assumption-mapping'], ['Functional decomposition', 'functional-analysis'],
      ['Kravklassificering', 'ocmf-classification'], ['Behovsanalys', 'needs-analysis'],
    ]) {
      const groups = libraryGroups({ query, category: '' }, methods, text.categories);
      assert.equal(groups[0].methods[0].id, id);
      const excluded = methods.find(method => method.category !== groups[0].category).category;
      assert.ok(libraryGroups({ query, category: excluded }, methods, text.categories)
        .every(group => group.methods.every(method => method.id !== id)));
    }
  }
});

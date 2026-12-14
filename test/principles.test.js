import assert from 'node:assert/strict';
import test from 'node:test';
import { methodContext, methodUrl, principleUrl, resolveRoute, searchMethods } from '../src/catalog.js';
import { getLocale } from '../src/locales.js';

test('Design Principles has a shareable article route separate from the Method Library', () => {
  const url = principleUrl('set-based-design');
  assert.equal(resolveRoute(principleUrl()).page, 'principles');
  assert.equal(resolveRoute(url).page, 'principle');
  assert.equal(resolveRoute(url + '/').data.id, 'set-based-design');
  assert.equal(resolveRoute(principleUrl('missing')).page, 'missing');
  assert.equal(resolveRoute(methodUrl('set-based-design')).page, 'missing');
  assert.deepEqual(searchMethods('Set-Based Design'), []);
  assert.deepEqual(methodContext('?from=' + encodeURIComponent(url)), { href: url, label: 'backPrinciple' });
});

test('both translations have the same supporting links, figures and references', () => {
  const en = getLocale('en').principles.articles[0];
  const sv = getLocale('sv').principles.articles[0];
  assert.deepEqual(sv.sections.map(section => section.id), en.sections.map(section => section.id));
  assert.deepEqual(sv.methods.map(method => method.id), en.methods.map(method => method.id));
  assert.equal(en.methods.length, 8);
  assert.notEqual(sv.intro[0], en.intro[0]);
  for (const language of ['en', 'sv']) {
    const { principles, demo } = getLocale(language);
    const [article] = principles.articles;
    assert.equal(principles.articles.length, 1);
    assert.deepEqual(article.relatedMethods, ['morphological-matrix', 'assumption-mapping', 'killer-experiments']);
    assert.ok([...article.methods.map(method => method.id), ...article.relatedMethods]
      .every(id => resolveRoute(methodUrl(id)).page === 'method'));
    assert.ok(Object.keys(article.caseNotes).every(id => demo.steps.some(step => step.method === id)));
    assert.equal(article.references.length, 3);
    const figures = article.sections.flatMap(section => section.figures ?? []);
    assert.deepEqual(figures.map(figure => figure.kind), ['point', 'set', 'overlap', 'tradeoff']);
    assert.ok(figures.every(figure => figure.labels.every(Boolean) && figure.caption));
    const trials = demo.steps.find(step => step.method === 'killer-experiments').diagram.rows;
    for (const [index, force] of [[0, '72 N'], [1, '54 N'], [3, '112 N']]) {
      assert.ok(trials[index].join(' ').includes(force));
      assert.ok(article.training.evidenceNotes[index].includes(force));
    }
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { methodContext, methodUrl, pamUrl, resolveRoute } from '../src/catalog.js';
import { getLocale } from '../src/locales.js';
import { chapters } from '../src/pam/story.js';

test('legacy assessment links resolve to the educational checklist', () => {
  const target = pamUrl('checklist');
  assert.equal(resolveRoute('/stage-gate-checker/').redirect, target);
  assert.ok(chapters.some(chapter => chapter.id === 'checklist'));
  assert.deepEqual(methodContext('?from=%2Fstage-gate-checker%23concept-risk'), { href: target, label: 'backPam' });
});

test('each Pam chapter preserves its methods, Oscar cross-references and return route', () => {
  assert.equal(chapters.length, 11);
  for (const chapter of chapters) {
    const href = pamUrl(chapter.id);
    for (const language of ['en', 'sv']) {
      const { demo, methods } = getLocale(language);
      assert.equal(chapter[language][6].length, 6);
      assert.ok(chapter.oscar.every(step => demo.steps[step - 1]));
      for (const id of chapter.methods) {
        assert.ok(methods.some(method => method.id === id));
        assert.deepEqual(methodContext(new URL(methodUrl(id, href), 'https://example.test').search), { href, label: 'backPam' });
      }
    }
  }
});

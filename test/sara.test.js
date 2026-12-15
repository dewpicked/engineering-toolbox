import assert from 'node:assert/strict';
import test from 'node:test';
import { methodContext, methodUrl, principleUrl, resolveRoute, saraUrl } from '../src/catalog.js';
import { getLocale } from '../src/locales.js';
import { aEnvelope, trolley, compatibleTrack, foldedWidth, obstacleForce, tipAngle } from '../src/sara/case.js';
import en from '../src/content/sara.json' with { type: 'json' };
import sv from '../src/content/sv/sara.json' with { type: 'json' };
import { caseText } from '../src/sara/format.js';

test('Sara has ten shareable chapters and complete matching translations', () => {
  assert.equal(resolveRoute(saraUrl()).page, 'sara');
  assert.equal(resolveRoute('/demo').page, 'demo');
  assert.equal(en.chapters.length, 10);
  assert.deepEqual(sv.chapters.map(({ id }) => id), en.chapters.map(({ id }) => id));
  assert.equal(new Set(en.chapters.map(({ id }) => id)).size, 10);
  assert.equal(new Set(en.chapters.map(({ pose }) => pose)).size, 8);
  for (const language of ['en', 'sv']) {
    const { principles, text } = getLocale(language);
    const sara = language === 'sv' ? sv : en;
    const format = caseText(language);
    const content = [...sara.chapters.flatMap(x => x.answers), ...Object.values(sara.tables).flat(2), ...Object.values(sara.figure).flat()];
    assert.ok(content.every(value => !/\{\w+\}/.test(format(value))));
    assert.ok(text.backSara);
    for (const chapter of sara.chapters) {
      const url = saraUrl(chapter.id);
      assert.equal(new URL(url, 'https://example.test').searchParams.get('chapter'), chapter.id);
      assert.deepEqual(methodContext('?from=' + encodeURIComponent(url)), { href: url, label: 'backSara' });
      assert.equal(chapter.answers.length, 5);
      assert.ok(chapter.answers.every(Boolean));
      for (const id of chapter.links) {
        const principle = principles.articles.some(article => article.id === id);
        assert.equal(resolveRoute(principle ? principleUrl(id) : methodUrl(id)).page, principle ? 'principle' : 'method');
      }
    }
  }
});

test('common trolley constraints produce the plotted overlap and explain the design commitment', () => {
  const { requirements: r, families, model, trials, supply, commitment } = trolley;
  assert.ok(obstacleForce(145) < r.force && obstacleForce(130) > r.force);
  assert.ok(tipAngle(450) > r.tipAngle && tipAngle(440) < r.tipAngle);
  assert.deepEqual(aEnvelope.compatibleSizes, [145, 155, 165, 175]);
  assert.ok(compatibleTrack(175)[1] < supply.A_track[1]);
  assert.ok(foldedWidth(175, 475) > r.folded.width);
  assert.ok(r.folded.height - families.B.stack < aEnvelope.analyticalDiameter[0]);
  assert.ok(trials.B.d + families.B.recessedStack <= r.folded.height && trials.B.dustStalls > 0);
  assert.equal(2 * families.D.linkHalf + families.D.jointStack, trials.D.foldedWidth);
  assert.ok(trials.D.foldedWidth > r.folded.width);
  assert.ok(trials.C.force <= r.force && trials.C.angle >= r.tipAngle && trials.C.payloadHeld >= r.payload);
  assert.ok(trials.C.d + families.C.stack <= r.folded.height && foldedWidth(trials.C.d, trials.C.t) <= r.folded.width);
  assert.ok(trials.C.cost > r.costTarget);
  assert.deepEqual(aEnvelope.screenedPairs.map(({ d }) => d), commitment.wheelCandidates);
  assert.deepEqual(aEnvelope.screenedPairs.map(({ t }) => t), commitment.trackCandidates);
  assert.ok(trials.A[commitment.preferredTrial].cycles < r.cycles);
  assert.equal(model.cgHeight, 420);
});

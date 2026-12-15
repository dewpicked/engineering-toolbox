import { aEnvelope, trolley, foldedWidth, compatibleTrack } from './case.js';

export function intersectionRows(language) {
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 });
  return aEnvelope.compatibleSizes.map(size => {
    const [low, high] = compatibleTrack(size);
    return [String(size), number.format(Math.ceil(low * 10) / 10) + '–' + number.format(Math.floor(high * 10) / 10)];
  });
}

export function caseText(language) {
  const { requirements: r, model, families, supply, trials, commitment } = trolley;
  const [a, alternate] = aEnvelope.screenedPairs;
  const { B: b, C: c, D: d } = trials;
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1, useGrouping: false });
  const n = value => number.format(value);
  const range = ([lower, upper]) => n(lower) + '–' + n(upper);
  const list = values => values.map(n).join(' / ');
  const dimensions = (family, point, stack) =>
    [point.length, foldedWidth(point.d, point.t), point.d + (stack ?? families[family].stack)].map(n).join(' × ');
  const preferred = trials.A[commitment.preferredTrial];
  const exampleD = alternate.d;
  const exampleT = supply.A_track[1];
  const isSwedish = language === 'sv';
  const checks = [a, alternate].map(point => `${point.d}/${point.t} mm → ${point.force} N, ${n(point.angle)}°, ${dimensions('A',point)} mm`).join(' · ');
  const values = {
    ...r, ...r.folded,
    ...model,
    aMax: aEnvelope.analyticalDiameter[1],
    analyticalMin: Math.round(aEnvelope.analyticalDiameter[0]),
    minTrack: Math.round(compatibleTrack(a.d)[0]),
    jig: range(supply.A_track),
    sections: range(supply.A_sections),
    wall: range(supply.A_wall),
    stock: list(supply.diameters),
    compatibleSizes: list(aEnvelope.compatibleSizes),
    wheelSlope: n(model.wheelWidthDatum.slope),
    wheelDatumDiameter: model.wheelWidthDatum.diameter,
    wheelDatumWidth: model.wheelWidthDatum.width,
    guard: model.guardAllowance,
    exampleD, exampleT,
    blockedWidth: n(foldedWidth(exampleD, exampleT)),
    smallSizes: list(trials.A.filter(point => point.force > r.force).map(point => point.d)),
    smallAndPreferred: list(trials.A.filter(point => point.t === preferred.t).map(point => point.d)),
    forceSeries: trials.A.map(point => `${point.d}/${point.t} mm → ${point.force} N`).join(' · '),
    aChecks: checks,
    earlyCycles: preferred.cycles,
    bTrial: isSwedish ?
      `Höjden sjunker från ${b.d + families.B.stack} till ${b.d + families.B.recessedStack} mm. ${b.force} N och ${b.dustStalls} observerad kärvning` :
      `Folded height moves from ${b.d + families.B.stack} to ${b.d + families.B.recessedStack} mm. ${b.force} N and ${b.dustStalls} observed stall`,
    cTrial: `${c.d}/${c.t} mm → ${c.force} N, ${n(c.angle)}°, ${dimensions('C', c)} mm, ${c.payloadHeld} kg`,
    dWidth: d.foldedWidth,
    linkHalf: families.D.linkHalf,
    jointStack: families.D.jointStack,
    preferredD: preferred.d,
    preferredT: preferred.t,
    alternateD: alternate.d,
    alternateT: alternate.t,
    aForce: preferred.force, cForce: c.force,
    aMass: n(preferred.mass), cMass: n(c.mass),
    aCost: preferred.cost, cCost: c.cost,
  };
  return value => value.replace(/\{(\w+)\}/g, (token, key) => values[key] ?? token);
}

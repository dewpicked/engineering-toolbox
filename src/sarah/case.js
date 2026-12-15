import data from '../content/sarah-case.json' with { type: 'json' };

export const trolley = data;
const { requirements: limits, model, families, supply, trials } = data;

export function obstacleForce(diameter) {
  const radius = diameter / 2;
  const h = model.stepHeight;
  return model.leadingLoad * Math.sqrt(2 * radius * h - h * h) / (radius - h);
}

export function tipAngle(track) {
  return Math.atan(track / (2 * model.cgHeight)) * 180 / Math.PI;
}

export function wheelWidth(diameter) {
  const datum = model.wheelWidthDatum;
  return datum.width + datum.slope * (diameter - datum.diameter);
}

export function foldedWidth(diameter, track) {
  return track + wheelWidth(diameter) + model.guardAllowance;
}

export function compatibleTrack(diameter) {
  return [
    Math.max(supply.A_track[0], 2 * model.cgHeight * Math.tan(limits.tipAngle * Math.PI / 180)),
    Math.min(supply.A_track[1], limits.folded.width - wheelWidth(diameter) - model.guardAllowance),
  ];
}

const maxDiameter = limits.folded.height - families.A.stack;
const minRadius = model.stepHeight / (1 - 1 / Math.sqrt(1 + (limits.force / model.leadingLoad) ** 2));

export const aEnvelope = {
  analyticalDiameter: [2 * minRadius, maxDiameter],
  compatibleSizes: supply.diameters.filter(d => d >= 2 * minRadius && d <= maxDiameter && compatibleTrack(d)[0] <= compatibleTrack(d)[1]),
  screenedPairs: trials.A.filter(point => point.force <= limits.force && point.angle >= limits.tipAngle &&
    point.payloadHeld >= limits.payload && point.length <= limits.folded.length &&
    point.d + families.A.stack <= limits.folded.height && foldedWidth(point.d, point.t) <= limits.folded.width),
};

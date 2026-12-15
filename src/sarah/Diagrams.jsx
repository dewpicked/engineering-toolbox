import { aEnvelope, trolley, obstacleForce, tipAngle, wheelWidth, foldedWidth, compatibleTrack } from './case.js';

const { model, families, requirements, supply, trials } = trolley;
const ink = '#245563';
const grey = '#c9cfca';
const tones = ['#416c64', '#48667c', '#876630', '#885a4c'];
const [dMin, dMax] = model.plot.diameter;
const [tMin, tMax] = model.plot.track;
const min = aEnvelope.analyticalDiameter[0];
const max = aEnvelope.analyticalDiameter[1];
const lowTrack = compatibleTrack(max)[0];
const widthLimit = d => requirements.folded.width - wheelWidth(d) - model.guardAllowance;

function points(values, x, y) {
  return values.map(([a, b]) => [x(a), y(b)].join(',')).join(' ');
}

function Mark({ x, y, cross = false }) {
  return cross ? <path d={`M${x - 4} ${y - 4}l8 8m-8 0 8-8`} stroke="#885a4c" strokeWidth="2" /> :
    <circle cx={x} cy={y} r="4.3" fill="#2f6156" stroke="#fff" strokeWidth="1.25" />;
}

export function BoundsMap({ axisLabels }) {
  const xD = n => 32 + 121 * (n - dMin) / (dMax - dMin);
  const xT = n => 193 + 121 * (n - tMin) / (tMax - tMin);
  return <svg className="sarah-chart" viewBox="0 0 342 140" fontFamily="Roboto" aria-hidden="true" focusable="false">
    <g fill={ink} fontSize="12">
      <text x="32" y="13">{axisLabels[0]}</text><text x="193" y="13">{axisLabels[1]}</text>
      {Object.entries(families).map(([id, family], i) => {
        const y = 31 + 23 * i;
        return <g key={id} stroke={tones[i]}>
          <text x="9" y={y + 4} stroke="none" fontWeight="700">{id}</text>
          <path d={`M32 ${y}H153m40 0h121`} stroke={grey} />
          <rect x={xD(family.diameter[0])} y={y - 5} width={xD(family.diameter[1]) - xD(family.diameter[0])} height="10" rx="2" fill="none" strokeDasharray="3 2" />
          <rect x={xT(family.track[0])} y={y - 5} width={xT(family.track[1]) - xT(family.track[0])} height="10" rx="2" fill="none" strokeDasharray="3 2" />
        </g>;
      })}
      <path d="M32 117h121m40 0h121" stroke={ink} />
      {[130, 195].map(n => <text key={n} x={xD(n)} y="134" textAnchor="middle">{n}</text>)}
      {[420, 510].map(n => <text key={n} x={xT(n)} y="134" textAnchor="middle">{n}</text>)}
    </g>
  </svg>;
}

export function Tradeoff({ kind, axis, label }) {
  const force = kind === 'force';
  const [left, right] = force ? model.plot.diameter : model.plot.track;
  const [lo, hi] = force ? [50, 75] : [25, 32];
  const x = n => 42 + (n - left) * 262 / (right - left);
  const y = n => 158 - (n - lo) * 113 / (hi - lo);
  const value = force ? obstacleForce : tipAngle;
  const limit = force ? requirements.force : requirements.tipAngle;
  const xy = Array.from({ length: 41 }, (_, i) => {
    const n = left + (right - left) * i / 40;
    return [n, value(n)];
  });
  const start = force ? min : lowTrack;
  const yTicks = force ? [50, 55, 60, 65, 70, 75] : [25, 27, 28, 30, 32];
  const xTicks = force ? [130, 150, 170, 190] : [420, 450, 480, 510];
  return <svg className="sarah-chart" viewBox="0 0 326 207" fontFamily="Roboto" fontSize="13" fill={ink} aria-hidden="true" focusable="false">
    <rect x={x(start)} y={force ? y(limit) : y(hi)} width={304 - x(start)} height={force ? y(lo) - y(limit) : y(limit) - y(hi)} fill="#e8f1ed" />
    {yTicks.map(n => <g key={n}><path d={`M42 ${y(n)}H304`} stroke={grey} strokeWidth=".65" /><text x="35" y={y(n) + 4} textAnchor="end">{n}</text></g>)}
    {xTicks.map(n => <g key={n}><path d={`M${x(n)} 158v4`} stroke={ink} /><text x={x(n)} y="177" textAnchor="middle">{n}</text></g>)}
    <path d={`M42 ${y(limit)}H304M${x(start)} 158V${y(limit)}`} stroke="#876630" strokeDasharray="4 3" fill="none" />
    <text x="300" y={y(limit) - 6} textAnchor="end" fill="#75551b">{(force ? 'R03 ' : 'R04 ') + limit + (force ? ' N' : '°')}</text>
    <polyline points={points(xy, x, y)} fill="none" stroke={ink} strokeWidth="2" />
    <path d="M42 43v115h266" stroke={ink} fill="none" />
    <text x="43" y="23">{label}</text><text x="173" y="198" textAnchor="middle">{axis}</text>
  </svg>;
}

export function Region({ kind, axes }) {
  const x = d => 50 + 248 * (d - dMin) / (dMax - dMin);
  const y = t => 174 - 145 * (t - tMin) / (tMax - tMin);
  const breakdown = model.wheelWidthDatum;
  const kink = breakdown.diameter + (requirements.folded.width - model.guardAllowance - breakdown.width - supply.A_track[1]) / breakdown.slope;
  const intersectionKink = Math.max(min, Math.min(max, kink));
  const packagingStart = Math.max(dMin, Math.min(max, breakdown.diameter + (requirements.folded.width - model.guardAllowance - breakdown.width - tMax) / breakdown.slope));
  const overlap = [[min, lowTrack], [min, compatibleTrack(min)[1]], [intersectionKink, compatibleTrack(intersectionKink)[1]], [max, compatibleTrack(max)[1]], [max, lowTrack]];
  const regions = {
    user: [[min, lowTrack], [min, tMax], [dMax, tMax], [dMax, lowTrack]],
    pack: [[dMin, tMin], [dMin, Math.min(tMax, widthLimit(dMin))], [packagingStart, Math.min(tMax, widthLimit(packagingStart))], [max, widthLimit(max)], [max, tMin]],
    shop: [[families.A.diameter[0], supply.A_track[0]], [families.A.diameter[0], supply.A_track[1]], [families.A.diameter[1], supply.A_track[1]], [families.A.diameter[1], supply.A_track[0]]],
    overlap,
    screened: overlap,
  };
  const fills = { user: '#e8f1ed', pack: '#eaf0f5', shop: '#f5eddc', overlap: '#dcebe3', screened: '#e8f1ed' };
  const discrete = ['shop','overlap','screened'].includes(kind);
  return <svg className="sarah-chart" viewBox="0 0 326 227" fontFamily="Roboto" fontSize="13" fill={ink} aria-hidden="true" focusable="false">
    <polygon points={points(regions[kind], x, y)} fill={fills[kind]} stroke={ink} strokeDasharray={kind === 'screened' ? '4 3' : undefined} strokeWidth="1.25" />
    {[420, 450, 480, 510].map(t => <g key={t}>
      <path d={`M50 ${y(t)}H298`} stroke={grey} strokeWidth=".7" />
      <text x="43" y={y(t) + 4} textAnchor="end">{t}</text>
    </g>)}
    {discrete && supply.diameters.map(d => {
      const [bottom, top] = kind === 'shop' ? supply.A_track : compatibleTrack(d);
      if (kind !== 'shop' && !aEnvelope.compatibleSizes.includes(d)) return null;
      return <path key={d} d={`M${x(d)} ${y(bottom)}V${y(top)}`} stroke="#876630" strokeDasharray="3 3" />;
    })}
    {[130, 145, 155, 165, 175, 185, 195].map(d => <g key={d}><path d={`M${x(d)} 174v4`} stroke={ink} /><text x={x(d)} y="192" textAnchor="middle">{d}</text></g>)}
    <path d="M50 29v145h248" stroke={ink} fill="none" />
    {kind === 'overlap' && <Mark x={x(trolley.commitment.wheelCandidates[1])} y={y(supply.A_track[1])} cross />}
    {kind === 'screened' && trials.A.map(point => <Mark key={point.d} x={x(point.d)} y={y(point.t)} cross={point.force > requirements.force} />)}
    <text x="50" y="15">{axes[1]}</text><text x="174" y="215" textAnchor="middle">{axes[0]}</text>
  </svg>;
}

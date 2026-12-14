import { ActivityTimeline, DesignCommitment } from './ConcurrentDiagram.jsx';

const petrol = '#245563';
const muted = '#526067';
const teal = '#2f6156';
const wash = '#e8f1ed';
const blueWash = '#eaf0f5';
const ochre = '#876630';
const grid = '#dee2e0';

const geometry = {
  'timeline-sequential': { width: 464, height: 187 },
  'timeline-concurrent': { width: 464, height: 187 },
  commitment: { width: 464, height: 180 },
  point: { width: 360, height: 128 },
  set: { width: 360, height: 128 },
  overlap: { width: 360, height: 128 },
  tradeoff: { width: 480, height: 266 },
};

function Sequence({ kind, labels, constructionLines }) {
  const ticks = [66, 180, 294];
  return <g fontSize="16" textAnchor="middle">
    {constructionLines && ticks.map(x => <path key={x} d={`M${x} 12v91`} stroke={grid} strokeDasharray="3 4" />)}
    <path d="M66 103h229m-7-5 7 5-7 5" fill="none" stroke={muted} />
    {ticks.map((x, i) => <text key={x} x={x} y="124" fill={petrol}>{labels[i]}</text>)}
    {kind === 'point' ? <g fill="none" stroke={petrol} strokeWidth="2">
      <path d="M66 63l48-38 34 48 32-19 48 17 35-31 31 22" />
      {ticks.map((x, i) => <circle key={x} cx={x} cy={[63, 54, 62][i]} r="5" fill={blueWash} />)}
    </g> : <g stroke={teal} strokeWidth="2">
      <path d="M66 17 180 33l114 20v17L180 83 66 95Z" fill={wash} stroke="none" />
      <path d="M66 17v78m114-62v50m114-30v17" />
      <path d="M66 17 180 33l114 20M66 95l114-12 114-13" fill="none" strokeDasharray="4 4" />
    </g>}
  </g>;
}

function Overlap({ labels }) {
  return <g fontSize="15" fill={petrol}>
    <rect x="216" y="12" width="56" height="89" rx="4" fill={wash} />
    {labels.map((label, i) => <text key={label} x="7" y={[33, 63, 93][i]}>{label}</text>)}
    <path d="M180 28h92m-92-5v10m92-10v10" stroke={petrol} strokeWidth="3" />
    <path d="M216 58h125m-125-5v10m125-10v10" stroke={ochre} strokeWidth="3" />
    <path d="M216 88h56m-56-5v10m56-10v10" stroke={teal} strokeWidth="4" />
    <path d="M177 111h165l-6-4m6 4-6 4" fill="none" stroke={muted} />
  </g>;
}

function Tradeoff({ labels, constructionLines }) {
  const x = space => 70 + (space - .6) * 520;
  const y = force => 210 - (force - 50) * 2.9;
  const points = [[.60, 100], [.75, 80], [.90, 70], [1.20, 55]];
  return <g fontSize="15" fill={petrol}>
    <rect x="70" y={y(80)} width={x(.9) - 70} height={210 - y(80)} fill={wash} />
    {constructionLines && <path d={`M${x(.75)} 44v166m${x(1.2) - x(.75)}-166v166`} stroke={grid} fill="none" />}
    <path d={`M70 ${y(100)}H382M70 ${y(70)}H382`} stroke={grid} fill="none" />
    <path d={`M70 ${y(80)}H382M${x(.90)} 48v162`} stroke={ochre} strokeWidth="1.5" strokeDasharray="5 4" />
    <path d="M70 44v166h323m-6-4 6 4-6 4m-321-164 4-6 4 6" fill="none" stroke={muted} strokeWidth="1.4" />
    <polyline points={points.map(([space, force]) => `${x(space)},${y(force)}`).join(' ')} fill="none" stroke={petrol} strokeWidth="2" />
    <path d={`M${x(.75)} ${y(80)}l${x(.9)-x(.75)} ${y(70)-y(80)}`} stroke={teal} strokeWidth="5" />
    {points.map(([space, force]) => <circle key={space} cx={x(space)} cy={y(force)} r="3" fill={teal} />)}
    <text x="70" y="28">{labels[1]}</text>
    <text x="226" y="254" textAnchor="middle">{labels[0]}</text>
    <text x="63" y={y(100)+4} textAnchor="end">100</text>
    <text x="63" y={y(80)+4} textAnchor="end">80</text>
    <text x="63" y={y(70)+4} textAnchor="end">70</text>
    {[.60, .75, .90, 1.20].map(tick => <text key={tick} x={x(tick)} y="229" textAnchor="middle">
      {labels[3].includes(',') ? tick.toFixed(2).replace('.', ',') : tick.toFixed(2)}
    </text>)}
    <text x="271" y={y(80)-8} fill={ochre}>{labels[2]}</text>
    <text x={x(.90)+6} y="55" fill={ochre}>{labels[3]}</text>
    <text x="80" y="196" fill={teal}>{labels[4]}</text>
  </g>;
}

export default function PrincipleDiagram({ kind, labels = [], constructionLines = false }) {
  const { width, height } = geometry[kind];
  return <svg className="principle-diagram" viewBox={`0 0 ${width} ${height}`} xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    {kind.startsWith('timeline-') ? <ActivityTimeline concurrent={kind === 'timeline-concurrent'} labels={labels} constructionLines={constructionLines} /> :
      kind === 'commitment' ? <DesignCommitment labels={labels} /> :
      kind === 'tradeoff' ? <Tradeoff labels={labels} constructionLines={constructionLines} /> :
      kind === 'overlap' ? <Overlap labels={labels} /> : <Sequence kind={kind} labels={labels} constructionLines={constructionLines} />}
  </svg>;
}

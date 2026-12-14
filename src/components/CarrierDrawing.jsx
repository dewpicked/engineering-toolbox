const graphite = '#34464b';
const construction = '#88989a';
const paper = '#f7f6f1';
const steel = '#e4ebed';
const sage = '#c9dbd2';

const placements = {
  gap: [356, 163, 0],
  scenario: [340, 144, 0],
  system: [340, 144, 0],
  ramp: [422, 169, 26],
  platform: [345, 181, 0],
  tilt: [352, 169, 14],
  modular: [340, 150, 0],
  experiment: [422, 169, 26],
};

function Wheel({ x, y, radius, bicycle = false, compact = false }) {
  const rim = radius - (bicycle ? 3 : 6);
  return <g transform={`translate(${x} ${y})`}>
    <circle r={radius} fill={paper} stroke={graphite} strokeWidth={compact ? 4 : bicycle ? 2 : 2.7} />
    {!compact && <>
      <circle r={rim} stroke="#607277" strokeWidth="1" />
      <path d={`M-${rim} 0H${rim}M0 -${rim}V${rim}M-${rim * .71} -${rim * .71}L${rim * .71} ${rim * .71}M-${rim * .71} ${rim * .71}L${rim * .71} -${rim * .71}`} stroke={construction} strokeWidth=".65" />
      <circle r={bicycle ? 3 : 5} fill={steel} stroke={graphite} strokeWidth="1" />
    </>}
  </g>;
}

function Vehicle({ compact }) {
  return <g>
    <path d="M25 168v-30q2-9 12-13l18-6 28-29q7-7 19-7h68q20 2 25 16l8 40 5 5v21l-13 9H28z" fill={steel} />
    <path d="M63 120l26-26q4-4 14-4h23v30zM133 90h33q13 2 18 12l5 18h-56z" fill="#c4d6db" />
    {!compact && <>
      <path d="M70 115l18-18m54 17 20-20m-11 20 17-17M27 152l19-4 46-4h94" stroke="#9aafb3" strokeWidth="1.1" />
      <path d="M59 123v25m70-25v44m62-43v20m-97-15h11m48 0h11m36 24h7m-178 9h11m62 9h53" strokeWidth="1.1" />
    </>}
    <path d="M193 124h7l3 13h-9z" fill="#c79583" strokeWidth="1" />
    <path d="M207 157h16v-10h8" strokeWidth="3" />
    <Wheel x={62} y={172} radius={22} compact={compact} />
    <Wheel x={172} y={172} radius={22} compact={compact} />
  </g>;
}

function EBike({ compact }) {
  return <g>
    <Wheel x={-48} y={-25} radius={25} bicycle compact={compact} />
    <Wheel x={48} y={-25} radius={25} bicycle compact={compact} />
    <path d="M-25-56 26-61 4-25-25-56-48-25 4-25M48-25 30-58 24-75l9-5h8M-23-54l-7-13m-13-1h21" stroke={graphite} strokeWidth={compact ? '4' : '2.1'} />
    <path d="M9-26l22-33-5-3-24 32z" fill={sage} />
    {!compact && <>
      <path d="M4-25h-52m0-4 52-3m0 7 11 8h7M29-56l13 27" strokeWidth="1.05" />
      <circle cx="4" cy="-25" r="6.5" fill={steel} strokeWidth="1.15" />
      <path d="M-44-44q18 5 19 21m52 1q-2-10 5-18" stroke={construction} strokeWidth=".8" />
    </>}
  </g>;
}

function Arrow({ x, y, angle, accent }) {
  return <path d="M-7-4L0 0l-7 4" transform={`translate(${x} ${y}) rotate(${angle})`} stroke={accent} strokeWidth="1.8" />;
}

function Dimension({ start, end, y, top, label, accent }) {
  return <g stroke={accent} strokeWidth="1.1">
    <path d={`M${start} ${top}V${y + 4}M${end} ${top}V${y + 4}`} strokeDasharray="3 4" />
    <path d={`M${start} ${y}H${end}`} />
    <Arrow x={start} y={y} angle={180} accent={accent} />
    <Arrow x={end} y={y} angle={0} accent={accent} />
    <text x={(start + end) / 2} y={y + 20} textAnchor="middle" fill={accent} stroke="none">{label}</text>
  </g>;
}

function Leader({ x, y, target, label, accent }) {
  return <g>
    <path d={`M${x} ${y + 5}h-8L${target[0]} ${target[1]}`} stroke={accent} strokeWidth="1.1" />
    <circle cx={target[0]} cy={target[1]} r="2" fill={accent} stroke="none" />
    <text x={x} y={y} fill={accent} stroke="none">{label}</text>
  </g>;
}

function Mechanism({ variant, colors, labels, web }) {
  const { accent, paper: marker } = colors;
  switch (variant) {
    case 'ramp':
    case 'experiment':
      return <g>
        <path d="M225 141h135l108 53h-13l-98-46H225z" fill={marker} stroke={accent} />
        <path d="M253 148l26 11 15-11m74 1 4 9m15 0 4 9m16 0 4 9m16 0 4 9" stroke={accent} strokeWidth="1" />
        <circle cx="359" cy="145" r="4" fill={steel} stroke={accent} />
        {variant === 'experiment' && <g stroke={accent}>
          <path d="M482 107l-51-25" strokeWidth="1.8" />
          <rect x="454" y="90" width="18" height="8" rx="1" transform="rotate(26 454 94)" fill={paper} />
          <path d="m460 94-2 4m6-2-2 4" strokeWidth=".9" />
          <Arrow x={431} y={82} angle={206} accent={accent} />
          <text x="372" y="70" fill={accent} stroke="none">{labels.force}</text>
          <Dimension start={208} end={468} top={195} y={213} label={labels.clearance} accent={accent} />
        </g>}
        {variant === 'ramp' && <Leader x={web ? 322 : 391} y={64} target={[359, 145]} label={labels.hinge} accent={accent} />}
      </g>;
    case 'platform':
      return <g stroke={accent}>
        <path d="M225 143h30v38h170v7H246v-38h-21z" fill={marker} />
        <path d="M250 145h174" strokeDasharray="5 5" opacity=".8" />
        <path d="m254 171 30-23h13l-33 32m-10-24 26 15" strokeWidth="2.6" />
        <path d="m260 159 14 9" strokeWidth="5" />
        <circle cx="255" cy="171" r="4" fill={paper} />
        <circle cx="289" cy="148" r="4" fill={paper} />
        <path d="M449 178v-29" strokeWidth="1.8" />
        <Arrow x={449} y={149} angle={-90} accent={accent} />
        <Leader x={272} y={211} target={[269, 166]} label={labels.spring} accent={accent} />
      </g>;
    case 'tilt':
      return <g stroke={accent}>
        <path d="M225 143h29l197 48v6l-198-47h-28z" fill={marker} />
        <path d="M248 144h198" strokeDasharray="5 5" opacity=".8" />
        <circle cx="251" cy="147" r="6" fill={paper} />
        <path d="M437 150q10 16 8 30" strokeWidth="1.8" />
        <Arrow x={445} y={180} angle={98} accent={accent} />
        <Leader x={234} y={91} target={[251, 147]} label={labels.pivot} accent={accent} />
      </g>;
    case 'modular':
      return <g stroke={accent}>
        <path d="M225 145h24l10 5h69v8h-69l-10-7h-24zm129 5h70v8h-70z" fill={marker} />
        <path d="M271 148v-9h9m38 9v-9h-8m59 9v-9h8m27 9v-9h-9m-89 21-7 23m92-23 32 22" />
        <path d="M340 161v24" strokeWidth="1.8" />
        <Arrow x={340} y={185} angle={90} accent={accent} />
        <Leader x={web ? 316 : 346} y={web ? 221 : 215} target={[377, 154]} label={labels.module} accent={accent} />
      </g>;
    default:
      return <g stroke={accent}>
        <path d={variant === 'gap' ? 'M225 143h67v7h-67z' : 'M225 143h188v7H225z'} fill={marker} />
        <path d="M242 151l20 10 20-10" />
        {variant === 'gap' && <>
          <path d="M417 158v-14m-96-1h107m-103 20h103" strokeDasharray="3 3" />
          <Arrow x={417} y={144} angle={-90} accent={accent} />
          <text x="430" y="168" fill={accent} stroke="none">{labels.lift}</text>
        </>}
        {variant === 'scenario' && <Dimension start={208} end={454} top={194} y={212} label={labels.clearance} accent={accent} />}
        {variant === 'system' && <>
          <path d="M247 49h182v113H247z" strokeDasharray="4 4" opacity=".7" />
          <path d="M289 152h-60" strokeWidth="1.8" />
          <Arrow x={229} y={152} angle={180} accent={accent} />
          <text x="255" y="181" fill={accent} stroke="none">{labels.loadPath}</text>
        </>}
      </g>;
  }
}

export default function CarrierDrawing({ variant, colors, labels, web = false, compact = false, label }) {
  const [x, y, angle] = placements[variant];
  const artWidth = variant === 'ramp' || variant === 'experiment' ? 510 : 500;
  const webAttributes = web ? {
    className: 'bike-carrier-sketch', width: 250, height: 112, focusable: 'false',
    role: label ? 'img' : undefined, 'aria-label': label, 'aria-hidden': label ? undefined : true,
  } : {};
  return <svg {...webAttributes} viewBox={compact ? '17 56 411 146' : `10 43 ${artWidth} 194`}
    fill="none" stroke={graphite} strokeWidth={compact ? '4' : web ? '2' : '1.6'}
    strokeLinecap="round" strokeLinejoin="round" fontSize={web ? '22' : '16'} fontFamily={web ? undefined : 'Roboto'}>
    {!compact && <>
      <path d="M20 194h477m-455 6 7-6m19 6 7-6m19 6 7-6m19 6 7-6m19 6 7-6m19 6 7-6m19 6 7-6" stroke={construction} strokeWidth=".75" />
      <path d="M29 180h177M64 146v48m109-48v48" stroke={construction} strokeWidth=".7" strokeDasharray="3 5" opacity=".68" />
    </>}
    <Vehicle compact={compact} />
    <g transform={`translate(${x} ${y}) rotate(${angle})`}><EBike compact={compact} /></g>
    {compact ? <path d="M225 143h188v7H225z" stroke={colors.accent} fill={colors.paper} /> :
      <Mechanism variant={variant} colors={colors} labels={labels} web={web} />}
  </svg>;
}

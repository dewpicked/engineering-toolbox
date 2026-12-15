const expressions = {
  welcome: [-4, 'M73 80h1m33 0h1', 'M82 99q10 10 20-1'],
  think: [7, 'M75 77h1m32-1h1', 'M87 102q7-4 13-1'],
  compare: [-7, 'M78 80h1m32 0h1', 'M83 100q8 6 16-2'],
  sketch: [12, 'M76 84h1m33 0h1', 'M85 100q8 7 15-1'],
  discuss: [-3, 'M72 79h1m33 0h1', 'M83 98q11 4 20 0-9 13-20 0z'],
  test: [8, 'M73 83h1m34 0h1', 'M86 100q6-1 13 1'],
  discover: [-8, 'M74 77h1m32 0h1', 'M84 98q10 3 19-1-8 15-19 1z'],
  decide: [2, 'M68 81q5-5 10 0m24 0q5-5 10 0', 'M82 100q11 9 21-1'],
};

export function SarahPortrait({ pose = 'welcome', opening = false }) {
  const [tilt, eyes, smile] = expressions[pose];
  const notebook = ['compare', 'sketch', 'decide'].includes(pose);
  return <svg className={'oscar-portrait' + (opening ? ' oscar-opening' : '')} viewBox="0 0 180 202" aria-hidden="true" focusable="false">
    <g stroke="#293e3e" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="91" cy="106" r="73" fill="#eee7d7" stroke="none" />
      <path d="M14 163h13m-6-6v12m133-119h14m-7-7v14" fill="none" stroke="#afaa97" strokeWidth="1" />
      <path d="M31 188v-18q1-29 28-34l21-7h25l22 7q24 7 24 33l-4 19z" fill="#677a88" />
      <path d="M76 133l15 13 15-14 8 7-10 13-13-6-13 6-10-14M91 150v38m-40-27-4 25m84-25 5 25" fill="none" />
      <path d="M79 119v13l12 12 13-12v-13" fill="#d9a681" />
      <path d="M51 173h18v7H51z" fill="#a8b8ba" stroke="#426566" strokeWidth="1" />
      <g transform={`rotate(${tilt} 91 93)`}>
        <path d="M109 39q6-26 27-21 19 6 15 23-5 20-23 20" fill="#65463b" />
        <path d="M53 66q-5-27 21-37 33-13 52 13l5 34-7 32-15 17-11-17-40-7z" fill="#65463b" />
        <path d="M59 73q-12-9-13 3-1 10 12 11m65-14q12-9 13 3 1 10-12 11" fill="#d9a681" />
        <path d="M57 63q12-25 30-22 26-3 40 27l-3 20q-6 33-32 37-27-4-34-36z" fill="#efbc96" />
        <path d="M52 67q-5-20 7-30 20-19 47-8 22 9 23 37-9-6-15-19-15 10-41 11l-12 16z" fill="#65463b" />
        <path d="M61 49q13-20 34-15m26 17-4 5" fill="none" stroke="#aa7660" strokeWidth="1.45" />
        <path d="M66 70q6-4 14-1m24 0q7-4 14 0m-27 12-4 11 8 1" fill="none" />
        <path d={eyes} strokeWidth={pose === 'decide' ? 2 : 4} />
        <path d={smile} fill={['discover','discuss'].includes(pose) ? '#fff7e6' : 'none'} />
        <path d="M65 94h8m40 0h7" stroke="#ae735d" strokeWidth="1.6" />
        <circle cx="55" cy="86" r="2" fill="#d4ae71" /><circle cx="129" cy="85" r="2" fill="#d4ae71" />
        <path d="M104 40l13 6" stroke="#d4ae71" strokeWidth="2.5" />
      </g>
      {notebook && <g transform="rotate(-8 105 165)">
        <rect x="76" y="146" width="56" height="43" rx="3" fill="#dec28f" />
        <path d="M84 147v40m8-30h29m-29 7h24m-24 7h16" stroke="#847250" strokeWidth="1.45" />
        <path d="m66 179 28-28 4 4-28 28-7 3z" fill="#ae735d" />
        <path d="M49 176q9-12 16-7l10 3q4 5-2 8l-11-1-8 7z" fill="#efbc96" />
      </g>}
      {pose === 'welcome' && <g>
        <path d="M124 151h25v12q-1 9-9 9h-8q-8 0-8-10zm25 2h5q7 1 6 6t-10 4" fill="#ae735d" />
        <path d="M132 145q-4-4 0-9m8 9q5-4 0-9" fill="none" stroke="#847250" strokeWidth="1.25" />
        <path d="M139 171q-1-8 6-9 6 1 7 7-4 8-12 9" fill="#efbc96" />
      </g>}
      {['think','discuss','discover'].includes(pose) && <g>
        <path d={pose === 'think' ? 'M137 165q-9-12-7-26l-9-17q-3-7 2-8l9 13 3-7q4-5 7 1l2 19-2 24z' : 'M134 165q-2-10 6-21l5-25q2-7 7-3l1 18 7-5q5-1 5 5l-8 14-10 20z'} fill="#efbc96" />
        {pose === 'discover' && <path d="m146 106-2-7m10 5 4-6m1 12 7-2" stroke="#ae735d" fill="none" />}
      </g>}
      {pose === 'test' && <g>
        <rect x="62" y="150" width="70" height="33" rx="4" fill="#d9c292" />
        <circle cx="92" cy="166" r="10" fill="#fff5df" />
        <path d="m92 166 4-5m13 5h16M49 177q8-11 17-7m75 7q-6-10-15-7" fill="none" />
      </g>}
      <path d="M31 189h120" stroke="#847250" strokeWidth="1.5" />
    </g>
  </svg>;
}

const frames = {
  A: { deployed: 'M53 126L90 41h8l-25 85M84 50l-5-8h-18v-7h32l8 6M69 82l36 44m-58 6h81v8H47z', folded: 'M44 130h85v8H44zM55 127h78m-73-9h63l7 9m-72-9-6-10h59' },
  B: { deployed: 'M53 126l11-56h12l-9 56M64 70l6-33h9l-5 33M59 37h30v-7H59zM77 88l34 42m-63 2h90v8H48z', folded: 'M43 130h88v8H43zM55 128l13-14h57v10H70m-17-12h57m-44-4h52' },
  C: { deployed: 'M53 130l16-78h15l-9 78zM69 52l4-16h30v7H81m-30 87h76l10 12H49zM89 118l18 13', folded: 'M45 130h92v10H45zM48 128l13-15h67v13H48m21-10v12m15-12v12m15-12v12' },
  D: { deployed: 'M49 133l73-57 9 4-72 60zm75 5L57 78l6-6 71 60zM57 76h73M58 76l9-35h9l-7 34m-9-34h35v-8H60zM46 130h92', folded: 'M47 132l83-17 3 5-84 19zm82 7-83-19 1-5 87 17zM46 129h90m-71-15h60' },
};

export function TrolleyDrawing({ family = 'A', folded = false, compact = false }) {
  const wheels = folded ? [61, 110] : [58, 123];
  return <svg className={compact ? undefined : 'sarah-trolley'} viewBox={folded ? '30 99 125 71' : '28 23 130 147'} width="130" height={folded ? 71 : 147} aria-hidden="true" focusable="false"
    stroke="#34464b" strokeWidth={compact ? 3 : 1.65} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M34 163h115m-113 4 5-4m6 4 5-4m6 4 5-4m50 4 5-4m6 4 5-4" stroke="#88989a" strokeWidth=".85" />
    {!compact && <path d="M45 151h92m-79 9v-21m65 21v-21" stroke="#88989a" strokeWidth=".8" strokeDasharray="3 4" />}
    <path d={frames[family][folded ? 'folded' : 'deployed']} fill={family === 'C' ? '#e5d5ba' : '#c9dbd2'} />
    {wheels.map(x => <g key={x}>
      <circle cx={x} cy="148" r="15" fill="#f7f6f1" />
      {!compact && <><circle cx={x} cy="148" r="11" stroke="#607277" strokeWidth="1" />
        <path d={`M${x - 11} 148h22m-11-11v22`} stroke="#88989a" strokeWidth=".8" /></>}
      <circle cx={x} cy="148" r="2.5" fill="#c4d6db" />
    </g>)}
    {!folded && <circle cx={family === 'D' ? 94 : 69} cy={family === 'D' ? 103 : 82} r="3" fill="#e4ebed" />}
    {!folded && !compact && <path d="M106 107q15-9 23-2m-5-5 5 5-7 3" stroke="#876630" strokeWidth="1.3" />}
    {!compact && (folded ?
      <g stroke="#48667c" strokeWidth="1">
        <path d="M45 107h92m-92-3v6m92-6v6m-89-5-3 2 3 2m86-4 3 2-3 2" />
        <text x="91" y="106" textAnchor="middle" fill="#245563" stroke="none" fontSize="9">L</text>
      </g> :
      <g stroke="#48667c" strokeWidth="1">
        <path d="M140 133h6m-6 30h6m-3-30v30m-2-26 2-4 2 4m-4 22 2 4 2-4" />
        <text x="146" y="151" fill="#245563" stroke="none" fontSize="9">d</text>
      </g>)}
  </svg>;
}

export function SarahEntrySketch() {
  return <span className="sketch-tile demo-entry-sketch sarah-entry-sketch" aria-hidden="true">
    <SarahPortrait /><TrolleyDrawing compact />
  </span>;
}

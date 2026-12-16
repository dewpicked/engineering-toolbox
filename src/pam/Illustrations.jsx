import { useId } from 'react';

const poses = [-4, 4, -7, 2, 8, -9, 0, 5, -3, 10, -5];

export function PamPortrait({ step = 0 }) {
  return <svg className="oscar-portrait" viewBox="0 0 180 202" aria-hidden="true" focusable="false">
    <g stroke="#293e3e" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="91" cy="106" r="73" fill="#eee7d7" stroke="none" />
      <path d="M17 154h12m-6-6v12m127-109h14m-7-7v14" fill="none" stroke="#afaa97" strokeWidth="1" />
      <path d="M34 189v-18q1-29 28-35l19-6h24l21 6q23 7 24 34l-4 19z" fill="#aa715f" />
      <path d="m76 135 16 17 16-17m-16 17v36m-43-24-3 24m87-25 5 25" fill="none" />
      <path d="M79 115v18l13 13 13-13v-18" fill="#ba8367" />
      <g transform={`rotate(${poses[step]} 91 96)`}>
        <path d="M53 73q-7-18 2-38 9-17 30-18 18-8 39 5 15 9 10 29l-4 33-10 34-62-4z" fill="#333b3d" />
        <path d="M58 67q15-1 35-27 10 16 31 16l2 27q-4 35-34 40-28-3-34-34z" fill="#d39a78" />
        <path d="M60 75q-11-8-11 5 0 11 12 11m63-16q10-8 10 5 0 11-11 11" fill="#d39a78" />
        <path d="M61 41q9-13 22-15m17-2q14 1 23 10m-72 21q4-18 16-24" fill="none" stroke="#788284" strokeWidth="1.2" />
        <path d="M67 70q7-4 14-1m21 0q7-3 15 1m-45 11h1m36 0h1" fill="none" strokeWidth="2.8" />
        <path d="m92 79-4 13 7 1m-11 9q8 6 17-1" fill="none" />
        <path d="m55 93-2 8m76-8 3 8" stroke="#8a6e38" strokeWidth="3" />
      </g>
      {step % 3 === 1 ? <g fill="#d39a78"><path d="M134 165q10-14 10-28l-3-10q0-6 4-5l8 13 3-25q2-6 6 0l-2 30-12 30z" /></g> :
        <g transform={`rotate(${step % 2 ? 10 : -8} 107 164)`}>
          <rect x="76" y="146" width="59" height="44" rx="4" fill="#ebd5a5" />
          <path d="M93 146v-3h23v8H93zm-8 15h40m-40 8h32m-32 8h36" fill="none" stroke="#76674e" strokeWidth="1.3" />
          {step % 3 === 2 && <path d="M90 159h14m-14 8h25m-25 8h32" stroke="#547873" strokeWidth="2.5" />}
        </g>}
    </g>
  </svg>;
}

export function PamEntrySketch() {
  return <span className="sketch-tile demo-entry-sketch pam-entry-sketch" aria-hidden="true">
    <PamPortrait />
    <svg viewBox="0 0 50 42" width="43" height="39" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M5 8h24m-24 10h36m-36 10h18m6-24v34m0-10h16" />
      <circle cx="29" cy="18" r="3" fill="#f3e0af" />
    </svg>
  </span>;
}

export function PamDiagram({ index, title, labels }) {
  const arrowId = useId();
  const parallel = index === 2 || index === 7;
  const paths = index === 2 ? ['M86 29H485', 'M86 67H485', 'M86 105H485', 'M240 34Q267 40 270 61', 'M331 74Q310 92 286 100', 'M386 102Q411 71 379 35'] :
    ['M93 36H382', 'M218 74H527', 'M285 107H435', 'M372 110H518'];
  const connections = [
    ['M170 27H210', 'M167 98Q200 98 210 68', 'M365 27H408', 'M365 67H408', 'M489 80v23'],
    ['M200 37H256', 'M405 37h45', 'M130 67v29h103', 'M410 96h41'],
    [], ['M310 17v102', 'M145 35v23m0 22v25', 'M465 35v23m0 22v25'],
    ['M173 63H231', 'M380 62q35 0 55-32', 'M380 64q35 0 55 34'],
    ['M178 37q37 1 50 26', 'M178 99q35 0 50-25', 'M388 69h45'],
    ['M184 30h43', 'M184 96h43', 'M383 30q34 0 54 37', 'M383 96q34 0 54-22'],
    [], ['M182 38h45', 'M386 38h49', 'M505 51v36', 'M94 51v36', 'M304 51v36'],
    ['M105 42h112', 'M390 42h105', 'M497 92H394', 'M221 92H113', 'M110 87Q75 65 104 48'],
    ['M164 36h41', 'M164 69h41', 'M164 102h41', 'M378 36q52 0 57 31', 'M378 103q49-4 57-30'],
  ][index];
  return <figure className="pam-exhibit">
    <svg viewBox="0 0 620 136" role="img" aria-label={title} className="pam-diagram">
      <defs><marker id={arrowId} markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0l6 3-6 3" fill="none" stroke="#526a6d" /></marker></defs>
      <rect x="1" y="1" width="618" height="134" rx="8" fill="#f7f6f1" stroke="#d7dfdc" />
      <path d="M17 15h586M17 121h586M23 10v116m574-116v116" stroke="#dfe4dd" strokeDasharray="3 5" />
      {parallel ? <>
        {index === 7 && <path d="M348 12v112" stroke="#876630" strokeDasharray="4 4" />}
        {paths.map((d, i) => <path key={d} d={d} fill="none" stroke={['#537771', '#566f87', '#95604d'][i % 3]} strokeWidth={i < 3 ? 2.4 : 1.25} strokeDasharray={index === 7 && i === 2 ? '6 5' : undefined} markerEnd={`url(#${arrowId})`} />)}
        {(index === 2 ? [[188, 29], [332, 67], [282, 105], [483, 29], [483, 67], [483, 105]] : [[93, 36], [218, 74], [348, 36], [348, 74], [435, 107], [518, 107]]).map(([x, y], i) =>
          <g key={i}><circle cx={x} cy={y} r="10" fill="#fffdf5" stroke="#526a6d" /><text x={x} y={y + 4} textAnchor="middle" fill="#233238" fontSize="11">{i + 1}</text></g>)}
      </> : <>
        {connections.map(d => <path key={d} d={d} fill="none" stroke="#526a6d" strokeWidth="1.35" markerEnd={`url(#${arrowId})`} />)}
        {(index === 0 || index === 10 ? [[92, 27], [92, 67], [92, 107], [296, 27], [296, 67], [490, 67]] :
          index === 3 || index === 8 ? [[100, 34], [304, 34], [510, 34], [100, 101], [304, 101], [510, 101]] :
          [[95, 37], [303, 37], [516, 37], [95, 97], [303, 97], [516, 97]]).map(([x, y], i) =>
          <g key={i}><rect x={x - 34} y={y - 12} width="68" height="24" rx="4" fill={['#dceae4', '#e5e9ef', '#f1e4d7'][i % 3]} stroke="#526a6d" /><text x={x} y={y + 4} textAnchor="middle" fill="#233238" fontSize="12">{i + 1}</text></g>)}
      </>}
    </svg>
    <figcaption><ol>{labels.map((label, i) => <li key={label}><span>{i + 1}</span> {label}</li>)}</ol></figcaption>
  </figure>;
}

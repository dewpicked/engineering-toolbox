const expressions = {
  welcome: { tilt: -5, eyes: 'M73 80h1m34 0h1', mouth: 'M81 98q11 13 22-1' },
  listen: { tilt: 8, eyes: 'M76 80h1m35-1h1', mouth: 'M86 100q6 4 12 0' },
  think: { tilt: -9, eyes: 'M68 76h1m36-1h1', mouth: 'M87 102q7-4 13-1' },
  sketch: { tilt: 9, eyes: 'M75 83h1m36 0h1', mouth: 'M83 100q8 8 17-2' },
  idea: { tilt: -4, eyes: 'M74 78h1m36-1h1', mouth: 'M83 97q9 2 17 0-5 12-15 6z' },
  test: { tilt: 10, eyes: 'M75 83h1m36 0h1', mouth: 'M86 101q7-2 12 0' },
  results: { tilt: 7, eyes: 'M73 83h1m36 0h1', mouth: 'M84 101q9 4 15-2' },
  reflect: { tilt: -6, eyes: 'M66 79q5-5 10 0m28 0q5-5 10 0', mouth: 'M81 98q10 10 22-1' },
};

function Notebook({ writing = false }) {
  return <g transform={writing ? 'rotate(11 109 167)' : 'rotate(-9 103 166)'}>
    <rect x="76" y="146" width="60" height="46" rx="4" fill="#dec28f" />
    <path d="M86 146v46m9-35h30m-30 8h24m-24 8h16" stroke="#847250" strokeWidth="1.5" />
    <path d="M79 154h-6m6 11h-6m6 11h-6m6 10h-6" />
  </g>;
}

function Mug() {
  return <g>
    <path d="M126 152h26v11a9 9 0 0 1-9 9h-8a9 9 0 0 1-9-9zm26 2h4a5 5 0 0 1 0 11h-4" fill="#c98062" />
    <path d="M134 147q-5-4 0-10m7 10q5-4 0-11" stroke="#847250" strokeWidth="1.5" />
  </g>;
}

export default function Oscar({ pose = 'welcome', size = 'chapter', presentation = false }) {
  const { tilt, eyes, mouth } = expressions[pose];
  const writing = pose === 'sketch';
  return <svg className={'oscar-portrait oscar-' + size} viewBox="0 0 180 202" aria-hidden="true" focusable="false">
    <g stroke="#293e3e" strokeWidth={presentation ? '2.1' : '2.4'} strokeLinecap="round" strokeLinejoin="round">
      {presentation ? <g>
        <circle cx="92" cy="106" r="73" fill="#eee7d7" stroke="none" />
        <path d="M14 163h13m-6-6v12m133-119h14m-7-7v14" fill="none" stroke="#afaa97" strokeWidth="1" />
      </g> : <path d="M24 173c-16-26-12-52 2-75 9-15-2-42 14-61 16-21 56-23 84-10 34 15 45 38 38 63-7 27 9 52-4 78-15 32-112 41-134 5Z" fill="#eee7d7" stroke="none" />}
      <path d="M33 189v-17q0-30 29-37l19-5h22l20 5q27 7 28 28l-5 26Z" fill="#638685" />
      <path d="M77 130v-16h28v17l-13 13z" fill="#eac0a0" />
      {presentation && <path d="M39 174q11 6 22 4m82-7q-8 7-17 8m-61-8h14v11H65z" fill="none" stroke="#426566" strokeWidth="1.25" />}
      <path d="m76 129 16 15-13 9-12-18m38-6-13 15 13 9 10-17m-23 16v36m-42-34-4 27m87-29 5 29" fill="none" />
      <g transform={`rotate(${tilt} 91 96)`}>
        <path d="M58 67c-7-8-13-3-13 7 0 8 8 12 12 10m64-17c8-8 15-3 15 7-1 8-7 11-13 10" fill="#eac0a0" />
        <path d="M54 61q0-34 34-34 36 0 39 35l-1 19q-4 38-35 42-29-2-36-35z" fill="#f3c9a9" />
        <path d="M53 68c-1-8-6-18-3-29 3-10 11-15 19-17l-5-11q12 1 19 10l4-13q11 4 15 12c28 4 37 22 26 49l-7-12-4-15c-10 3-22 1-27-3-9 9-22 10-29 8l-3 19z" fill="#514237" />
        <path d="M70 31q9-4 21-4m9-1q10 1 17 7" fill="none" stroke="#826952" strokeWidth="1.4" />
        <path d="M62 65q8-5 17-2m24 0q9-4 17 2" fill="none" stroke="#514237" strokeWidth="1.7" />
        <circle cx="72" cy="79" r="13" fill="#fff5df" fillOpacity=".42" />
        <circle cx="111" cy="79" r="13" fill="#fff5df" fillOpacity=".42" />
        <path d="M85 78q6-5 13 0m-39-1-10-4m75 4 9-4m-43 10-3 9 7 1" fill="none" />
        <path d={eyes} fill="none" strokeWidth={pose === 'reflect' ? '2.1' : '4.3'} />
        <path d={mouth} fill={pose === 'idea' ? '#fff7e6' : 'none'} />
        <path d="M65 94h6m43 0h6m-43 15 2 2m4 0 2 2m12 0 2-2m5-2 2-2" stroke="#b9816b" strokeWidth="1.5" />
      </g>
      {(pose === 'welcome' || pose === 'reflect') && <Mug />}
      {pose === 'listen' && <g fill="#f3c9a9"><path d="M137 151q-3-15 5-28l2-13q4-6 7 0v9q10-2 9 7l-6 24z" /><path d="m147 133 6-7" fill="none" /></g>}
      {pose === 'think' && <g fill="#f3c9a9"><path d="M37 158q-5-20-4-44l2-27q2-9 6-6 4 2 2 12l-1 7 6-8q6-5 8 0l-7 12q-1 11-5 18l9 32z" /><path d="m36 142 12-3 5 16-15 5z" fill="#96a9a0" /></g>}
      {pose === 'idea' && <g fill="#f3c9a9"><path d="M140 160q12-19 13-35l-5-12q-3-7 2-8l5 8 2-25q2-7 6-4l-1 29q12 6 6 20l-14 32z" /><path d="m142 151 16 7-5 13-16-7z" fill="#96a9a0" /><path d="m152 74-5-6m15 4 1-7m8 12 5-4" fill="none" stroke="#a2674d" /></g>}
      {(pose === 'sketch' || pose === 'results' || pose === 'reflect') && <Notebook writing={writing} />}
      {pose === 'sketch' && <g><path d="m64 176 27-32 6 5-28 33-9 4z" fill="#c98062" /><path d="M48 174q8-10 16-7l10 4q6 6-2 9l-12-2-8 9z" fill="#f3c9a9" /></g>}
      {pose === 'test' && <g><path d="M64 164h70v24H64z" fill="#d2a966" /><path d="M72 164v11m8-11v6m8-6v11m8-11v6m8-6v11m8-11v6m8-6v11m8-11v6" strokeWidth="1.6" /><path d="M48 177q8-13 17-9l7 3q7 6-3 10l-18 7zm98-2q-7-11-16-7l-6 3q-6 7 4 9l17 8z" fill="#f3c9a9" /></g>}
      {pose === 'results' && <path d="M112 167q10-12 17-8l9 7q3 7-6 8l-8-5-5 8z" fill="#f3c9a9" />}
      <path d="M32 190h119" stroke="#847250" strokeWidth="1.5" />
    </g>
  </svg>;
}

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

const positions = {
  gap: [164, 83, 0],
  scenario: [153, 55, 0],
  system: [153, 55, 0],
  experiment: [166, 68, 0],
  ramp: [170, 72, 12],
  platform: [151, 81, 0],
  tilt: [155, 67, 14],
  modular: [158, 66, 0],
};

function Bike() {
  return <g>
    <circle cx="7" cy="0" r="13" fill="var(--surface)" />
    <circle cx="59" cy="0" r="13" fill="var(--surface)" />
    <path d="M7 0 23-19 39 0H7l31-1 13-21 8 22M23-19h27m-26 3-4-10m-7 0h14m24 4-4-8h8" />
    <path d="m43-17-10 14" strokeWidth="4" />
    <circle cx="39" cy="0" r="2" fill="currentColor" />
  </g>;
}

export default function BikeCarrierSketch({ variant = 'scenario', label }) {
  const [x, y, angle] = positions[variant];
  const geometry = {
    gap: 'M122 70h40m7 4v25m-4-20 4-5 4 5m-8 15 4 5 4-5',
    scenario: 'M122 70h103m-67 31h74m-68-4-6 4 6 4m62-8 6 4-6 4',
    system: 'M122 70h107m-91-50h96v60m-96-60v57m30 7v14m-5-5 5 5 5-5',
    experiment: 'M122 70h35l69 28m-61-65 19 8m-6-7 6 7-9 1M150 91v10h77V91',
    ramp: 'M122 70h50l54 27h15',
    platform: 'M122 70h20v26h95m-82-9 30-17 27 17m-23-23v-20m-5 5 5-5 5 5',
    tilt: 'M122 70h24l84 27m-73-20a13 13 0 0 1 11-13m-5-2 5 2-1 5',
    modular: 'M122 70h17m5 9h43m9 0h35m-84-5v10m36-10v10m16-10v10m29-10v10m-43-3-15 17',
  };
  return <svg className="bike-carrier-sketch" viewBox="0 0 250 112" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
    <path d="M10 101h232" opacity=".35" />
    <path d="M9 85V63l18-6 17-20h53l21 20v27H9z" fill="var(--sketch-paper)" />
    <path d="m33 55 15-15h20v15zm40 0V40h21l16 15zM118 79h10v-9h-6" />
    <circle cx="33" cy="86" r="12" fill="var(--surface)" />
    <circle cx="94" cy="86" r="12" fill="var(--surface)" />
    <path d={geometry[variant]} stroke="var(--sketch-accent)" />
    <g transform={`translate(${x} ${y}) rotate(${angle})`}><Bike /></g>
  </svg>;
}

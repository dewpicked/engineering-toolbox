const corners = [[-103, -65], [103, -65], [103, 65], [-103, 65]];
const bolts = [[-80, -45], [80, -45], [80, 45], [-80, 45]];
const plates = [
  { height: -60, thickness: 16, bore: 34, fill: '#eaf0f5' },
  { height: 4, thickness: 24, bore: 45, fill: '#c4d6db' },
  { height: 82, thickness: 11, bore: 34, fill: '#f1f5f4' },
];

function project(x, y, z) {
  return [250 + (x - y) * .85, 172 + (x + y) * .36 - z];
}

function outline(points) {
  return points.map(point => point.join(',')).join(' ');
}

function Plate({ height, thickness, bore, fill }) {
  const top = corners.map(([x, y]) => project(x, y, height));
  const lower = corners.map(([x, y]) => project(x, y, height - thickness));
  const [cx, cy] = project(0, 0, height);

  return <g>
    <polygon points={outline([top[1], top[2], top[3], lower[3], lower[2], lower[1]])} fill="#b9cdd5" fillOpacity=".52" />
    <polyline points={outline([top[2], lower[2]])} />
    <polygon points={outline(top)} fill={fill} fillOpacity=".91" />
    <path d={`M${cx - 56} ${cy}h112m-56-31v62`} stroke="#78939d" strokeWidth=".85" strokeDasharray="9 3 2 3" />
    <ellipse cx={cx} cy={cy + 1.4} rx={1.202 * bore} ry={.509 * bore} fill="#e1ebee" fillOpacity=".82" stroke="#78939d" />
    <ellipse cx={cx} cy={cy} rx={1.202 * bore} ry={.509 * bore} fill="none" />
    {bolts.map(([x, y]) => {
      const [bx, by] = project(x, y, height);
      return <g key={`${x},${y}`}>
        <ellipse cx={bx} cy={by} rx="10" ry="4.3" fill="none" stroke="#78939d" strokeWidth=".95" />
        <ellipse cx={bx} cy={by} rx="6.8" ry="2.8" fill="#e1ebee" />
      </g>;
    })}
    {[-38, -30, -22, -14, -6, 2].map(x => {
      const [hx, hy] = project(x, 65, height);
      return <path key={x} d={`M${hx} ${hy + thickness - 2}l5 -7`} stroke="#78939d" strokeWidth=".85" />;
    })}
  </g>;
}

export function BlueprintDrawing() {
  return <svg viewBox="0 0 500 290" width="1000" height="580" focusable="false"
    fill="none" stroke="#48667c" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
    <g stroke="#78939d" strokeDasharray="4 5">
      <path d="M66 144C89 141 85 61 119 61m-53 83h53m-53 0c23 3 19 83 53 83" />
      <path d="M190 61c54 0 37 74 97 82m-97 1h97m-97 83c54 0 37-74 97-82" />
      <path d="M243 198c0 65-121 71-121 50m0 0 1 11m-1-11 10 5" />
    </g>
    <g transform="translate(22 122)">
      <path d="M0 25 25 36 49 23V0L25 13 0 2Z" fill="#eaf0f5" />
      <path d="M25 13v23M0 25l49-25" strokeDasharray="3 3" />
    </g>
    <g transform="translate(125 40)" fill="#f1f5f4">
      <path d="M0 26 36 41 63 25V5L35 20 0 6Z" />
      <path d="M36 41V20M0 6 36-9 63 5" />
      <ellipse cx="46" cy="24" rx="4" ry="3" /><ellipse cx="55" cy="19" rx="3" ry="2" />
    </g>
    <g transform="translate(126 103) scale(.23)">
      <g transform="translate(-106 0)"><Plate height={0} thickness={17} bore={35} fill="#c4d6db" /></g>
    </g>
    <g transform="translate(124 208)" fill="#eaf0f5">
      <path d="M0 15 31 30 65 13 35 0 0 15v7l31 15 34-17v-7M31 30v7" />
      <path d="M13 16 35 5l19 8-23 11Z" fill="#c4d6db" />
    </g>
    <g transform="translate(210 87)">
      <path d="M0 0v34h42" />
      <path d="M3 28 14 22 22 25 30 12 39 8" stroke="#557974" strokeWidth="1.7" />
      <circle cx="30" cy="12" r="2" fill="#eaf0f5" />
    </g>
    <g transform="translate(194 29) scale(.68)">
      {plates.map(plate => <Plate key={plate.height} {...plate} />)}
      {bolts.map(([x, y]) => {
        const [gx, top] = project(x, y, 105);
        const [, bottom] = project(x, y, -80);
        return <path key={`${x},${y}`} d={`M${gx} ${top}V${bottom}`} stroke="#78939d" strokeDasharray="4 5" opacity=".65" />;
      })}
    </g>
  </svg>;
}

export default function Blueprint() {
  return <div className="blueprint" aria-hidden="true"><BlueprintDrawing /></div>;
}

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

// Orthographic axonometric sketch of the bolted stack.
export default function Blueprint() {
  return <div className="blueprint" aria-hidden="true">
    <svg viewBox="0 0 500 332" width="1000" height="664" focusable="false"
      fill="none" stroke="#48667c" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      {plates.map(plate => <Plate key={plate.height} {...plate} />)}
      {[...bolts, [0, 0]].map(([x, y]) => {
        const [gx, top] = project(x, y, 113);
        const [, bottom] = project(x, y, -80);
        return <path key={`${x},${y}`} d={`M${gx} ${top}V${bottom}`} stroke="#78939d" strokeWidth=".8" opacity=".65" strokeDasharray="4 5" />;
      })}
      <polyline points={outline([project(-130, 0, -72), project(130, 0, -72)])} stroke="#78939d" opacity=".65" strokeDasharray="4 5" />
    </svg>
  </div>;
}

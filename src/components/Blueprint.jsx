import { useEffect, useRef } from 'react';

// Axonometric projection of three plates from a bolted assembly.
export default function Blueprint() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const context = canvas.getContext('2d');
    const scale = 2;
    context.scale(scale, scale);
    const project = ([x, y, z]) => [250 + x * 0.85 - y * 0.85, 172 + x * 0.36 + y * 0.36 - z];
    function line(points, color, close = false) {
      context.beginPath();
      points.map(project).forEach(([x, y], i) => i ? context.lineTo(x, y) : context.moveTo(x, y));
      if (close) context.closePath();
      context.strokeStyle = color;
      context.stroke();
    }
    const corners = [[-103, -65], [103, -65], [103, 65], [-103, 65]];
    const bolts = [[-80, -45], [80, -45], [80, 45], [-80, 45]];
    context.setLineDash([4, 5]);
    for (const [x, y] of [...bolts, [0, 0]]) line([[x, y, -80], [x, y, 117]], '#7997ad');
    line([[-140, 0, -55], [145, 0, -55]], '#7997ad');
    context.setLineDash([]);
    for (const [z, thickness, radius] of [[-60, 16, 34], [4, 24, 45], [82, 11, 34]]) {
      const color = z === 4 ? '#005b85' : '#386d8d';
      const outline = height => corners.map(([x, y]) => [x, y, height]);
      line(outline(z), color, true);
      line(outline(z - thickness).slice(1), color);
      for (const [x, y] of corners.slice(1)) line([[x,y,z], [x,y,z-thickness]], color);
      for (const [cx, cy, r] of [[0, 0, radius], ...bolts.map(([x,y]) => [x,y,6])]) {
        const ring = Array.from({ length: 49 }, (_, i) => {
          const angle = i * Math.PI / 24;
          return [cx + r * Math.cos(angle), cy + r * Math.sin(angle), z];
        });
        line(ring, color, true);
      }
    }
    return () => context.reset();
  }, []);
  return <div className="blueprint" aria-hidden="true"><canvas ref={ref} width="1000" height="664" /></div>;
}

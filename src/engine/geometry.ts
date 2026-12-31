import type { Cell, Level } from '../types/game';

// One turn here is a quarter of a circle. The outer gesture surface stays fixed.
export function boardTransform(turns: number) {
  'worklet';
  const angle = (turns * Math.PI) / 2;
  const scale = 1 / (Math.abs(Math.cos(angle)) + Math.abs(Math.sin(angle)));
  return { angle, scale };
}

export function boardPoint(x: number, y: number, side: number, turns: number): Cell {
  'worklet';
  const { angle, scale } = boardTransform(turns);
  const center = side / 2;
  const dx = (x - center) / scale;
  const dy = (y - center) / scale;
  return [
    center + dx * Math.cos(angle) + dy * Math.sin(angle),
    center - dx * Math.sin(angle) + dy * Math.cos(angle),
  ];
}

export function snapTurn(turns: number, velocity: number) {
  'worklet';
  return Math.round(turns + Math.max(-0.45, Math.min(0.45, velocity * 0.1)));
}

// Voronoi-style nearest segment selection, with a cap to avoid taps on empty space.
export function hitTest(level: Level, x: number, y: number) {
  let best = 0.57 ** 2,
    id: string | null = null;
  for (const a of level.arrows) {
    if (!a.active) continue;
    for (let i = 1; i < a.path.length; i++) {
      const [u, v] = a.path[i - 1],
        [w, z] = a.path[i];
      const dx = Math.max(0, Math.min(u, w) - x, x - Math.max(u, w));
      const dy = Math.max(0, Math.min(v, z) - y, y - Math.max(v, z));
      const d = dx * dx + dy * dy;
      if (d < best) {
        best = d;
        id = a.id;
      }
    }
  }
  return id;
}
export function arrowPath(points: Cell[], direction: Cell, offset = 0): string {
  'worklet';
  const [dx, dy] = direction,
    [x, y] = points[points.length - 1];
  let d = 'M' + (points[0][0] + offset) + ' ' + points[0][1];
  for (let i = 1; i < points.length; i++) d += ' L' + (points[i][0] + offset) + ' ' + points[i][1];
  const u = x + offset - 0.32 * dx,
    v = y - 0.32 * dy;
  return (
    d +
    ' M' +
    (u + 0.28 * dy) +
    ' ' +
    (v - 0.28 * dx) +
    ' L' +
    (x + offset + 0.03 * dx) +
    ' ' +
    (y + 0.03 * dy) +
    ' L' +
    (u - 0.28 * dy) +
    ' ' +
    (v + 0.28 * dx)
  );
}

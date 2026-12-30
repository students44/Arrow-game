import type { Cell, Level } from '../types/game';
import { tutorials } from '../data/tutorials';
import { initializeLevel, inside } from './core';
import { solveLevel } from './solver';

function random(seed: number) {
  let state = seed | 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
const dirs: Cell[] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
// Place the last arrow first. Each new head must be able to exit through
// unoccupied cells. A later insertion is free to cross this exit corridor.
function build(n: number, seed: number) {
  const rng = random(seed),
    pick = (limit: number) => Math.floor(rng() * limit);
  const size = 8 + Math.floor((n - 6) / 12);
  const target = 8 + Math.floor((n - 6) / 4);
  const used = new Set<number>();
  const paths: Cell[][] = [];
  const key = ([x, y]: Cell) => y * size + x;
  const empty = (p: Cell) => inside(p, size) && !used.has(key(p));
  for (let i = 0; i < target; i++) {
    let best: Cell[] | null = null,
      score = -1;
    const length = 3 + pick(3 + Math.floor(n / 18));
    for (let trial = 0; trial < 100; trial++) {
      const head: Cell = [pick(size), pick(size)];
      if (!empty(head)) continue;
      let dir = pick(4);
      const [dx, dy] = dirs[dir];
      const avoid = new Set([key(head)]);
      let open = 0;
      for (let j = 1; j < size; j++) {
        const ahead: Cell = [head[0] - dx * j, head[1] - dy * j];
        if (!inside(ahead, size)) break;
        if (!empty(ahead)) {
          open = -1;
          break;
        }
        avoid.add(key(ahead));
        open++;
      }
      if (open < 0) continue;
      const path = [head];
      let [x, y] = head,
        steps = 1;
      while (steps < length) {
        const turn = rng() < 0.5 ? 1 : 3;
        const options = [dir, (dir + turn) % 4, (dir + 4 - turn) % 4];
        if (steps === 1) options.length = 1;
        else if (rng() < 0.22 + n * 0.002) options.push(options.shift()!);
        const next = options.find((d) => {
          const cell: Cell = [x + dirs[d][0], y + dirs[d][1]];
          return empty(cell) && !avoid.has(key(cell));
        });
        if (next === undefined) break;
        x += dirs[next][0];
        y += dirs[next][1];
        avoid.add(key([x, y]));
        if (next === dir && steps > 1) path.pop();
        path.push([x, y]);
        dir = next;
        steps++;
      }
      if (steps < 2) continue;
      const rank = steps + Math.min(4, open) * 0.35 + path.length * 0.08 + rng() * 0.45;
      if (rank > score) {
        best = path;
        score = rank;
      }
      if (steps === length && open >= 2) break;
    }
    if (!best) break;
    paths.push(best.reverse());
    for (let k = 1; k < best.length; k++) {
      const [x, y] = best[k - 1],
        [u, v] = best[k];
      for (let j = 0; j <= Math.abs(x - u) + Math.abs(y - v); j++)
        used.add(key([x + j * Math.sign(u - x), y + j * Math.sign(v - y)]));
    }
  }
  return initializeLevel(size, paths);
}
export function generateLevel(n: number, seed = 17097 + n * 9749): Level {
  if (!Number.isInteger(n) || n < 1 || n > 100) throw Error('Invalid level number');
  if (n <= 5) {
    const { size, paths } = tutorials[n - 1];
    const l = initializeLevel(size, paths);
    if (!solveLevel(l)) throw Error('Invalid tutorial ' + n);
    return l;
  }
  for (let attempt = 0; attempt < 8; attempt++) {
    const level = build(n, seed + attempt * 104729);
    if ((level.arrows.length >= 7 + Math.floor((n - 6) / 5) || attempt === 7) && solveLevel(level))
      return level;
  }
  throw Error('Failed to generate level ' + n);
}
export const dailyLevel = (date: string) => generateLevel(64, Number(date.replace(/-/g, '')));

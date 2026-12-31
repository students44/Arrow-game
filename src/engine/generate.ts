import type { Cell, Level, Session } from '../types/game';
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
function build(
  complexity: number,
  seed: number,
  size: number,
  target: number,
  easy = false,
  dense = false,
) {
  const rng = random(seed),
    pick = (limit: number) => Math.floor(rng() * limit);
  const used = new Set<number>();
  const paths: Cell[][] = [];
  const key = ([x, y]: Cell) => y * size + x;
  const empty = (p: Cell) => inside(p, size) && !used.has(key(p));
  for (let i = 0; i < target; i++) {
    let best: Cell[] | null = null,
      score = -1;
    // Shorter paths fill the remaining gaps without forcing a larger grid.
    const length = dense
      ? (easy || i > target * 0.65 ? 2 : 3) + pick(4)
      : 3 + pick(3 + Math.floor(complexity / 18));
    const trials = dense ? 300 : 100;
    for (let trial = 0; trial < trials; trial++) {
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
        else if (rng() < 0.22 + complexity * 0.002) options.push(options.shift()!);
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
      const exitScore = Math.min(4, open) * (easy ? 0.12 : 0.35);
      const rank = steps + exitScore + path.length * 0.08 + rng() * 0.45;
      if (rank > score) {
        best = path;
        score = rank;
      }
      // Easy boards also accept short, unobstructed routes to the edge.
      if (steps === length && (easy ? open <= 1 : open >= 2)) break;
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
export const difficulty = (n: number) => (n % 2 === 0 ? 'Hard' : 'Easy');

export const currentLayout = 3;
export function generateLevel(
  n: number,
  seed = 17097 + Math.imul(n, 9749) + Math.floor(n / 4294967296),
  layoutVersion: Session['layoutVersion'] = currentLayout,
): Level {
  if (!Number.isSafeInteger(n) || n < 1 || (layoutVersion < 3 && n > 100))
    throw Error('Invalid level number');
  if (layoutVersion === 1) return legacyLevel(n, seed);
  const easy = difficulty(n) === 'Easy';
  // Keep later boards readable on phones while the seed continues to change.
  const stage = Math.min(28, Math.floor((n - 1) / 4));
  const dense = layoutVersion === 3;
  const base = dense ? (easy ? 20 : 30) : easy ? 10 : 16;
  const target = base + stage;
  const size = Math.ceil(Math.sqrt(target * 6));
  const complexity = (easy ? 0 : 18) + Math.floor(stage / 2);
  let best: Level | undefined;
  for (let attempt = 0; attempt < 8; attempt++) {
    // Allow one more row and column if the paths won't fit on the first boards.
    const side = attempt < (dense ? 2 : 4) ? size : Math.min(size + 1, dense ? 20 : 16);
    const level = build(complexity, seed + attempt * 104729, side, target, easy, dense);
    if (best && level.arrows.length <= best.arrows.length) continue;
    if (!solveLevel(level)) continue;
    best = level;
    if (level.arrows.length === target) break;
  }
  if (!best) throw Error('Failed to generate level ' + n);
  return best;
}

// Existing saves reference arrow IDs on the original boards.
function legacyLevel(n: number, seed: number): Level {
  if (n <= 5) {
    const { size, paths } = tutorials[n - 1];
    const l = initializeLevel(size, paths);
    if (!solveLevel(l)) throw Error('Invalid tutorial ' + n);
    return l;
  }
  const size = 8 + Math.floor((n - 6) / 12);
  const target = 8 + Math.floor((n - 6) / 4);
  for (let attempt = 0; attempt < 8; attempt++) {
    const level = build(n, seed + attempt * 104729, size, target);
    if ((level.arrows.length >= 7 + Math.floor((n - 6) / 5) || attempt === 7) && solveLevel(level))
      return level;
  }
  throw Error('Failed to generate level ' + n);
}
export const dailyLevel = (date: string, layoutVersion: Session['layoutVersion'] = currentLayout) =>
  generateLevel(64, Number(date.replace(/-/g, '')), layoutVersion);

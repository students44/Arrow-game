import type { Arrow, Cell, Level, Run } from '../types/game';
export const inside = ([x, y]: Cell, size: number) => x >= 0 && y >= 0 && x < size && y < size;
export function getArrowDirection(path: Cell[]): Cell {
  const [x, y] = path[path.length - 1],
    [u, v] = path[path.length - 2];
  return [Math.sign(x - u), Math.sign(y - v)];
}
export function getArrowOccupiedCells(path: Cell[]): Cell[] {
  if (
    path.length < 2 ||
    path.some((p) => p.length !== 2 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 64))
  )
    throw Error('Invalid coordinates');
  const cells = [path[0]];
  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i - 1],
      [a, b] = path[i];
    if ((a === x) === (b === y)) throw Error('Expected a nonzero orthogonal segment');
    for (let k = 1; k <= Math.abs(a - x) + Math.abs(b - y); k++)
      cells.push([x + k * Math.sign(a - x), y + k * Math.sign(b - y)]);
  }
  return cells;
}
export function initializeLevel(size: number, paths: Cell[][]): Level {
  const arrows = paths.map((path, i) => ({
    id: 'a' + i,
    path,
    cells: getArrowOccupiedCells(path),
    direction: getArrowDirection(path),
    color: '#111827',
    active: true,
  }));
  const level = { size, arrows };
  if (!validateLevel(level)) throw Error('Overlapping or invalid level');
  return level;
}
export function validateLevel(level: Level) {
  try {
    const { size, arrows } = level;
    if (!Number.isInteger(size) || size < 2 || size > 64 || !arrows.length) return false;
    const used = new Set<string>(),
      ids = new Set<string>();
    for (const a of arrows) {
      if (!a.id || ids.has(a.id) || String(a.direction) !== String(getArrowDirection(a.path)))
        return false;
      ids.add(a.id);
      const cells = getArrowOccupiedCells(a.path);
      if (cells.length !== a.cells.length) return false;
      for (let i = 0; i < cells.length; i++) {
        const key = String(cells[i]);
        if (!inside(cells[i], size) || key !== String(a.cells[i]) || used.has(key)) return false;
        used.add(key);
      }
    }
    return true;
  } catch {
    return false;
  }
}
// The last step leaves the entire tail two units beyond the final grid point.
export function getArrowExitPath(a: Arrow, size: number): Cell[] {
  const [x, y] = a.cells[a.cells.length - 1],
    [dx, dy] = a.direction;
  const toEdge = dx === 1 ? size - x : dx === -1 ? x + 1 : dy === 1 ? size - y : y + 1;
  return Array.from(
    { length: toEdge + a.cells.length },
    (_, i) => [x + dx * (i + 1), y + dy * (i + 1)] as Cell,
  );
}
// Shared by collision tests and the SVG worklet. Interpolate only the two ends.
export function bodyAt(track: Cell[], length: number, step: number): Cell[] {
  'worklet';
  const first = Math.floor(step),
    fraction = step - first;
  const body = track.slice(first, first + length);
  if (fraction > 0) {
    const tail = track[first],
      next = track[first + 1],
      head = track[first + length - 1],
      end = track[first + length];
    body[0] = [tail[0] + (next[0] - tail[0]) * fraction, tail[1] + (next[1] - tail[1]) * fraction];
    body.push([head[0] + (end[0] - head[0]) * fraction, head[1] + (end[1] - head[1]) * fraction]);
  }
  return body;
}
export function* simulateArrowMovement(a: Arrow, size: number) {
  const track = a.cells.concat(getArrowExitPath(a, size));
  for (let i = 0; i <= track.length - a.cells.length; i++) yield bodyAt(track, a.cells.length, i);
}
export function checkCollision(level: Level, a: Arrow) {
  const occupied = new Set(
    level.arrows.filter((b) => b.active && b.id !== a.id).flatMap((b) => b.cells.map(String)),
  );
  for (const frame of simulateArrowMovement(a, level.size)) {
    const seen = new Set<string>();
    for (const cell of frame) {
      if (!inside(cell, level.size)) continue;
      const key = String(cell);
      if (seen.has(key) || occupied.has(key)) return true;
      seen.add(key);
    }
  }
  return false;
}
export function canRemoveArrow(level: Level, id: string) {
  const a = level.arrows.find((b) => b.id === id);
  return !!a?.active && !checkCollision(level, a);
}
export const getAvailableMoves = (level: Level) =>
  level.arrows.filter((a) => canRemoveArrow(level, a.id));
export const getHint = (level: Level) =>
  level.arrows.find((a) => canRemoveArrow(level, a.id))?.id ?? null;
export const checkWinCondition = (r: Run) => r.level.arrows.every((a) => !a.active);
export const checkGameOver = (r: Run) => r.mistakes >= 3;
const toggle = (level: Level, id: string, active: boolean) => ({
  ...level,
  arrows: level.arrows.map((a) => (a.id === id ? { ...a, active } : a)),
});
export function removeArrow<T extends Run>(r: T, id: string): T {
  if (checkGameOver(r) || !r.level.arrows.some((a) => a.active && a.id === id)) return r;
  if (!canRemoveArrow(r.level, id)) return { ...r, mistakes: r.mistakes + 1, moves: r.moves + 1 };
  return {
    ...r,
    level: toggle(r.level, id, false),
    history: [...r.history, id],
    moves: r.moves + 1,
  };
}
export function undoMove<T extends Run>(r: T): T {
  if (!r.history.length || checkGameOver(r) || checkWinCondition(r)) return r;
  return {
    ...r,
    level: toggle(r.level, r.history[r.history.length - 1], true),
    history: r.history.slice(0, -1),
  };
}
export function restartLevel(level: Level): Run {
  return {
    level: { ...level, arrows: level.arrows.map((a) => ({ ...a, active: true })) },
    history: [],
    mistakes: 0,
    moves: 0,
  };
}

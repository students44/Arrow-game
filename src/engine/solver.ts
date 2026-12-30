import type { Level } from '../types/game';
import { validateLevel } from './core';
// Independent topological solver. Removals can only destroy dependencies.
export function solveLevel(level: Level): string[] | null {
  if (!validateLevel(level)) return null;
  const { size, arrows } = level;
  const owners = new Map<number, { id: string; offset: number }>();
  const deps = new Map<string, Set<string>>();
  for (const a of arrows)
    if (a.active) {
      a.cells.forEach(([x, y], offset) => owners.set(y * size + x, { id: a.id, offset }));
      deps.set(a.id, new Set());
    }
  for (const a of arrows)
    if (a.active) {
      const [x, y] = a.cells[a.cells.length - 1],
        [dx, dy] = a.direction;
      for (let i = 1; i < size; i++) {
        const u = x + i * dx,
          v = y + i * dy;
        if (u < 0 || v < 0 || u >= size || v >= size) break;
        const owner = owners.get(v * size + u);
        if (!owner) continue;
        if (owner.id === a.id) {
          if (owner.offset >= i) return null;
        } else deps.get(a.id)!.add(owner.id);
      }
    }
  const order: string[] = [];
  while (deps.size) {
    let progress = false;
    for (const [id, blockers] of deps) {
      if (blockers.size) continue;
      order.push(id);
      deps.delete(id);
      progress = true;
      deps.forEach((set) => set.delete(id));
    }
    if (!progress) return null;
  }
  return order;
}

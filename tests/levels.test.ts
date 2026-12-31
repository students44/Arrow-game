import { generateLevel, dailyLevel, difficulty } from '../src/engine/generate';
import { solveLevel } from '../src/engine/solver';
import {
  checkWinCondition,
  getAvailableMoves,
  initializeLevel,
  removeArrow,
  restartLevel,
} from '../src/engine/core';
test('campaign alternates easy and hard boards with more arrows and blocked exits', () => {
  const boards = Array.from({ length: 100 }, (_, i) => {
    const n = i + 1;
    const level = generateLevel(n);
    const count = level.arrows.length;
    const blocked = count - getAvailableMoves(level).length;
    expect(difficulty(n)).toBe(n % 2 ? 'Easy' : 'Hard');
    expect(count).toBeGreaterThan(generateLevel(n, undefined, 1).arrows.length);
    expect(count).toBeGreaterThan(generateLevel(n, undefined, 2).arrows.length);
    if (n <= 2) expect(count).toBe(n === 1 ? 20 : 30);
    expect(blocked).toBeGreaterThan(0);
    return { count, blocked };
  });
  for (let i = 1; i < boards.length; i++) {
    const hard = boards[i % 2 ? i : i - 1];
    const easy = boards[i % 2 ? i - 1 : i];
    expect(hard.count).toBeGreaterThan(easy.count);
    expect(hard.blocked).toBeGreaterThan(easy.blocked);
  }
}, 60000);
test('early and late levels are distinct, reproducible and solved using the movement engine', () => {
  const seen = new Set<string>();
  const first = Array.from({ length: 100 }, (_, i) => i + 1);
  for (const i of [...first, 101, 102, 201, 1000, 10001, 1000000, 1000001]) {
    const level = generateLevel(i);
    expect(level.size).toBeLessThanOrEqual(20);
    expect(level.arrows.length).toBeLessThanOrEqual(58);
    const key = JSON.stringify(level.arrows.map((a) => a.path).sort());
    expect(seen.has(key)).toBe(false);
    seen.add(key);
    expect(JSON.stringify(generateLevel(i))).toBe(JSON.stringify(level));
    let run = restartLevel(level);
    for (const id of solveLevel(level) ?? []) run = removeArrow(run, id);
    expect(checkWinCondition(run)).toBe(true);
    expect(run.moves).toBe(level.arrows.length);
  }
}, 60000);
test('solver rejects cycles and accepts different daily seeds', () => {
  expect(
    solveLevel(
      initializeLevel(5, [
        [
          [0, 1],
          [1, 1],
        ],
        [
          [4, 1],
          [3, 1],
        ],
      ]),
    ),
  ).toBeNull();
  const l = dailyLevel('2026-12-29');
  expect(solveLevel(l)).toHaveLength(l.arrows.length);
  expect(l).not.toEqual(dailyLevel('2026-12-30'));
});

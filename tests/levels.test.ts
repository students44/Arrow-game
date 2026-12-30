import { generateLevel, dailyLevel } from '../src/engine/generate';
import { solveLevel } from '../src/engine/solver';
import { checkWinCondition, initializeLevel, removeArrow, restartLevel } from '../src/engine/core';
test('all 100 levels are distinct, reproducible and solved using the movement engine', () => {
  const seen = new Set<string>();
  for (let i = 1; i <= 100; i++) {
    const level = generateLevel(i);
    const key = JSON.stringify(level.arrows.map((a) => a.path).sort());
    expect(seen.has(key)).toBe(false);
    seen.add(key);
    expect(JSON.stringify(generateLevel(i))).toBe(JSON.stringify(level));
    let run = restartLevel(level);
    for (const id of solveLevel(level) ?? []) run = removeArrow(run, id);
    expect(checkWinCondition(run)).toBe(true);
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

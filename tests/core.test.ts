import {
  initializeLevel,
  checkCollision,
  bodyAt,
  getHint,
  removeArrow,
  undoMove,
  restartLevel,
  simulateArrowMovement,
  checkWinCondition,
  checkGameOver,
} from '../src/engine/core';
const level = initializeLevel(7, [
  [
    [0, 0],
    [2, 0],
    [2, 3],
    [3, 3],
  ],
  [
    [5, 1],
    [5, 5],
  ],
]);
test('sweeps through a distant blocker and restores removals', () => {
  const start = restartLevel(level);
  expect(checkCollision(level, level.arrows[0])).toBe(true);
  expect(getHint(level)).toBe('a1');
  const next = removeArrow(start, 'a1');
  expect(undoMove(next).level).toEqual(start.level);
  expect(checkWinCondition(removeArrow(next, 'a0'))).toBe(true);
});
test('snake turns without displacing its corners', () => {
  const a = level.arrows[0],
    frames = [...simulateArrowMovement(a, 7)];
  expect(frames[2]).toEqual([
    [2, 0],
    [2, 1],
    [2, 2],
    [2, 3],
    [3, 3],
    [4, 3],
    [5, 3],
  ]);
  expect(frames[frames.length - 1].every(([x]) => x > 7)).toBe(true);
  expect(
    bodyAt(
      [
        [0, 0],
        [0, 1],
        [1, 1],
      ],
      2,
      0.5,
    ),
  ).toEqual([
    [0, 0.5],
    [0, 1],
    [0.5, 1],
  ]);
});
test('rejects intersections, invalid segments, self collision and invalid taps', () => {
  expect(() =>
    initializeLevel(4, [
      [
        [0, 1],
        [3, 1],
      ],
      [
        [1, 0],
        [1, 3],
      ],
    ]),
  ).toThrow();
  expect(() =>
    initializeLevel(4, [
      [
        [0, 0],
        [1, 1],
      ],
    ]),
  ).toThrow();
  expect(() =>
    initializeLevel(4, [
      [
        [0, 0],
        [4, 0],
      ],
    ]),
  ).toThrow();
  const loop = initializeLevel(5, [
    [
      [0, 0],
      [0, 4],
      [4, 4],
      [4, 1],
      [2, 1],
    ],
  ]);
  expect(getHint(loop)).toBe('a0'); // the tail has vacated the crossing
  const tight = initializeLevel(5, [
    [
      [0, 0],
      [0, 4],
      [4, 4],
      [4, 2],
      [1, 2],
    ],
  ]);
  expect(getHint(tight)).toBeNull();
  let r = restartLevel(level);
  expect(removeArrow(r, 'missing')).toBe(r);
  for (let i = 1; i <= 3; i++) {
    r = removeArrow(r, 'a0');
    expect(r.mistakes).toBe(i);
  }
  expect(checkGameOver(r)).toBe(true);
  expect(removeArrow(r, 'a1')).toBe(r);
});

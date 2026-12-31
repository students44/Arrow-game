import { hitTest, boardPoint, boardTransform, snapTurn } from '../src/engine/geometry';
import { initializeLevel } from '../src/engine/core';
test('hits bends, long segments and adjacent lanes', () => {
  const l = initializeLevel(6, [
    [
      [0, 0],
      [0, 5],
      [4, 5],
    ],
    [
      [1, 1],
      [1, 4],
    ],
  ]);
  expect(hitTest(l, 0.2, 3.4)).toBe('a0');
  expect(hitTest(l, 0.65, 3.4)).toBe('a1');
  expect(hitTest(l, 0, 5)).toBe('a0');
  expect(hitTest(l, 2.7, 4.8)).toBe('a0');
  expect(hitTest(l, 4, 2)).toBeNull();
});
test.each([
  [0, 20, 60],
  [1, 140, 20],
  [2, 180, 140],
  [-1, 60, 180],
  [4, 20, 60],
  [0.5, 80, 40],
])('tap maps to the same point at %s quarter turns', (turns, x, y) => {
  const [u, v] = boardPoint(x, y, 200, turns);
  expect(u).toBeCloseTo(20);
  expect(v).toBeCloseTo(60);
});
test('drag scales to fit and snaps in either direction with flick momentum', () => {
  expect(boardTransform(0.5).scale).toBeCloseTo(Math.SQRT1_2);
  expect(snapTurn(0.2, 0)).toBe(0);
  expect(snapTurn(0.7, 0)).toBe(1);
  expect(snapTurn(0.2, 5)).toBe(1);
  expect(snapTurn(-0.2, -5)).toBe(-1);
});

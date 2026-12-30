import { hitTest } from '../src/engine/geometry';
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

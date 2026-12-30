import AsyncStorage from '@react-native-async-storage/async-storage';
import { current, useGame } from '../src/store/game';
import { decode, defaults, encode, unlocked } from '../src/store/profile';
import { load, save, KEY } from '../src/services/storage';
import { getHint, canRemoveArrow, checkGameOver, checkWinCondition } from '../src/engine/core';
import { dateKey, streak } from '../src/utils/date';
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
const state = useGame.getState;
const run = () => current(state())!;
function move(id: string) {
  state().tap(id);
  state().finish(state().motion!.token);
}
function win() {
  let id = getHint(run().level);
  while (id) {
    move(id);
    id = getHint(run().level);
  }
  expect(checkWinCondition(run())).toBe(true);
}
function blocked() {
  const l = run().level;
  return l.arrows.find((a) => !canRemoveArrow(l, a.id))!.id;
}
beforeEach(() => {
  state().reset();
  state().start(1);
});
test('concurrent taps, stale callbacks, lives, game over and restart', () => {
  const id = blocked();
  state().tap(id);
  const token = state().motion!.token;
  state().tap(id);
  state().tap(getHint(run().level)!);
  state().finish(token);
  state().finish(token);
  expect(run().mistakes).toBe(1);
  expect(run().history).toEqual([]);
  move(id);
  move(id);
  expect(checkGameOver(run())).toBe(true);
  state().tap(id);
  expect(state().motion).toBeNull();
  state().restart();
  expect(run().mistakes).toBe(0);
});
test('hint and undo only charge on success', () => {
  state().undo();
  state().hint();
  state().hint();
  expect(state().profile.coins).toBe(40);
  const id = run().hint!;
  state().tap(id);
  expect(run().history.length).toBe(0);
  state().tap(id);
  state().finish(state().motion!.token);
  expect(run().history).toEqual([id]);
  state().undo();
  expect(run().history).toEqual([]);
  expect(state().profile.coins).toBe(30);
  state().hint();
  move(run().hint!);
  state().undo();
  state().hint();
  expect(state().profile.coins).toBe(0);
  expect(run().hint).toBeNull();
});
test.each([0, 1, 2])('stars, unlocks and one reward after %i mistakes', (mistakes) => {
  state().start(2);
  expect(run().number).toBe(1);
  for (let i = 0; i < mistakes; i++) move(blocked());
  win();
  expect(state().profile.stars[1]).toBe(3 - mistakes);
  expect(unlocked(state().profile)).toBe(2);
  expect(state().profile.coins).toBe(110);
  state().restart();
  win();
  expect(run().earned).toBe(0);
  expect(state().profile.stars[1]).toBe(3);
  expect(state().profile.coins).toBe(110);
  state().start(2);
  expect(run().number).toBe(2);
});
test('daily reward is unique and daily play preserves campaign', () => {
  move(getHint(run().level)!);
  state().start(1, dateKey());
  win();
  expect(state().profile.coins).toBe(160);
  state().restart();
  win();
  expect(state().profile.coins).toBe(160);
  expect(state().profile.campaign!.history).toHaveLength(1);
  expect(streak(['2026-12-31', '2027-01-01'], new Date(2027, 0, 2))).toBe(2);
});
test('storage roundtrip rebuilds live sessions and handles damaged data', async () => {
  expect(decode(null)).toEqual(defaults());
  expect(decode('{')).toEqual(defaults());
  state().setting({ theme: 'dark' });
  move(blocked());
  move(getHint(run().level)!);
  state().tick();
  state().hint();
  const p = state().profile;
  await save(p);
  expect(await AsyncStorage.getItem(KEY)).toEqual(encode(p));
  expect(await load()).toEqual(p);
  expect(
    decode(JSON.stringify({ ...p, coins: -1, campaign: { ...run(), history: ['bad'] } })).campaign,
  ).toBeNull();
  expect(decode('{"coins":-10}').coins).toBe(60);
});

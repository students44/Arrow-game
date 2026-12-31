import AsyncStorage from '@react-native-async-storage/async-storage';
import { current, useGame } from '../src/store/game';
import { decode, defaults, encode, fresh, unlocked } from '../src/store/profile';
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
test('old saves resume their original arrows until a new attempt starts', () => {
  const campaign = { ...run(), layoutVersion: undefined, history: ['a1'], moves: 1 };
  const daily = { ...run(), layoutVersion: undefined, date: '2026-12-29' };
  const p = decode(JSON.stringify({ ...defaults(), campaign, daily }));
  expect(p.campaign?.level.arrows).toHaveLength(5);
  expect(p.campaign?.level.arrows[1].active).toBe(false);
  expect(p.daily?.level.arrows).toHaveLength(18);
  expect(decode(encode(p))).toEqual(p);
  useGame.setState({ profile: p });
  state().start(1);
  expect(run().history).toEqual(['a1']);
  state().restart();
  expect(run().level.arrows).toHaveLength(20);
  expect(run().history).toEqual([]);
});
test('version 2 boards retain their original layout and legal history', () => {
  const old = fresh(1, null, 2);
  const id = getHint(old.level)!;
  const campaign = { ...old, moves: 1, history: [id] };
  const saved = decode(encode({ ...defaults(), campaign }));
  expect(saved.campaign?.level.arrows).toHaveLength(10);
  expect(saved.campaign?.level.arrows.find((a) => a.id === id)?.active).toBe(false);
});
test('clearing 100 unlocks 101, saves progress, and keeps awarding new levels', () => {
  const stars = Object.fromEntries(Array.from({ length: 99 }, (_, i) => [i + 1, 3]));
  useGame.setState({ profile: { ...defaults(), stars } });
  state().start(100);
  win();
  expect(unlocked(state().profile)).toBe(101);
  state().start(101);
  expect(run().number).toBe(101);
  move(getHint(run().level)!);
  const saved = decode(encode(state().profile));
  expect(saved).toEqual(state().profile);
  useGame.setState({ profile: saved });
  win();
  expect(unlocked(decode(encode(state().profile)))).toBe(102);
  expect(state().profile.coins).toBe(160);
  state().start(103);
  expect(run().number).toBe(101);
  state().start(102);
  expect(run().number).toBe(102);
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

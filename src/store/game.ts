import { create } from 'zustand';
import type { Profile, Session, Settings } from '../types/game';
import {
  canRemoveArrow,
  checkGameOver,
  checkWinCondition,
  getHint,
  removeArrow,
  undoMove,
} from '../engine/core';
import { credit, defaults, fresh, unlocked } from './profile';
import { load, save } from '../services/storage';
import { dateKey } from '../utils/date';
export type Motion = { id: string; blocked: boolean; token: number };
type Mode = 'daily' | 'campaign';
type State = {
  ready: boolean;
  profile: Profile;
  mode: Mode;
  motion: Motion | null;
  paused: boolean;
  hydrate: () => Promise<void>;
  start: (number: number, date?: string | null, replay?: boolean) => void;
  tap: (id: string) => void;
  finish: (token: number) => void;
  tick: () => void;
  pause: (paused: boolean) => void;
  hint: () => void;
  undo: () => void;
  restart: () => void;
  setting: (setting: Partial<Settings>) => void;
  reset: () => void;
};
export const current = (s: State) => s.profile[s.mode];
export const ended = (run: Session) => checkGameOver(run) || checkWinCondition(run);
const playable = (s: State) => !s.motion && !s.paused && current(s) && !ended(current(s)!);
let serial = 0;
export const useGame = create<State>((set, get) => {
  const update = (run: Session, extra: Partial<Profile> = {}) =>
    set((s) => ({ profile: { ...s.profile, [s.mode]: run, ...extra } }));
  return {
    ready: false,
    profile: defaults(),
    mode: 'campaign',
    motion: null,
    paused: false,
    hydrate: async () => {
      if (get().ready) return;
      const [profile] = await Promise.all([
        load(),
        new Promise((resolve) => setTimeout(resolve, 750)),
      ]);
      if (!get().ready) set({ ready: true, profile });
    },
    start: (number, date = null, replay = false) => {
      const { profile, motion } = get();
      if (
        motion ||
        !Number.isInteger(number) ||
        number < 1 ||
        number > unlocked(profile) ||
        (date !== null && date !== dateKey())
      )
        return;
      const mode = date ? 'daily' : 'campaign';
      const last = profile[mode];
      const run =
        !replay && last && last.number === number && last.date === date && !ended(last)
          ? last
          : fresh(number, date);
      set({ mode, paused: false, profile: { ...profile, [mode]: run } });
    },
    tap: (id) => {
      const s = get(),
        r = current(s);
      if (!r || !playable(s) || !r.level.arrows.some((a) => a.active && a.id === id)) return;
      const blocked = !canRemoveArrow(r.level, id);
      set({
        motion: { id, blocked, token: ++serial },
        profile: { ...s.profile, [s.mode]: blocked ? removeArrow(r, id) : r },
      });
    },
    finish: (token) => {
      const s = get(),
        r = current(s);
      if (!r || !s.motion || s.motion.token !== token) return;
      const next = s.motion.blocked ? r : { ...removeArrow(r, s.motion.id), hint: null };
      const p = { ...s.profile, [s.mode]: next };
      set({ motion: null, profile: credit(p, next) });
    },
    tick: () => {
      const s = get(),
        r = current(s);
      if (r && !s.paused && !ended(r)) update({ ...r, elapsed: r.elapsed + 1 });
    },
    pause: (paused) => {
      if (!get().motion) set({ paused });
      if (paused) void save(get().profile);
    },
    hint: () => {
      const s = get(),
        r = current(s);
      if (!r || !playable(s) || s.profile.coins < 20 || r.hint) return;
      const hint = getHint(r.level);
      if (hint) update({ ...r, hint }, { coins: s.profile.coins - 20 });
    },
    undo: () => {
      const s = get(),
        r = current(s);
      if (!r || !playable(s) || s.profile.coins < 10 || !r.history.length) return;
      update({ ...undoMove(r), hint: null }, { coins: s.profile.coins - 10 });
    },
    restart: () => {
      const r = current(get());
      if (r && !get().motion) get().start(r.number, r.date ? dateKey() : null, true);
    },
    setting: (setting) =>
      set((s) => ({ profile: { ...s.profile, settings: { ...s.profile.settings, ...setting } } })),
    reset: () =>
      set((s) => ({
        profile: { ...defaults(), settings: s.profile.settings },
        mode: 'campaign',
        motion: null,
        paused: false,
      })),
  };
});
useGame.subscribe((s, prev) => {
  if (!s.ready || s.profile === prev.profile || !prev.ready) return;
  const r = current(s),
    last = current(prev);
  // Checkpoint idle play every five seconds and immediately after every action.
  if (r && last && r.elapsed !== last.elapsed && r.elapsed % 5 !== 0) return;
  void save(s.profile);
});

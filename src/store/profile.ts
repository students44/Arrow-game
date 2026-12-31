import { restartLevel, checkWinCondition, removeArrow, canRemoveArrow } from '../engine/core';
import { currentLayout, generateLevel, dailyLevel } from '../engine/generate';
import type { Profile, Session } from '../types/game';
export const defaults = (): Profile => ({
  settings: { theme: 'system', sound: true, music: false, vibration: true },
  coins: 60,
  stars: {},
  days: [],
  campaign: null,
  daily: null,
});
export const unlocked = (p: Profile) => 1 + Object.keys(p.stars).length;
export function fresh(
  number: number,
  date: string | null = null,
  layoutVersion: Session['layoutVersion'] = currentLayout,
): Session {
  const level = date
    ? dailyLevel(date, layoutVersion)
    : generateLevel(number, undefined, layoutVersion);
  return {
    ...restartLevel(level),
    layoutVersion,
    date,
    number,
    elapsed: 0,
    earned: 0,
    hint: null,
  };
}
export function credit(p: Profile, run: Session): Profile {
  const { date, number, mistakes } = run;
  if (!checkWinCondition(run)) return p;
  if (date) {
    const earned = p.days.includes(date) ? 0 : 100;
    return {
      ...p,
      days: earned ? [...p.days, date] : p.days,
      coins: p.coins + earned,
      daily: { ...run, earned },
    };
  }
  const earned = p.stars[number] ? 0 : 50;
  return {
    ...p,
    stars: { ...p.stars, [number]: Math.max(p.stars[number] ?? 0, 3 - mistakes) },
    coins: p.coins + earned,
    campaign: { ...run, earned },
  };
}
const valid = (v: unknown, max = Number.MAX_SAFE_INTEGER): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v <= max;
const day = (v: unknown): v is string =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v));
export function encode(p: Profile) {
  return JSON.stringify(p, (key, value) => (key === 'level' ? undefined : value));
}
// Never trust stored geometry. Replay legal moves against the original seed.
function restore(s: Session | null, daily: boolean, max: number) {
  try {
    if (
      !s ||
      !valid(s.number, max) ||
      !s.number ||
      !(daily ? day(s.date) : s.date === null) ||
      !valid(s.mistakes, 3) ||
      !valid(s.elapsed) ||
      !valid(s.moves) ||
      !Array.isArray(s.history) ||
      s.moves < s.history.length + s.mistakes
    )
      return null;
    // Saves made before the difficulty update have no layout version.
    const version = s.layoutVersion ?? 1;
    if (version !== 1 && version !== 2 && version !== currentLayout) return null;
    let r = fresh(s.number, s.date, version);
    if (s.history.length > r.level.arrows.length) return null;
    for (const id of s.history) {
      if (!canRemoveArrow(r.level, id)) return null;
      r = removeArrow(r, id);
    }
    if (checkWinCondition(r) && s.mistakes === 3) return null;
    return {
      ...r,
      elapsed: s.elapsed,
      moves: s.moves,
      mistakes: s.mistakes,
      earned: checkWinCondition(r) && s.earned === (daily ? 100 : 50) ? s.earned : 0,
      hint: s.hint && canRemoveArrow(r.level, s.hint) ? s.hint : null,
    };
  } catch {
    return null;
  }
}
export function decode(raw: string | null): Profile {
  const p = defaults();
  try {
    const data = JSON.parse(raw ?? 'null') as Profile;
    if (!data || typeof data !== 'object') return p;
    p.coins = valid(data.coins) ? data.coins : p.coins;
    for (let i = 1; valid(data.stars?.[i], 3) && data.stars[i] > 0; i++)
      p.stars[i] = data.stars[i];
    if (Array.isArray(data.days)) p.days = [...new Set(data.days.filter(day))];
    const prefs = data.settings;
    if (prefs) {
      if (['light', 'dark', 'system'].includes(prefs.theme)) p.settings.theme = prefs.theme;
      for (const k of ['sound', 'music', 'vibration'] as const)
        if (typeof prefs[k] === 'boolean') p.settings[k] = prefs[k];
    }
    p.campaign = restore(data.campaign, false, unlocked(p));
    p.daily = restore(data.daily, true, unlocked(p));
    return p;
  } catch {
    return defaults();
  }
}

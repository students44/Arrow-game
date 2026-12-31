export type Cell = readonly [number, number];
export type Arrow = {
  id: string;
  path: Cell[];
  cells: Cell[];
  direction: Cell;
  color: string;
  active: boolean;
};
export type Level = { size: number; arrows: Arrow[] };
export type Run = { level: Level; history: string[]; mistakes: number; moves: number };
export type Session = Run & {
  layoutVersion: 1 | 2 | 3;
  number: number;
  date: string | null;
  elapsed: number;
  earned: number;
  hint: string | null;
};
export type Settings = {
  theme: 'light' | 'dark' | 'system';
  sound: boolean;
  music: boolean;
  vibration: boolean;
};
export type Profile = {
  settings: Settings;
  coins: number;
  stars: Record<number, number>;
  days: string[];
  campaign: Session | null;
  daily: Session | null;
};

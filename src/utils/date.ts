export function dateKey(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}
export function streak(days: string[], now = new Date()) {
  const d = new Date(now);
  const done = new Set(days);
  if (!done.has(dateKey(d))) d.setDate(d.getDate() - 1);
  let count = 0;
  while (done.has(dateKey(d))) {
    count++;
    d.setDate(d.getDate() - 1);
  }
  return count;
}
export function clock(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

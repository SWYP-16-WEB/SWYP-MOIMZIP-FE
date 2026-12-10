export const hasEventDate = (date: string | null): date is string => {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
};

const getNormalizedTime = (time: string) => {
  if (time.length > 16) return null;
  const input = time.trim();
  const parts =
    input.match(/^([01]\d|2[0-3]):([0-5]\d)$/) ??
    input.match(/^([01]?\d|2[0-3])시(?:\s*([0-5]?\d)분)?$/);
  return parts ? `${parts[1].padStart(2, '0')}:${(parts[2] ?? '0').padStart(2, '0')}` : null;
};

export const hasTime = (time: string) => getNormalizedTime(time) !== null;

export const getEventAt = (date: string | null, time: string) =>
  hasEventDate(date) && hasTime(time) ? `${date}T${getNormalizedTime(time)}:00+09:00` : null;

const HOUR = 3_600_000;

export const DAY = 24 * HOUR;
export const KST_OFFSET = 9 * HOUR;

// 주어진 시각이 속한 날의 0시(KST)를 timestamp로 돌려줍니다.
export const getKstDayStart = (time: number) =>
  Math.floor((time + KST_OFFSET) / DAY) * DAY - KST_OFFSET;

const padTwoDigits = (value: number) => String(value).padStart(2, '0');

// 시 선택지: 0시 ~ 11시 (value: '0' ~ '11')
export const HOUR_OPTIONS = Array.from({ length: 12 }, (_, hour) => ({
  value: String(hour),
  label: `${hour}시`,
}));

// 분 선택지: 00분 ~ 50분, 10분 단위 (value: '00' ~ '50')
export const MINUTE_OPTIONS = Array.from({ length: 6 }, (_, index) => ({
  value: padTwoDigits(index * 10),
  label: `${padTwoDigits(index * 10)}분`,
}));

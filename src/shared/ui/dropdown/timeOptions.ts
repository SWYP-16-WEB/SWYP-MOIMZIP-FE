const padTwoDigits = (value: number) => String(value).padStart(2, '0');

// 시 선택지: 오전·오후와 함께 고르는 1시 ~ 12시 (value: '1' ~ '12')
export const HOUR_OPTIONS = Array.from({ length: 12 }, (_, index) => ({
  value: String(index + 1),
  label: `${index + 1}시`,
}));

// 분 선택지: 00분 ~ 50분, 10분 단위 (value: '00' ~ '50')
export const MINUTE_OPTIONS = Array.from({ length: 6 }, (_, index) => ({
  value: padTwoDigits(index * 10),
  label: `${padTwoDigits(index * 10)}분`,
}));

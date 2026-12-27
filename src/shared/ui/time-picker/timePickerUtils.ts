import { HOUR_OPTIONS, MINUTE_OPTIONS } from '../dropdown/timeOptions';

export interface TimePickerValue {
  meridiem: 'AM' | 'PM' | null;
  // 12시간제 시 ('1' ~ '12')
  hour: string | null;
  minute: string;
}

// 24시간제 HH:mm을 오전·오후, 시, 분 선택값으로 나눕니다. 값이 없으면 분만 00분으로 시작합니다.
export const getTimePickerValue = (time: string | null): TimePickerValue => {
  const parts = time?.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!parts) return { meridiem: null, hour: null, minute: '00' };
  const hour = Number(parts[1]);
  return {
    meridiem: hour >= 12 ? 'PM' : 'AM',
    hour: String(hour % 12 || 12),
    minute: parts[2],
  };
};

// 선택값을 24시간제 HH:mm으로 합칩니다. 덜 골랐거나 선택지에 없는 값이면 null입니다.
export const getTimeString = ({ meridiem, hour, minute }: TimePickerValue) => {
  const hasOptions =
    HOUR_OPTIONS.some(({ value }) => value === hour) &&
    MINUTE_OPTIONS.some(({ value }) => value === minute);
  if (!meridiem || !hasOptions) return null;
  const hours = (Number(hour) % 12) + (meridiem === 'PM' ? 12 : 0);
  return `${String(hours).padStart(2, '0')}:${minute}`;
};

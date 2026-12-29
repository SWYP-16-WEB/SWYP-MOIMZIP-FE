import { getEventAt, getNormalizedTime, hasEventDate, hasTime } from '@/entities/event';

export { getEventAt, getNormalizedTime as getTimeValue } from '@/entities/event';

export const PLACE_MAX_LENGTH = 30;

export interface EventFormValues {
  title: string;
  date: string | null;
  time: string;
  place: string;
  fee: string;
  settlementInfo: string;
  rsvpDeadline: string | null;
}

export const getToday = (now = new Date()) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(now);

export const getDateLabel = (date: string | null) => {
  if (!hasEventDate(date)) return '';
  const [year, month, day] = date.split('-').map(Number);
  return `${year}년 ${month}월 ${day}일`;
};

export const getTimeLabel = (time: string) => {
  const [hour, minute] = getNormalizedTime(time)?.split(':') ?? [];
  return hour ? `${Number(hour)}시 ${minute}분` : '';
};

export const getEventFormErrors = (
  values: EventFormValues,
  now: Date,
  original?: EventFormValues,
) => {
  const today = getToday(now);
  const eventAt = getEventAt(values.date, values.time);
  // API-05는 바꾸지 않은 지난 행사 시각·마감일을 허용합니다.
  const unchangedEventAt =
    original !== undefined &&
    eventAt !== null &&
    eventAt === getEventAt(original.date, original.time);
  const unchangedDeadline = original !== undefined && values.rsvpDeadline === original.rsvpDeadline;
  return {
    title: !values.title.trim() || values.title.length > 16 ? '제목을 1~16자로 입력해주세요.' : '',
    date:
      !hasEventDate(values.date) || (!unchangedEventAt && values.date < today)
        ? '오늘부터 날짜를 선택해주세요.'
        : '',
    time: !hasTime(values.time)
      ? '시간을 18시, 18:30 또는 18시 30분 형식으로 입력해주세요.'
      : !unchangedEventAt && eventAt && new Date(eventAt).getTime() <= now.getTime()
        ? '현재 시각 이후의 시간을 입력해주세요.'
        : '',
    place:
      !values.place.trim() || values.place.length > PLACE_MAX_LENGTH
        ? '장소를 1~30자로 입력해주세요.'
        : '',
    fee:
      values.fee &&
      (!/^\d+$/.test(values.fee) || Number(values.fee) < 1 || Number(values.fee) > 9999999)
        ? '참가비는 1~9,999,999원 사이로 입력해주세요.'
        : '',
    settlementInfo:
      values.settlementInfo.length > 40 ? '정산 정보는 40자 이내로 입력해주세요.' : '',
    rsvpDeadline:
      values.rsvpDeadline &&
      (!hasEventDate(values.rsvpDeadline) ||
        !values.date ||
        (!unchangedDeadline && values.rsvpDeadline < today) ||
        values.rsvpDeadline > values.date)
        ? '응답마감일은 오늘부터 모임 날짜까지 선택할 수 있어요.'
        : '',
  };
};

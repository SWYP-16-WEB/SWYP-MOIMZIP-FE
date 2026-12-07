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

export const getNextDate = (date: string) => {
  if (!date) return '';
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
};

const hasDate = (date: string | null): date is string => {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
};

export const getDateLabel = (date: string | null) => {
  if (!hasDate(date)) return '';
  const [year, month, day] = date.split('-').map(Number);
  return `${year}년 ${month}월 ${day}일`;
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
  hasDate(date) && hasTime(time) ? `${date}T${getNormalizedTime(time)}:00+09:00` : null;

export const getEventFormErrors = (values: EventFormValues, today: string) => ({
  title: !values.title.trim() || values.title.length > 16 ? '제목을 1~16자로 입력해주세요.' : '',
  date: !hasDate(values.date) || values.date <= today ? '오늘 이후의 날짜를 선택해주세요.' : '',
  time: !hasTime(values.time) ? '시간을 18시, 18:30 또는 18시 30분 형식으로 입력해주세요.' : '',
  place: !values.place.trim() || values.place.length > 16 ? '장소를 1~16자로 입력해주세요.' : '',
  fee:
    values.fee &&
    (!/^\d+$/.test(values.fee) || Number(values.fee) < 1 || Number(values.fee) > 9999999)
      ? '참가비는 1~9,999,999원 사이로 입력해주세요.'
      : '',
  settlementInfo: values.settlementInfo.length > 40 ? '정산 정보는 40자 이내로 입력해주세요.' : '',
  rsvpDeadline:
    values.rsvpDeadline &&
    (!hasDate(values.rsvpDeadline) ||
      !values.date ||
      values.rsvpDeadline < today ||
      values.rsvpDeadline > values.date)
      ? '응답마감일은 오늘부터 모임 날짜까지 선택할 수 있어요.'
      : '',
});

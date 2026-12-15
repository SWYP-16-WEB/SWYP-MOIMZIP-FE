import type { EventDetail, UpdateEventRequest } from '@/entities/event';

import { type EventFormValues, getEventAt } from './eventForm';

export const getEditFormValues = (event: EventDetail): EventFormValues => ({
  title: event.title,
  date: event.eventAt.slice(0, 10),
  time: event.eventAt.slice(11, 16),
  place: event.place,
  fee: event.fee === null ? '' : String(event.fee),
  settlementInfo: event.settlementInfo ?? '',
  rsvpDeadline: event.rsvpDeadline,
});

export const getUpdateEventRequest = (
  values: EventFormValues,
  original: EventDetail,
  photoRemoved: boolean,
): UpdateEventRequest | null => {
  const eventAt = getEventAt(values.date, values.time);
  if (!eventAt) return null;
  return {
    title: values.title.trim(),
    // 분 단위 입력을 바꾸지 않았다면 응답의 초·오프셋도 그대로 유지합니다.
    eventAt:
      eventAt === getEventAt(original.eventAt.slice(0, 10), original.eventAt.slice(11, 16))
        ? original.eventAt
        : eventAt,
    place: values.place.trim(),
    fee: values.fee === '' ? null : Number(values.fee),
    settlementInfo: values.settlementInfo.trim() || null,
    rsvpDeadline: values.rsvpDeadline,
    photoKey: photoRemoved ? null : original.photoKey,
  };
};

export { getEventFailure as getEditEventFailure } from '@/entities/event';

// 서버 필드명을 폼 필드로 변환하며 응답의 알 수 없는 필드는 무시합니다.
const EDIT_ERROR_FIELDS: Record<string, (keyof EventFormValues)[] | undefined> = {
  title: ['title'],
  eventAt: ['date', 'time'],
  place: ['place'],
  rsvpDeadline: ['rsvpDeadline'],
  settlementInfo: ['settlementInfo'],
  fee: ['fee'],
};

export const getEditInvalidFields = (errors: { field: string }[]) =>
  errors.flatMap(({ field }) =>
    Object.hasOwn(EDIT_ERROR_FIELDS, field) ? (EDIT_ERROR_FIELDS[field] ?? []) : [],
  );

import type { EventDetail, UpdateEventRequest } from '@/entities/event';
import { isApiError } from '@/shared/api/apiError';

import { type EventFormValues, getEventAt } from './eventForm';
import { PHOTO_ERROR_MESSAGE } from './photoValidation';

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

export const EVENT_NOT_FOUND_FAILURE = {
  destination: 'home',
  message: '존재하지 않거나 보관 기간이 만료된 이벤트예요.',
} as const;

// 조회·저장 모두 같은 확정 문구와 복귀 정책을 사용합니다.
export const getEditEventFailure = (error: unknown) => {
  const code = isApiError(error) ? error.code : null;
  if (code === 'EVENT_ENDED')
    return { destination: 'event', message: '종료된 이벤트는 수정할 수 없어요.' } as const;
  if (code === 'EVENT_NOT_FOUND') return EVENT_NOT_FOUND_FAILURE;
  if (code === 'FORBIDDEN') return { destination: 'home', message: null } as const;
  return null;
};

// API-05 VALIDATION_FAILED의 서버 필드를 폼 입력칸으로 바꿉니다. 알 수 없는 필드는 무시합니다.
const EDIT_ERROR_FIELDS: Partial<Record<string, (keyof EventFormValues)[]>> = {
  title: ['title'],
  eventAt: ['date', 'time'],
  place: ['place'],
  rsvpDeadline: ['rsvpDeadline'],
  settlementInfo: ['settlementInfo'],
  fee: ['fee'],
};
const getFormFields = (field: string) =>
  Object.hasOwn(EDIT_ERROR_FIELDS, field) ? (EDIT_ERROR_FIELDS[field] ?? []) : [];
const PHOTO_FILE_ERROR_CODES = ['FILE_TOO_LARGE', 'UNSUPPORTED_FILE_TYPE'];

interface EditFieldFailure {
  fields: (keyof EventFormValues)[];
  message: string;
  // 새로 올린 사진이 거부되면 다시 보내도 실패하므로 원래 사진으로 되돌립니다.
  resetPhoto: boolean;
}

// 머무르며 입력을 고칠 수 있는 저장 실패입니다. 문구는 생성(API-01)과 같이 서버 필드 메시지를 씁니다.
export const getEditFieldFailure = (error: unknown): EditFieldFailure | null => {
  if (!isApiError(error)) return null;
  if (error.code !== null && PHOTO_FILE_ERROR_CODES.includes(error.code))
    return { fields: [], message: PHOTO_ERROR_MESSAGE, resetPhoto: true };
  if (error.code !== 'VALIDATION_FAILED') return null;
  const known = error.errors.filter(
    ({ field }) => field === 'photoKey' || getFormFields(field).length > 0,
  );
  const [first] = known;
  if (!first) return null;
  return {
    fields: known.flatMap(({ field }) => getFormFields(field)),
    message: first.message,
    resetPhoto: known.some(({ field }) => field === 'photoKey'),
  };
};

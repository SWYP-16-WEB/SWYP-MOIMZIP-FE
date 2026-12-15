import type { CreateEventDraft } from '@/features/create-event';

import type { EventFormValues } from './eventForm';

export const getCreateFormValues = (draft: CreateEventDraft): EventFormValues => ({
  title: draft.title,
  date: draft.eventDate !== undefined ? draft.eventDate : (draft.eventAt?.slice(0, 10) ?? null),
  time: draft.eventTime ?? draft.eventAt?.slice(11, 16) ?? '',
  place: draft.place,
  fee: draft.fee === null ? '' : String(draft.fee),
  settlementInfo: draft.settlementInfo ?? '',
  rsvpDeadline: draft.rsvpDeadline,
});

// 이름이 다른 날짜·시간과 숫자로 바꿔야 하는 참가비만 변환하고 나머지 필드는 그대로 반영합니다.
export const getDraftPatch = ({
  date,
  time,
  fee,
  ...rest
}: Partial<EventFormValues>): Partial<CreateEventDraft> => ({
  ...rest,
  ...(date !== undefined ? { eventDate: date } : {}),
  ...(time !== undefined ? { eventTime: time } : {}),
  ...(fee !== undefined ? { fee: fee === '' ? null : Number(fee) } : {}),
});

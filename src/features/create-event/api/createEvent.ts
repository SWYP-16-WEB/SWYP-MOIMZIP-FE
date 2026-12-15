import { axiosInstance } from '@/shared/api/axiosInstance';

import type { CreateEventDraft } from '../model/createEventDraft';
import type { CreateEventResult } from '../model/createEventResult';

export type CreateEventRequest = Pick<
  CreateEventDraft,
  'customEventType' | 'title' | 'place' | 'rsvpDeadline' | 'settlementInfo' | 'fee' | 'photoKey'
> & {
  eventType: NonNullable<CreateEventDraft['eventType']>;
  eventAt: string;
  checklistItems?: Omit<CreateEventDraft['checklistItems'][number], 'id'>[];
  reminder?: { reminderAt: string; title: string; message: string };
};

// API-01 이벤트 생성 (POST /api/v1/events). CSRF 처리는 공용 인스턴스가 담당합니다.
// 생성은 자동 재시도하지 않습니다. 세션 만료를 비회원 생성으로 바꾸지 않습니다.
export const createEvent = (request: CreateEventRequest): Promise<CreateEventResult> =>
  axiosInstance.post<CreateEventResult>('/v1/events', request).then(({ data }) => data);

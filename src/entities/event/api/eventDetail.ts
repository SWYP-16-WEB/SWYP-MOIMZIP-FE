import { ApiError } from '@/shared/api/apiError';

import {
  type EventDetail,
  getKstDate,
  hasEventEnded,
  type UpdateEventRequest,
} from '../model/eventDetail';
import { getMockEventPhotoUrl } from './eventPhoto';

export const eventDetailQueryKey = (eventId: string) => ['events', eventId, 'detail'] as const;
const DAY = 24 * 60 * 60 * 1000;
const getVariant = () =>
  process.env.NODE_ENV === 'development' && typeof window !== 'undefined'
    ? (new URLSearchParams(window.location.search).get('edit') ?? '')
    : '';
const events = new Map<string, EventDetail>();
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 350));
const fail = (code: string | null): never => {
  throw new ApiError({ code, status: null, message: code ?? 'Mock request failed', errors: [] });
};
const storeKey = (eventId: string, variant: string) => `${eventId}:${variant}`;

// API-09/05 연동 전 전용 목업. 새로고침하면 초기화되며 생성 draft와는 공유하지 않습니다.
export const getEventDetail = async (eventId: string): Promise<EventDetail> => {
  const variant = getVariant();
  await wait();
  if (
    !/^[1-9]\d*$/.test(eventId) ||
    !Number.isSafeInteger(Number(eventId)) ||
    variant === 'not-found'
  )
    return fail('EVENT_NOT_FOUND');
  if (variant === 'forbidden') return fail('FORBIDDEN');
  if (variant === 'load-error') return fail(null);
  const key = storeKey(eventId, variant);
  const saved = events.get(key);
  if (saved) return { ...saved };
  const date =
    variant === 'today'
      ? getKstDate()
      : getKstDate(new Date(Date.now() + (variant === 'ended' ? -1 : 7) * DAY));
  const detail: EventDetail = {
    eventId: Number(eventId),
    shareCode: `mock-share-${eventId}`,
    eventType: 'BIRTHDAY',
    customEventType: null,
    title: '지우 생일 파티',
    eventAt: `${date}T${variant === 'today' ? '00:01' : '18:30'}:00+09:00`,
    place: '성수동 루프탑',
    rsvpDeadline: variant === 'today' ? getKstDate(new Date(Date.now() - DAY)) : date,
    fee: 15000,
    settlementInfo: '회비는 당일 현금으로',
    photoKey: variant === 'photo' ? 'mock-existing-photo' : null,
    photoUrl: variant === 'photo' ? '/images/og-image.png' : null,
    status: variant === 'ended' ? 'DONE' : 'IN_PROGRESS',
    edited: false,
    attendingCount: null,
  };
  events.set(key, detail);
  return { ...detail };
};

export const updateEvent = async (
  eventId: string,
  request: UpdateEventRequest,
): Promise<EventDetail> => {
  const variant = getVariant();
  await wait();
  if (variant === 'save-error') return fail(null);
  const key = storeKey(eventId, variant);
  const current = events.get(key);
  if (!current) return fail('EVENT_NOT_FOUND');
  if (hasEventEnded(current.eventAt)) return fail('EVENT_ENDED');
  const changed = Date.parse(current.eventAt) !== Date.parse(request.eventAt);
  if (changed && Date.parse(request.eventAt) <= Date.now()) return fail('VALIDATION_FAILED');
  const photoUrl =
    request.photoKey === current.photoKey
      ? current.photoUrl
      : getMockEventPhotoUrl(request.photoKey);
  const updated: EventDetail = {
    ...current,
    ...request,
    photoUrl,
    edited: true,
    attendingCount: null,
    rsvpDeadline:
      changed && request.rsvpDeadline && request.rsvpDeadline > request.eventAt.slice(0, 10)
        ? null
        : request.rsvpDeadline,
  };
  events.set(key, updated);
  return { ...updated };
};

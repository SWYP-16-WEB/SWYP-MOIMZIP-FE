import type { QueryKey } from '@tanstack/react-query';

import {
  type EventReminder,
  getEventReminder,
  getHostReminder,
  reminderQueryKey,
  saveEventReminder,
  saveHostReminder,
} from '@/entities/event';
import {
  type EventRsvps,
  eventRsvpsQueryKey,
  getEventRsvps,
  getHostRsvps,
  hostRsvpsQueryKey,
  type RsvpsViewer,
} from '@/entities/response';
import { ROUTES } from '@/shared/config/routes';

export type ReminderTarget =
  { kind: 'member'; eventId: string } | { kind: 'host'; hostCode: string };

// 2-3 기존 리마인드 화면에서 회원·라이트 호스트가 다른 것은 부르는 API와 돌아갈 4-2 주소뿐입니다.
interface ReminderTargetApi {
  viewer: RsvpsViewer;
  reminderQueryKey: QueryKey;
  getReminder: (signal?: AbortSignal) => Promise<EventReminder | null>;
  saveReminder: (reminder: EventReminder) => Promise<EventReminder>;
  // 행사 시각은 API-08·10에서 읽습니다. 회원은 4-2 캐시를 재사용하고 라이트는 화면별로 분리합니다.
  rsvpsQueryKey: QueryKey;
  getRsvps: () => Promise<EventRsvps>;
  backHref: string;
}

// hostScope: 관리 코드는 캐시 키에 넣지 않으므로, 라이트 호스트 리마인드는 진입마다 새 scope로 조회합니다.
export const getReminderTargetApi = (
  target: ReminderTarget,
  hostScope: string,
): ReminderTargetApi =>
  target.kind === 'member'
    ? {
        viewer: 'member',
        reminderQueryKey: reminderQueryKey(target.eventId),
        getReminder: (signal) => getEventReminder(target.eventId, signal),
        saveReminder: (reminder) => saveEventReminder(target.eventId, reminder),
        rsvpsQueryKey: eventRsvpsQueryKey(target.eventId),
        getRsvps: () => getEventRsvps(target.eventId),
        backHref: ROUTES.eventRsvps(target.eventId),
      }
    : {
        viewer: 'host',
        reminderQueryKey: ['host', 'reminder', hostScope],
        getReminder: (signal) => getHostReminder(target.hostCode, signal),
        saveReminder: (reminder) => saveHostReminder(target.hostCode, reminder),
        rsvpsQueryKey: hostRsvpsQueryKey,
        getRsvps: () => getHostRsvps(target.hostCode),
        backHref: ROUTES.hostRsvps,
      };

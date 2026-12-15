import { type QueryKey, queryOptions, type UseQueryOptions } from '@tanstack/react-query';

import {
  type EventReminder,
  eventReminderQueryOptions,
  hostReminderQueryOptions,
  saveEventReminder,
  saveHostReminder,
} from '@/entities/event';
import {
  type EventRsvps,
  eventRsvpsQueryKey,
  eventRsvpsQueryOptions,
  getHostRsvps,
  hostRsvpsQueryKey,
  type RsvpsViewer,
} from '@/entities/response';
import { ROUTES } from '@/shared/config/routes';

export type ReminderTarget =
  { kind: 'member'; eventId: string } | { kind: 'host'; hostCode: string };

type TargetQueryOptions<T> = UseQueryOptions<T, Error, T, QueryKey>;
// 회원·라이트 호스트의 queryOptions는 key 모양만 달라 한 useQuery에 넘길 수 없어, 같은 데이터 타입으로 묶습니다.
const toTargetQuery = <T, K extends QueryKey>(options: UseQueryOptions<T, Error, T, K>) =>
  options as unknown as TargetQueryOptions<T>;

// 2-3 기존 리마인드 화면에서 회원·라이트 호스트가 다른 것은 조회·저장 API와 돌아갈 4-2 주소뿐입니다.
export interface ReminderTargetApi {
  viewer: RsvpsViewer;
  reminderQuery: TargetQueryOptions<EventReminder | null>;
  // 행사 시각은 참석현황(API-08·10)에서 읽습니다.
  rsvpsQuery: TargetQueryOptions<EventRsvps>;
  // 저장 후 무효화할 참석현황 key. 4-2 캐시를 포함합니다.
  rsvpsQueryKey: QueryKey;
  saveReminder: (reminder: EventReminder) => Promise<EventReminder>;
  backHref: string;
}

export const getReminderTargetApi = (
  target: ReminderTarget,
  hostScope: string,
): ReminderTargetApi =>
  target.kind === 'member'
    ? {
        viewer: 'member',
        reminderQuery: toTargetQuery(eventReminderQueryOptions(target.eventId)),
        // 회원은 4-2와 같은 참석현황 캐시를 씁니다.
        rsvpsQuery: toTargetQuery(eventRsvpsQueryOptions(target.eventId)),
        rsvpsQueryKey: eventRsvpsQueryKey(target.eventId),
        saveReminder: (reminder: EventReminder) => saveEventReminder(target.eventId, reminder),
        backHref: ROUTES.eventRsvps(target.eventId),
      }
    : {
        viewer: 'host',
        // 관리 코드는 캐시 키에 넣지 않으므로 진입마다 새 scope로 조회해 다른 코드의 캐시를 쓰지 않습니다.
        reminderQuery: toTargetQuery(hostReminderQueryOptions(target.hostCode, hostScope)),
        rsvpsQuery: toTargetQuery(
          queryOptions({
            queryKey: [...hostRsvpsQueryKey, hostScope],
            queryFn: () => getHostRsvps(target.hostCode),
          }),
        ),
        rsvpsQueryKey: hostRsvpsQueryKey,
        saveReminder: (reminder: EventReminder) => saveHostReminder(target.hostCode, reminder),
        backHref: ROUTES.hostRsvps,
      };

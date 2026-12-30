import { type QueryKey, queryOptions, type UseQueryOptions } from '@tanstack/react-query';

import {
  eventDetailQueryKey,
  eventDetailQueryOptions,
  type EventReminder,
  eventReminderQueryOptions,
  hostReminderQueryOptions,
  saveEventReminder,
  saveHostReminder,
  saveSettlementReminder,
  settlementReminderQueryOptions,
} from '@/entities/event';
import {
  eventRsvpsQueryKey,
  eventRsvpsQueryOptions,
  getHostRsvps,
  hostRsvpsQueryKey,
  type RsvpsViewer,
} from '@/entities/response';
import type { GaEventParams } from '@/shared/analytics';
import { ROUTES } from '@/shared/config/routes';

import type { ReminderKind } from './reminderKind';

export type ReminderTarget =
  | { kind: 'member'; eventId: string }
  | { kind: 'host'; hostCode: string }
  | { kind: 'settlement'; eventId: string };

type TargetQueryOptions<T> = UseQueryOptions<T, Error, T, QueryKey>;
// 회원·라이트 호스트의 queryOptions는 key 모양만 달라 한 useQuery에 넘길 수 없어, 화면이 읽는 데이터 타입으로 묶습니다.
const toTargetQuery = <T extends Target, Target, K extends QueryKey>(
  options: UseQueryOptions<T, Error, T, K>,
) => options as unknown as TargetQueryOptions<Target>;

// 2-3 기존 리마인드 화면에서 대상별로 다른 것은 리마인드 종류, 조회·저장 API와 돌아갈 주소(4-2·1-3)입니다.
export interface ReminderTargetApi {
  kind: ReminderKind;
  entryPoint: GaEventParams['save_reminder']['entry_point'];
  viewer: RsvpsViewer;
  reminderQuery: TargetQueryOptions<EventReminder | null>;
  // 행사 시각은 돌아갈 화면의 데이터(참석현황 API-08·10, 상세 API-09)에서 읽습니다.
  eventQuery: TargetQueryOptions<{ eventAt: string }>;
  // 저장 후 무효화할 key. 돌아갈 화면(4-2·1-3)의 캐시를 포함합니다.
  eventQueryKey: QueryKey;
  saveReminder: (reminder: EventReminder) => Promise<EventReminder>;
  backHref: string;
}

export const getReminderTargetApi = (
  target: ReminderTarget,
  hostScope: string,
): ReminderTargetApi => {
  if (target.kind === 'settlement')
    return {
      kind: 'settlement',
      entryPoint: '1-3',
      viewer: 'member',
      reminderQuery: toTargetQuery(settlementReminderQueryOptions(target.eventId)),
      // 1-3과 같은 상세 캐시를 씁니다.
      eventQuery: toTargetQuery(eventDetailQueryOptions(target.eventId)),
      eventQueryKey: eventDetailQueryKey(target.eventId),
      saveReminder: (reminder: EventReminder) => saveSettlementReminder(target.eventId, reminder),
      backHref: ROUTES.event(target.eventId),
    };
  if (target.kind === 'member')
    return {
      kind: 'guest',
      entryPoint: '4-2',
      viewer: 'member',
      reminderQuery: toTargetQuery(eventReminderQueryOptions(target.eventId)),
      // 회원은 4-2와 같은 참석현황 캐시를 씁니다.
      eventQuery: toTargetQuery(eventRsvpsQueryOptions(target.eventId)),
      eventQueryKey: eventRsvpsQueryKey(target.eventId),
      saveReminder: (reminder: EventReminder) => saveEventReminder(target.eventId, reminder),
      backHref: ROUTES.eventRsvps(target.eventId),
    };
  return {
    kind: 'guest',
    entryPoint: '4-2',
    viewer: 'host',
    // 관리 코드는 캐시 키에 넣지 않으므로 진입마다 새 scope로 조회해 다른 코드의 캐시를 쓰지 않습니다.
    reminderQuery: toTargetQuery(hostReminderQueryOptions(target.hostCode, hostScope)),
    eventQuery: toTargetQuery(
      queryOptions({
        queryKey: [...hostRsvpsQueryKey, hostScope],
        queryFn: () => getHostRsvps(target.hostCode),
      }),
    ),
    eventQueryKey: hostRsvpsQueryKey,
    saveReminder: (reminder: EventReminder) => saveHostReminder(target.hostCode, reminder),
    backHref: ROUTES.hostRsvps,
  };
};

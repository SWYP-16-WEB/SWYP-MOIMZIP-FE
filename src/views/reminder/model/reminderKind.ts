import type { GaEventParams } from '@/shared/analytics';

// guest: 행사 전 게스트 리마인드(API-14), settlement: 행사 후 정산 리마인드
export type ReminderKind = 'guest' | 'settlement';

interface ReminderDayOption {
  // 행사일과의 날짜 차이입니다. 음수는 행사 전, 양수는 행사 후입니다.
  offset: number;
  label: string;
  // GA4 save_reminder의 days_before 값입니다. 행사 전·후는 entry_point로 구분합니다.
  gaDays: GaEventParams['save_reminder']['days_before'];
}

interface ReminderKindMeta {
  pageTitle: string;
  dayOptions: readonly ReminderDayOption[];
  // 보낼 수 없는 시각을 골랐을 때의 토스트
  timeMessage: string;
  // 409 REMINDER_CLOSED 토스트
  closedMessage: string;
}

const HOUR = 3_600_000;
// 행사 시작 +48시간부터 서버가 정산 리마인드 조회·저장·발송을 막습니다.
const SETTLEMENT_OPEN_DURATION = 48 * HOUR;

export const REMINDER_KIND_META: Record<ReminderKind, ReminderKindMeta> = {
  guest: {
    pageTitle: '게스트 리마인드 알림을\n설정할게요',
    dayOptions: [
      { offset: -7, label: '7일 전', gaDays: 7 },
      { offset: -3, label: '3일 전', gaDays: 3 },
      { offset: -1, label: '1일 전', gaDays: 1 },
      { offset: 0, label: '당일', gaDays: 0 },
    ],
    timeMessage: '현재 시각 이후, 행사 시작 전으로만 설정할 수 있어요.',
    closedMessage: '행사가 시작되어 리마인드를 설정할 수 없어요.',
  },
  settlement: {
    pageTitle: '정산정보 리마인드 알림을\n설정할게요',
    dayOptions: [
      { offset: 0, label: '당일', gaDays: 0 },
      { offset: 1, label: '1일 후', gaDays: 1 },
    ],
    timeMessage: '정산 리마인드 설정 가능 시간이 지났어요.',
    closedMessage: '정산 리마인드 설정 가능 시간이 지났어요.',
  },
};

// 조회·저장이 막히는 시각입니다. 게스트는 행사 시작, 정산은 행사 시작 +48시간입니다.
export const getReminderCloseTime = (kind: ReminderKind, eventAt: string) =>
  Date.parse(eventAt) + (kind === 'settlement' ? SETTLEMENT_OPEN_DURATION : 0);

// 게스트는 지금부터 행사 시작 전까지, 정산은 행사 시작 후(지금 이후)부터 마감 전까지 보낼 수 있습니다.
export const hasSendableTime = (
  kind: ReminderKind,
  timestamp: number,
  eventAt: string,
  now: number,
) =>
  timestamp > now &&
  timestamp < getReminderCloseTime(kind, eventAt) &&
  (kind === 'guest' || timestamp > Date.parse(eventAt));

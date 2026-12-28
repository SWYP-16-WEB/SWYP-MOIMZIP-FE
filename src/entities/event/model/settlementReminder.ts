import type { EventDetail } from './eventDetail';
import type { Invitation } from './invitation';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const KST_OFFSET = 9 * HOUR;

export type SettlementReminderAction = 'create' | 'edit';

export const SETTLEMENT_REMINDER_ACTION_LABEL: Record<SettlementReminderAction, string> = {
  create: '정산 리마인드 알림 보내기',
  edit: '정산 리마인드 알림 수정하기',
};

// 정산 리마인드는 참가비나 정산정보가 하나 이상 있어야 설정할 수 있습니다. 카드와 같이 0원은 참가비가 없는 것으로 봅니다.
export const hasSettlementDetail = ({
  fee,
  settlementInfo,
}: Pick<Invitation, 'fee' | 'settlementInfo'>) => Boolean(fee) || Boolean(settlementInfo?.trim());

// 1-3 버튼: 완료된 이벤트에서 행사 다음 날 23:59:59(KST)까지만 보여 주고, 발송이 끝나면(SENT) 숨깁니다.
export const getSettlementReminderAction = (
  event: Pick<
    EventDetail,
    'status' | 'eventAt' | 'fee' | 'settlementInfo' | 'settlementReminderStatus'
  >,
  now: number,
): SettlementReminderAction | null => {
  const eventDay = Math.floor((Date.parse(event.eventAt) + KST_OFFSET) / DAY) * DAY - KST_OFFSET;
  const closesAt = eventDay + 2 * DAY;
  if (event.status !== 'DONE' || !hasSettlementDetail(event) || now >= closesAt) return null;
  if (event.settlementReminderStatus === 'NONE') return 'create';
  return event.settlementReminderStatus === 'PENDING' ? 'edit' : null;
};

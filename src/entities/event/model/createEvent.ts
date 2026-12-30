import type { EventType } from './eventType';
import type { EventReminder } from './reminder';

export type CreateEventRequest = {
  eventType: EventType;
  customEventType: string | null;
  title: string;
  eventAt: string;
  place: string;
  rsvpDeadline: string | null;
  settlementInfo: string | null;
  fee: number | null;
  photoKey: string | null;
  checklistItems?: {
    content: string;
    memo: string | null;
    purchaseUrl: string | null;
    isDone: boolean;
  }[];
  reminder?: EventReminder;
  // 정산 리마인드. 참가비나 정산정보가 있을 때 회원·비회원 모두 보낼 수 있습니다.
  settlementReminder?: EventReminder;
};

export type CreateEventResult = { eventId: number; shareCode: string; hostCode: string | null };

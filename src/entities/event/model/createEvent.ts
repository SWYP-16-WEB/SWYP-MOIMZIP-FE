import type { EventType } from './eventType';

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
  reminder?: { reminderAt: string; title: string; message: string };
};

export type CreateEventResult = { eventId: number; shareCode: string; hostCode: string | null };

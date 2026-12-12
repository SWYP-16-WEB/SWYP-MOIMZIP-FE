import type { ReminderStatus } from './types';

export type ReminderAction = 'create' | 'edit';

export const REMINDER_ACTION_LABEL: Record<ReminderAction, string> = {
  create: '참석자에게 리마인드 알림 보내기',
  edit: '리마인드 알림 수정하기',
};

export const getReminderAction = (
  reminderStatus: ReminderStatus,
  eventAt: string,
  now: number = Date.now(),
): ReminderAction | null => {
  if (reminderStatus === 'SENT') return null;
  if (now >= new Date(eventAt).getTime()) return null;
  return reminderStatus === 'PENDING' ? 'edit' : 'create';
};

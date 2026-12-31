import type { Invitation } from '@/entities/event';
import type { CreateEventDraft } from '@/features/create-event';
import { isApiError, isSessionError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';

// 빈 draft를 임의의 예시 초대장으로 대체하지 않습니다.
export const getPreviewInvitation = (draft: CreateEventDraft): Invitation | null => {
  if (
    !draft.eventType ||
    !draft.title.trim() ||
    !draft.place.trim() ||
    !draft.eventAt ||
    !Number.isFinite(Date.parse(draft.eventAt))
  )
    return null;
  return {
    eventType: draft.eventType,
    customEventType: draft.eventType === 'CUSTOM' ? draft.title : null,
    title: draft.title,
    eventAt: draft.eventAt,
    place: draft.place,
    photoUrl: draft.photoUrl,
    fee: draft.fee,
    settlementInfo: draft.settlementInfo,
    edited: false,
  };
};

export const getPreviewBackPath = (from: string | null) =>
  from === 'checklist' ? ROUTES.createChecklist : ROUTES.createOption;

// 다른 화면에서 입력한 값의 검증 오류는 해당 화면으로 보내 고칠 위치를 알려줍니다.
const INFO_FIELDS = ['title', 'customEventType', 'eventAt', 'place', 'photoKey'];
const INFO_OPTIONAL_FIELDS = ['rsvpDeadline', 'settlementInfo', 'fee'];

export type CreateEventFailure =
  | { type: 'session' }
  | {
      type: 'field';
      destination: 'info' | 'infoOptional' | 'reminder' | 'settlementReminder';
      message: string;
      clearPhoto: boolean;
    };

// 처리할 분기가 없으면 null을 돌려주고 화면은 버튼 아래 오류 상태를 유지합니다.
export const getCreateEventFailure = (error: unknown): CreateEventFailure | null => {
  if (isSessionError(error)) return { type: 'session' };
  if (!isApiError(error) || error.code !== 'VALIDATION_FAILED') return null;
  // 잘못되었거나 재사용한 photoKey는 다시 보내도 실패하므로 사진을 비우고 3-2에서 다시 고르게 합니다.
  const photoError = error.errors.find(({ field }) => field === 'photoKey');
  if (photoError)
    return { type: 'field', destination: 'info', message: photoError.message, clearPhoto: true };
  const infoError = error.errors.find(({ field }) => INFO_FIELDS.includes(field));
  if (infoError)
    return { type: 'field', destination: 'info', message: infoError.message, clearPhoto: false };
  const infoOptionalError = error.errors.find(({ field }) => INFO_OPTIONAL_FIELDS.includes(field));
  if (infoOptionalError)
    return {
      type: 'field',
      destination: 'infoOptional',
      message: infoOptionalError.message,
      clearPhoto: false,
    };
  const reminderError = error.errors.find(({ field }) => field.startsWith('reminder'));
  if (reminderError)
    return {
      type: 'field',
      destination: 'reminder',
      message: reminderError.message,
      clearPhoto: false,
    };
  const settlementReminderError = error.errors.find(({ field }) =>
    field.startsWith('settlementReminder'),
  );
  if (settlementReminderError)
    return {
      type: 'field',
      destination: 'settlementReminder',
      message: settlementReminderError.message,
      clearPhoto: false,
    };
  return null;
};

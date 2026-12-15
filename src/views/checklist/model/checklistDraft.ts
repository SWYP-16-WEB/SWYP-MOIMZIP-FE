import type { GenerateChecklistRequest } from '@/entities/event';
import type { CreateEventChecklistItem, CreateEventDraft } from '@/features/create-event';

export const getChecklistRequest = (draft: CreateEventDraft): GenerateChecklistRequest | null =>
  draft.eventType && draft.title.trim()
    ? {
        eventType: draft.eventType,
        customEventType: draft.customEventType,
        title: draft.title,
        eventAt: draft.eventAt,
        place: draft.place,
      }
    : null;

// 추천 대기 중 수정한 초안·이미 작성된 항목을 예전 추천 결과로 덮어쓰지 않습니다.
export const getGeneratedChecklistPatch = (
  draft: CreateEventDraft,
  request: GenerateChecklistRequest,
  items: CreateEventChecklistItem[],
): Partial<CreateEventDraft> => {
  const current = getChecklistRequest(draft);
  const hasSameContext =
    current &&
    current.eventType === request.eventType &&
    current.customEventType === request.customEventType &&
    current.title === request.title &&
    current.eventAt === request.eventAt &&
    current.place === request.place;
  if (!hasSameContext) return {};
  return !draft.checklistInitialized && draft.checklistItems.length === 0
    ? { checklistItems: items, checklistInitialized: true, usedAi: true }
    : { usedAi: true };
};

import type {
  ChecklistItem,
  ChecklistResponse,
  GenerateChecklistRequest,
  GenerateChecklistResponse,
  UpdateChecklistItemRequest,
} from '../model/checklist';
import {
  ChecklistMockError,
  checklistMockStore,
  createMockChecklistItems,
  getChecklistMockScenario,
  waitForChecklistMock,
} from './checklistMock';

export const checklistQueryKey = (eventId: string) => ['events', eventId, 'checklist'] as const;

// API-02 POST /api/v1/checklist/generate. 퍼블리싱 목업이며 실제 요청은 하지 않습니다.
export const generateChecklist = async (
  request: GenerateChecklistRequest,
): Promise<GenerateChecklistResponse> => {
  await waitForChecklistMock(JSON.stringify(request), true);
  return { items: createMockChecklistItems().map(({ content }) => ({ content })) };
};

// API-03 GET /api/v1/events/{eventId}/checklist
export const getEventChecklist = async (eventId: string): Promise<ChecklistResponse> => {
  await waitForChecklistMock(eventId, false);
  const scenario = getChecklistMockScenario();
  const items =
    checklistMockStore.get(eventId) ??
    (['initial', 'empty', 'error', 'recover', 'rate-limit'].includes(scenario)
      ? []
      : createMockChecklistItems());
  return { items: items.map((item) => ({ ...item })) };
};

// API-22 POST /api/v1/events/{eventId}/checklist/generate. 200의 빈 목록도 최종 결과로 취급합니다.
export const generateEventChecklist = async (eventId: string): Promise<ChecklistResponse> => {
  await waitForChecklistMock(eventId, true);
  const items =
    checklistMockStore.get(eventId) ??
    (getChecklistMockScenario() === 'empty'
      ? []
      : createMockChecklistItems().map((item) => ({ ...item, isDone: false })));
  checklistMockStore.set(eventId, items);
  return { items: items.map((item) => ({ ...item })) };
};

// API-04 PATCH /api/v1/events/{eventId}/checklist/items/{itemId}
export const updateChecklistItem = async (
  eventId: string,
  itemId: number,
  { isDone }: UpdateChecklistItemRequest,
): Promise<ChecklistItem> => {
  await waitForChecklistMock(eventId, false);
  if (getChecklistMockScenario() === 'ended') throw new ChecklistMockError('EVENT_ENDED');
  if (getChecklistMockScenario() === 'save-error') throw new Error('Checklist mock update failed');
  const items = checklistMockStore.get(eventId) ?? createMockChecklistItems();
  const item = items.find((item) => item.itemId === itemId);
  if (!item) throw new ChecklistMockError('CHECKLIST_ITEM_NOT_FOUND');
  if (getChecklistMockScenario() === 'missing-item') {
    checklistMockStore.set(
      eventId,
      items.filter((item) => item.itemId !== itemId),
    );
    throw new ChecklistMockError('CHECKLIST_ITEM_NOT_FOUND');
  }
  const updated = { ...item, isDone };
  checklistMockStore.set(
    eventId,
    items.map((item) => (item.itemId === itemId ? updated : item)),
  );
  return updated;
};

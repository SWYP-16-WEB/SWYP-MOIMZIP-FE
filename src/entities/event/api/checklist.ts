import type {
  ChecklistItem,
  ChecklistItemRequest,
  ChecklistResponse,
  GenerateChecklistRequest,
  GenerateChecklistResponse,
  UpdateChecklistItemRequest,
} from '../model/checklist';
import { MAX_CHECKLIST_ITEMS } from '../model/checklist';
import {
  ChecklistMockError,
  checklistMockStore,
  createMockChecklistItems,
  getChecklistMockScenario,
  getMockChecklistItems,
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
  const items = getMockChecklistItems(eventId);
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
  const items = getMockChecklistItems(eventId);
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

const getWritableMockItems = async (eventId: string, itemId?: number) => {
  await waitForChecklistMock(eventId, false);
  const scenario = getChecklistMockScenario();
  if (scenario === 'ended') throw new ChecklistMockError('EVENT_ENDED');
  if (scenario === 'save-error') throw new Error('Checklist mock save failed');
  const items = getMockChecklistItems(eventId);
  if (
    itemId !== undefined &&
    (!items.some((item) => item.itemId === itemId) || scenario === 'missing-item')
  ) {
    checklistMockStore.set(
      eventId,
      items.filter((item) => item.itemId !== itemId),
    );
    throw new ChecklistMockError('CHECKLIST_ITEM_NOT_FOUND');
  }
  return items;
};

// 목업도 요청에 정의된 세 필드만 저장하고 빈 선택값은 null로 정규화합니다.
const getMockChecklistFields = (fields: ChecklistItemRequest): ChecklistItemRequest => {
  if (getChecklistMockScenario() === 'validation-error') {
    throw new ChecklistMockError('VALIDATION_FAILED', [
      { field: 'purchaseUrl', message: '올바른 URL 형식이 아닙니다' },
    ]);
  }
  return {
    content: fields.content.trim(),
    memo: fields.memo?.trim() || null,
    purchaseUrl: fields.purchaseUrl?.trim() || null,
  };
};

let nextMockItemId = 100;

// API-04 POST /api/v1/events/{eventId}/checklist/items. 실제 요청 없는 퍼블리싱 목업입니다.
export const createChecklistItem = async (
  eventId: string,
  fields: ChecklistItemRequest,
): Promise<ChecklistItem> => {
  const items = await getWritableMockItems(eventId);
  if (items.length >= MAX_CHECKLIST_ITEMS) throw new ChecklistMockError('VALIDATION_FAILED');
  const item = { ...getMockChecklistFields(fields), itemId: nextMockItemId++, isDone: false };
  checklistMockStore.set(eventId, [...items, item]);
  return item;
};

// API-04 PUT /api/v1/events/{eventId}/checklist/items/{itemId}
export const editChecklistItem = async (
  eventId: string,
  itemId: number,
  fields: ChecklistItemRequest,
): Promise<ChecklistItem> => {
  const items = await getWritableMockItems(eventId, itemId);
  const previous = items.find((item) => item.itemId === itemId);
  if (!previous) throw new ChecklistMockError('CHECKLIST_ITEM_NOT_FOUND');
  const updated = { ...previous, ...getMockChecklistFields(fields) };
  checklistMockStore.set(
    eventId,
    items.map((item) => (item.itemId === itemId ? updated : item)),
  );
  return updated;
};

// API-04 DELETE /api/v1/events/{eventId}/checklist/items/{itemId}. 성공 응답은 본문이 없습니다.
export const deleteChecklistItem = async (eventId: string, itemId: number): Promise<void> => {
  const items = await getWritableMockItems(eventId, itemId);
  checklistMockStore.set(
    eventId,
    items.filter((item) => item.itemId !== itemId),
  );
};

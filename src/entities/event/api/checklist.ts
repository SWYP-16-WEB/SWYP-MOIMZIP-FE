import { queryOptions } from '@tanstack/react-query';

import { axiosInstance } from '@/shared/api/axiosInstance';

import type {
  ChecklistItem,
  ChecklistItemRequest,
  ChecklistResponse,
  GenerateChecklistRequest,
  GenerateChecklistResponse,
  UpdateChecklistItemRequest,
} from '../model/checklist';

export const checklistQueryKey = (eventId: string) => ['events', eventId, 'checklist'] as const;
const checklistPath = (eventId: string) => `/v1/events/${encodeURIComponent(eventId)}/checklist`;
const itemPath = (eventId: string, itemId: number) => `${checklistPath(eventId)}/items/${itemId}`;
const getItemBody = ({
  content,
  memo,
  purchaseUrl,
}: ChecklistItemRequest): ChecklistItemRequest => ({
  content: content.trim(),
  memo: memo?.trim() || null,
  purchaseUrl: purchaseUrl?.trim() || null,
});

// API-02 AI 추천 (POST /api/v1/checklist/generate). 저장은 API-01에서 처리합니다.
export const generateChecklist = ({
  eventType,
  customEventType,
  title,
  eventAt,
  place,
}: GenerateChecklistRequest): Promise<GenerateChecklistResponse> =>
  axiosInstance
    .post<GenerateChecklistResponse>('/v1/checklist/generate', {
      eventType,
      customEventType: eventType === 'CUSTOM' ? customEventType : null,
      title,
      eventAt,
      place,
    })
    .then(({ data }) => data);

// API-03 체크리스트 조회 (GET /api/v1/events/{eventId}/checklist)
export const getEventChecklist = (
  eventId: string,
  signal?: AbortSignal,
): Promise<ChecklistResponse> =>
  axiosInstance.get<ChecklistResponse>(checklistPath(eventId), { signal }).then(({ data }) => data);

// 생성 후 7-1의 조회와 쓰기 후 갱신이 같은 조회 설정을 씁니다.
export const checklistQueryOptions = (eventId: string) =>
  queryOptions({
    queryKey: checklistQueryKey(eventId),
    queryFn: ({ signal }) => getEventChecklist(eventId, signal).then(({ items }) => items),
  });

// API-22 생성·저장 (POST /api/v1/events/{eventId}/checklist/generate). 빈 200도 최종 결과입니다.
export const generateEventChecklist = (eventId: string): Promise<ChecklistResponse> =>
  axiosInstance
    .post<ChecklistResponse>(`${checklistPath(eventId)}/generate`)
    .then(({ data }) => data);

// API-04 완료 상태 저장 (PATCH /api/v1/events/{eventId}/checklist/items/{itemId})
export const updateChecklistItem = (
  eventId: string,
  itemId: number,
  { isDone }: UpdateChecklistItemRequest,
): Promise<ChecklistItem> =>
  axiosInstance
    .patch<ChecklistItem>(itemPath(eventId, itemId), { isDone })
    .then(({ data }) => data);

// API-04 항목 추가 (POST /api/v1/events/{eventId}/checklist/items)
export const createChecklistItem = (
  eventId: string,
  fields: ChecklistItemRequest,
): Promise<ChecklistItem> =>
  axiosInstance
    .post<ChecklistItem>(`${checklistPath(eventId)}/items`, getItemBody(fields))
    .then(({ data }) => data);

// API-04 항목 수정 (PUT /api/v1/events/{eventId}/checklist/items/{itemId})
export const editChecklistItem = (
  eventId: string,
  itemId: number,
  fields: ChecklistItemRequest,
): Promise<ChecklistItem> =>
  axiosInstance
    .put<ChecklistItem>(itemPath(eventId, itemId), getItemBody(fields))
    .then(({ data }) => data);

// API-04 항목 삭제 (DELETE /api/v1/events/{eventId}/checklist/items/{itemId}). 204는 본문이 없습니다.
export const deleteChecklistItem = (eventId: string, itemId: number): Promise<void> =>
  axiosInstance.delete(itemPath(eventId, itemId)).then(() => undefined);

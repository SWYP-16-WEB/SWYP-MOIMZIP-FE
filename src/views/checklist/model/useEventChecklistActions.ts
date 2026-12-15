'use client';

import {
  type QueryClient,
  type QueryKey,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { useEffect, useMemo, useSyncExternalStore } from 'react';

import {
  type ChecklistItem,
  type ChecklistItemRequest,
  checklistQueryKey,
  createChecklistItem,
  deleteChecklistItem,
  editChecklistItem,
  getEventChecklist,
  updateChecklistItem,
} from '@/entities/event';
import { useToast } from '@/shared/ui';

import { createChecklistController } from './checklistController';
import { getChecklistErrorCode } from './checklistErrors';

// 같은 이벤트 화면이 재진입·중복 마운트되어도 저장 큐와 종료 상태를 공유합니다.
// 배열 queryKey는 렌더마다 새 객체이므로, queryCache.build가 재사용하는 Query 인스턴스를 키로 씁니다.
// WeakMap은 Query GC 뒤 컨트롤러를 함께 수거하며, 같은 eventId의 새 Query에 이전 상태를 물려주지 않습니다.
const controllers = new WeakMap<object, ReturnType<typeof createChecklistController>>();
const getController = (
  queryClient: QueryClient,
  eventId: string,
  saveItem: (itemId: number, isDone: boolean) => Promise<ChecklistItem>,
) => {
  const queryKey: QueryKey = checklistQueryKey(eventId);
  const query = queryClient.getQueryCache().build(queryClient, { queryKey });
  const cached = controllers.get(query);
  if (cached) return cached;
  const controller = createChecklistController({
    getItems: () => queryClient.getQueryData<ChecklistItem[]>(queryKey) ?? [],
    updateItems: (update) => {
      if (queryClient.getQueryCache().find({ queryKey, exact: true }) !== query) return;
      queryClient.setQueryData<ChecklistItem[]>(queryKey, (items) => update(items ?? []));
    },
    saveItem,
    loadItems: async () => (await getEventChecklist(eventId)).items,
  });
  controllers.set(query, controller);
  return controller;
};
const getServerReadOnly = () => false;

export const useEventChecklistActions = (eventId: string) => {
  const queryClient = useQueryClient();
  const { mutateAsync: saveToggle } = useMutation({
    mutationKey: [...checklistQueryKey(eventId), 'toggle'],
    retry: false,
    mutationFn: ({
      eventId: targetEventId,
      itemId,
      isDone,
    }: {
      eventId: string;
      itemId: number;
      isDone: boolean;
    }) => updateChecklistItem(targetEventId, itemId, { isDone }),
  });
  const { mutateAsync: saveItem } = useMutation({
    mutationKey: [...checklistQueryKey(eventId), 'write'],
    retry: false,
    mutationFn: (action: () => Promise<void>) => action(),
  });
  const controller = useMemo(
    () =>
      getController(queryClient, eventId, (itemId, isDone) =>
        saveToggle({ eventId, itemId, isDone }),
      ),
    [queryClient, eventId, saveToggle],
  );
  const { showToast } = useToast();
  const isReadOnly = useSyncExternalStore(
    controller.subscribe,
    controller.getReadOnly,
    getServerReadOnly,
  );

  // 화면을 떠나면 안내 구독만 해제합니다. 이미 시작한 저장과 캐시 갱신은 끝까지 처리합니다.
  useEffect(() => controller.subscribeErrors(showToast), [controller, showToast]);
  const handleToggle = (itemId: number, isDone: boolean) => {
    void controller.toggle(itemId, isDone);
  };

  const runItemAction = async (action: () => Promise<void>, itemId?: number) => {
    try {
      if (itemId !== undefined) await controller.waitForItem(itemId);
      if (controller.getReadOnly()) return false;
      await saveItem(action);
      return true;
    } catch (error) {
      // 입력 오류는 폼이 해당 필드에 연결합니다. 다른 오류 안내는 컨트롤러가 담당합니다.
      if (getChecklistErrorCode(error) === 'VALIDATION_FAILED') throw error;
      await controller.handleWriteError(error, itemId);
      return false;
    }
  };
  // 쓰기가 성공한 뒤에만 조회를 취소합니다. 실패했을 때 진행 중인 초기 조회는 유지합니다.
  const cancelPreviousRead = () =>
    queryClient.cancelQueries({ queryKey: checklistQueryKey(eventId), exact: true });
  const handleCreateItem = (fields: ChecklistItemRequest) =>
    runItemAction(async () => {
      const item = await createChecklistItem(eventId, fields);
      await cancelPreviousRead();
      controller.upsertItem(item);
    });
  const handleUpdateItem = (key: string, fields: ChecklistItemRequest) =>
    runItemAction(async () => {
      const item = await editChecklistItem(eventId, Number(key), fields);
      await cancelPreviousRead();
      controller.upsertItem(item);
    }, Number(key));
  const handleDeleteItem = (key: string) =>
    runItemAction(async () => {
      await deleteChecklistItem(eventId, Number(key));
      await cancelPreviousRead();
      controller.removeItem(Number(key));
    }, Number(key));

  return {
    handleToggle,
    isReadOnly,
    handleCreateItem,
    handleUpdateItem,
    handleDeleteItem,
    mergeItems: controller.mergeItems,
    getRevision: controller.getRevision,
  };
};

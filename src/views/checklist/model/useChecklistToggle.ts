'use client';

import { type QueryClient, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useSyncExternalStore } from 'react';

import {
  type ChecklistItem,
  checklistQueryKey,
  getEventChecklist,
  updateChecklistItem,
} from '@/entities/event';
import { useToast } from '@/shared/ui';

import { createChecklistController } from './checklistController';

// Query가 제거되면 컨트롤러도 수거됩니다. 화면 재진입 시에는 진행 중인 항목별 큐를 공유합니다.
const controllers = new WeakMap<object, ReturnType<typeof createChecklistController>>();
const getController = (queryClient: QueryClient, eventId: string) => {
  const queryKey = checklistQueryKey(eventId);
  const query = queryClient.getQueryCache().build(queryClient, { queryKey });
  const cached = controllers.get(query);
  if (cached) return cached;
  const controller = createChecklistController({
    getItems: () => queryClient.getQueryData<ChecklistItem[]>(queryKey) ?? [],
    updateItems: (update) =>
      queryClient.setQueryData<ChecklistItem[]>(queryKey, (items) =>
        items ? update(items) : items,
      ),
    saveItem: (itemId, isDone) => updateChecklistItem(eventId, itemId, { isDone }),
    loadItems: async () => (await getEventChecklist(eventId)).items,
  });
  controllers.set(query, controller);
  return controller;
};
const getServerReadOnly = () => false;

export const useChecklistToggle = (eventId: string) => {
  const queryClient = useQueryClient();
  const controller = useMemo(() => getController(queryClient, eventId), [queryClient, eventId]);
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

  return { handleToggle, isReadOnly };
};

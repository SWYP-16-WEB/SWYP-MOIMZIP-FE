'use client';

import { useEffect, useMemo, useState } from 'react';

import {
  type ChecklistItemRequest,
  generateChecklist,
  MAX_CHECKLIST_ITEMS,
} from '@/entities/event';
import { type CreateEventDraft, useCreateEventDraft } from '@/features/create-event';
import { useToast } from '@/shared/ui';

import { getGeneratedChecklistPatch } from './checklistDraft';
import { useChecklistLoad } from './useChecklistLoad';

// 복원 후 진입 시점의 초안으로 한 번만 추천합니다. 체크할 때마다 다시 생성하지 않습니다.
export const useCreateChecklist = (
  draft: CreateEventDraft & { eventType: NonNullable<CreateEventDraft['eventType']> },
) => {
  const [initialDraft] = useState(draft);
  const { showToast } = useToast();
  const { updateDraft } = useCreateEventDraft();
  const request = useMemo(
    () => ({
      eventType: initialDraft.eventType,
      customEventType: initialDraft.customEventType,
      title: initialDraft.title,
      eventAt: initialDraft.eventAt,
      place: initialDraft.place,
    }),
    [initialDraft],
  );
  const query = useChecklistLoad({
    queryKey: [
      'create-event',
      'checklist',
      request,
      initialDraft.checklistItems,
      initialDraft.checklistInitialized,
    ],
    queryFn: async () => {
      if (initialDraft.checklistInitialized || initialDraft.checklistItems.length > 0)
        return initialDraft.checklistItems;
      const response = await generateChecklist(request);
      return response.items.map((item) => ({
        ...item,
        id: crypto.randomUUID(),
        memo: null,
        purchaseUrl: null,
        isDone: false,
      }));
    },
  });

  // 추천 결과와 체크 상태는 기존 draft 소유자를 통해 저장합니다. 다른 작성 필드는 건드리지 않습니다.
  useEffect(() => {
    const items = query.data;
    if (!items || initialDraft.checklistInitialized || initialDraft.checklistItems.length > 0)
      return;
    updateDraft((current) => getGeneratedChecklistPatch(current, request, items));
  }, [
    initialDraft.checklistInitialized,
    initialDraft.checklistItems.length,
    query.data,
    request,
    updateDraft,
  ]);

  const handleToggle = (id: string, isDone: boolean) => {
    updateDraft((current) => ({
      checklistItems: current.checklistItems.map((item) =>
        item.id === id ? { ...item, isDone } : item,
      ),
    }));
  };

  const handleCreateItem = (fields: ChecklistItemRequest) => {
    let created = false;
    const item = { ...fields, id: crypto.randomUUID(), isDone: false };
    updateDraft((current) => {
      if (current.checklistItems.length >= MAX_CHECKLIST_ITEMS) return {};
      created = true;
      return { checklistItems: [...current.checklistItems, item], checklistInitialized: true };
    });
    return created;
  };
  const handleUpdateItem = (id: string, fields: ChecklistItemRequest) => {
    let updated = false;
    updateDraft((current) => {
      updated = current.checklistItems.some((item) => item.id === id);
      return updated
        ? {
            checklistItems: current.checklistItems.map((item) =>
              item.id === id ? { ...item, ...fields } : item,
            ),
            checklistInitialized: true,
          }
        : {};
    });
    if (!updated) showToast('이미 삭제된 항목이에요.');
    return updated;
  };
  const handleDeleteItem = (id: string) => {
    updateDraft((current) => ({
      checklistItems: current.checklistItems.filter((item) => item.id !== id),
      checklistInitialized: true,
    }));
    return true;
  };

  const isInitialized = draft.checklistInitialized === true || draft.checklistItems.length > 0;
  const handleRetry = () => {
    if (!isInitialized) query.handleRetry();
  };

  return {
    ...query,
    isLoading: !isInitialized && query.isLoading,
    isError: !isInitialized && query.isError,
    canRetry: !isInitialized && query.canRetry,
    errorMessage: isInitialized ? '' : query.errorMessage,
    handleRetry,
    items: draft.checklistItems,
    handleToggle,
    handleCreateItem,
    handleUpdateItem,
    handleDeleteItem,
  };
};

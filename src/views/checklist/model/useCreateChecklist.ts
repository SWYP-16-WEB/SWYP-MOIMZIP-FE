'use client';

import { useMutation, useMutationState, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';

import {
  type ChecklistItemRequest,
  generateChecklist,
  MAX_CHECKLIST_ITEMS,
} from '@/entities/event';
import { type CreateEventDraft, useCreateEventDraft } from '@/features/create-event';
import { useToast } from '@/shared/ui';

import { getGeneratedChecklistPatch } from './checklistDraft';
import { getChecklistNotice, hasChecklistAccessError } from './checklistErrors';
import { ChecklistLoadError } from './checklistLoadError';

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
  const queryClient = useQueryClient();
  const mutationKey = ['create-event', 'checklist', request];
  const attempts = useMutationState({
    filters: { mutationKey, exact: true },
    select: (mutation) => ({ status: mutation.state.status, error: mutation.state.error }),
  });
  const latest = attempts.at(-1);
  const failures =
    latest?.error instanceof ChecklistLoadError ? latest.error.generationFailures : 0;
  const generation = useMutation({
    mutationKey,
    retry: false,
    mutationFn: async () => {
      try {
        return await generateChecklist(request);
      } catch (error) {
        throw new ChecklistLoadError(error, failures);
      }
    },
    onSuccess: (response) => {
      const items = response.items.map((item) => ({
        content: item.content,
        id: crypto.randomUUID(),
        memo: null,
        purchaseUrl: null,
        isDone: false,
      }));
      updateDraft((current) => getGeneratedChecklistPatch(current, request, items));
    },
  });
  const { mutate } = generation;
  const isInitialized = draft.checklistInitialized === true || draft.checklistItems.length > 0;
  useEffect(() => {
    if (
      !isInitialized &&
      (!latest || latest.status === 'success') &&
      !queryClient.isMutating({ mutationKey: ['create-event', 'checklist', request], exact: true })
    )
      mutate();
  }, [isInitialized, latest, queryClient, request, mutate]);
  const notice = getChecklistNotice(latest?.error);
  useEffect(() => {
    if (notice) showToast(notice);
  }, [notice, latest?.error, showToast]);
  const canRetry =
    !isInitialized &&
    latest?.status === 'error' &&
    failures < 2 &&
    !hasChecklistAccessError(latest.error);
  const handleRetry = () => {
    if (canRetry && !queryClient.isMutating({ mutationKey, exact: true })) mutate();
  };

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

  return {
    isLoading: !isInitialized && (!latest || latest.status === 'pending'),
    isError: !isInitialized && latest?.status === 'error',
    canRetry,
    errorMessage: isInitialized
      ? ''
      : failures >= 2
        ? '현재 AI 추천을 불러올 수 없어요. 준비물을 직접 추가하거나 그대로 진행해 주세요.'
        : (notice ?? ''),
    handleRetry,
    items: draft.checklistItems,
    handleToggle,
    handleCreateItem,
    handleUpdateItem,
    handleDeleteItem,
  };
};

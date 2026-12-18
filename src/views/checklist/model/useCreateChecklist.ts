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
import {
  AI_RETRY_MESSAGE,
  AI_UNAVAILABLE_MESSAGE,
  countAiFailures,
  getChecklistNotice,
  getGenerationNotice,
  isChecklistBlocked,
} from './checklistErrors';

const MAX_AI_FAILURES = 2;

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
  const mutationKey = useMemo(() => ['create-event', 'checklist', request], [request]);
  const attempts = useMutationState({
    filters: { mutationKey, exact: true },
    select: (mutation) => ({ status: mutation.state.status, error: mutation.state.error }),
  });
  const latest = attempts.at(-1);
  const failures = countAiFailures(attempts.map((attempt) => attempt.error));
  const generation = useMutation({
    mutationKey,
    mutationFn: () => generateChecklist(request),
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
    // 오류가 난 시점에 한 번만 안내합니다. 401은 안내 후 MemberGuard가 로그인 화면으로 보냅니다.
    onError: (error) => {
      const notice = getGenerationNotice(error);
      if (notice) showToast(notice);
    },
  });
  const { mutate } = generation;
  const isInitialized = draft.checklistInitialized === true || draft.checklistItems.length > 0;
  useEffect(() => {
    if (
      !isInitialized &&
      (!latest || latest.status === 'success') &&
      !queryClient.isMutating({ mutationKey, exact: true })
    )
      mutate();
  }, [isInitialized, latest, queryClient, mutationKey, mutate]);
  const canRetry =
    !isInitialized &&
    latest?.status === 'error' &&
    failures < MAX_AI_FAILURES &&
    !isChecklistBlocked(latest.error);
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
      : failures >= MAX_AI_FAILURES
        ? AI_UNAVAILABLE_MESSAGE
        : failures > 0
          ? AI_RETRY_MESSAGE
          : (getChecklistNotice(latest?.error) ?? ''),
    handleRetry,
    items: draft.checklistItems,
    handleToggle,
    handleCreateItem,
    handleUpdateItem,
    handleDeleteItem,
  };
};

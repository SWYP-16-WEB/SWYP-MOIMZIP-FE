'use client';

import { useEffect, useMemo, useState } from 'react';

import { generateChecklist } from '@/entities/event';
import { type CreateEventDraft, useCreateEventDraft } from '@/features/create-event';

import { getGeneratedChecklistPatch } from './checklistDraft';
import { useChecklistLoad } from './useChecklistLoad';

// 복원 후 진입 시점의 초안으로 한 번만 추천합니다. 체크할 때마다 다시 생성하지 않습니다.
export const useCreateChecklist = (
  draft: CreateEventDraft & { eventType: NonNullable<CreateEventDraft['eventType']> },
) => {
  const [initialDraft] = useState(draft);
  const { updateDraft, storageAvailable } = useCreateEventDraft();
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
    queryKey: ['create-event', 'checklist', request, initialDraft.checklistItems],
    queryFn: async () => {
      if (initialDraft.checklistItems.length > 0) return initialDraft.checklistItems;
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
    if (!items || initialDraft.checklistItems.length > 0) return;
    updateDraft((current) => getGeneratedChecklistPatch(current, request, items));
  }, [initialDraft.checklistItems.length, query.data, request, updateDraft]);

  const handleToggle = (id: string, isDone: boolean) => {
    updateDraft((current) => ({
      checklistItems: current.checklistItems.map((item) =>
        item.id === id ? { ...item, isDone } : item,
      ),
    }));
  };

  return { ...query, items: draft.checklistItems, handleToggle, storageAvailable };
};

'use client';

import { checklistQueryKey, generateEventChecklist, getEventChecklist } from '@/entities/event';

import { useChecklistLoad } from './useChecklistLoad';
import { useEventChecklistActions } from './useEventChecklistActions';

export const useEventChecklist = (eventId: string) => {
  const queryKey = checklistQueryKey(eventId);
  const query = useChecklistLoad({
    queryKey,
    queryFn: async () => {
      const response = await getEventChecklist(eventId);
      // 조회가 비었을 때만 한 번 생성합니다. 생성 결과가 빈 배열이어도 다시 생성하지 않습니다.
      return response.items.length > 0
        ? response.items
        : (await generateEventChecklist(eventId)).items;
    },
  });
  const actions = useEventChecklistActions(eventId);

  return { ...query, ...actions, items: query.data ?? [] };
};

'use client';

import { checklistQueryKey, generateEventChecklist, getEventChecklist } from '@/entities/event';

import { useChecklistLoad } from './useChecklistLoad';
import { useEventChecklistActions } from './useEventChecklistActions';

// 퍼블리싱 목업의 생성 이력입니다. Query GC 뒤에도 성공한 빈 결과를 다시 생성하지 않습니다.
// 실제 연동에서는 서버의 생성 이력 정책에 맞춰 조회와 생성 mutation을 분리합니다.
const initializedEvents = new Set<string>();

export const useEventChecklist = (eventId: string) => {
  const queryKey = checklistQueryKey(eventId);
  const query = useChecklistLoad({
    queryKey,
    queryFn: async () => {
      const response = await getEventChecklist(eventId);
      if (response.items.length > 0 || initializedEvents.has(eventId)) {
        initializedEvents.add(eventId);
        return response.items;
      }
      const generated = await generateEventChecklist(eventId);
      initializedEvents.add(eventId);
      return generated.items;
    },
  });
  const actions = useEventChecklistActions(eventId);

  return { ...query, ...actions, items: query.data ?? [] };
};

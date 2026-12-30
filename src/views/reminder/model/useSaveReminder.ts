'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import type { EventReminder } from '@/entities/event';
import { useToast } from '@/shared/ui';

import { getReminderConflictMessage, hasReminderConflict } from './reminderErrors';
import type { ReminderTargetApi } from './reminderTarget';
import type { ReminderSaveCallbacks } from './useReminderForm';

export const useSaveReminder = (api: ReminderTargetApi) => {
  const router = useRouter();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const reminderQueryKey = api.reminderQuery.queryKey;
  const mutation = useMutation({
    mutationKey: [...reminderQueryKey, 'save'],
    mutationFn: api.saveReminder,
    // 캐시 갱신은 화면을 떠난 뒤에 끝나도 실행해, 이미 돌아간 4-2·1-3의 버튼도 맞춥니다.
    onSuccess: (reminder) => {
      queryClient.setQueryData(reminderQueryKey, reminder);
      void queryClient.invalidateQueries({ queryKey: api.eventQueryKey });
    },
    onError: (error) => {
      if (!hasReminderConflict(error, api.kind)) return;
      void queryClient.invalidateQueries({ queryKey: reminderQueryKey, refetchType: 'none' });
      void queryClient.invalidateQueries({ queryKey: api.eventQueryKey });
    },
  });
  // 호출할 때 넘긴 콜백은 화면을 떠난 뒤에는 실행되지 않으므로, 화면 이동과 폼 표시는 여기서 처리합니다.
  const save = (reminder: EventReminder, { onSuccess, onError }: ReminderSaveCallbacks) =>
    mutation.mutate(reminder, {
      onSuccess: () => {
        onSuccess();
        router.replace(api.backHref);
      },
      onError: (error) => {
        const conflictMessage = getReminderConflictMessage(error, api.kind);
        if (!conflictMessage) {
          onError(error);
          return;
        }
        showToast(conflictMessage);
        router.replace(api.backHref);
      },
    });
  return { save, isPending: mutation.isPending, error: mutation.error };
};

'use client';

import { useMutation, useMutationState, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef } from 'react';

import {
  type ChecklistItem,
  type ChecklistItemRequest,
  checklistQueryKey,
  checklistQueryOptions,
  createChecklistItem,
  deleteChecklistItem,
  editChecklistItem,
  generateEventChecklist,
  updateChecklistItem,
} from '@/entities/event';
import { isSessionError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import {
  AI_RETRY_MESSAGE,
  AI_UNAVAILABLE_MESSAGE,
  countAiFailures,
  getChecklistNotice,
  getChecklistRedirect,
  isChecklistBlocked,
  isChecklistEnded,
  isChecklistItemMissing,
  isChecklistValidationError,
} from './checklistErrors';

const MAX_AI_FAILURES = 2;

// 편집 폼은 성공 여부만 받습니다. 입력 오류는 폼이 필드에 연결하도록 다시 던집니다.
const runWrite = async (write: () => Promise<unknown>) => {
  try {
    await write();
    return true;
  } catch (error) {
    if (isChecklistValidationError(error)) throw error;
    return false;
  }
};

export const useEventChecklist = (eventId: string) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const queryKey = useMemo(() => checklistQueryKey(eventId), [eventId]);
  const generateKey = useMemo(() => [...queryKey, 'generate'], [queryKey]);
  const toggleKey = [...queryKey, 'toggle'];
  // 같은 이벤트의 체크·추가·수정·삭제는 한 scope에서 보낸 순서대로 실행합니다.
  const scope = { id: `checklist-${eventId}` };
  const query = useQuery({
    ...checklistQueryOptions(eventId),
    retry: false,
    staleTime: Infinity,
    refetchOnMount: false,
  });

  // 이동이 필요한 접근 오류(404·403)는 조회·생성·쓰기 어디서 나든 한 번만 안내하고 5-1로 보냅니다.
  const leaving = useRef(false);
  const leaveIfDenied = (error: unknown) => {
    const redirect = getChecklistRedirect(error);
    if (!redirect) return false;
    if (!leaving.current) {
      leaving.current = true;
      if (redirect.message) showToast(redirect.message);
      router.replace(ROUTES.memberHome);
    }
    return true;
  };
  const showNotice = (error: unknown) => {
    if (leaveIfDenied(error)) return;
    const notice = getChecklistNotice(error);
    if (notice) showToast(notice);
  };
  const handleWriteError = (error: unknown, itemId?: number) => {
    // 입력 오류는 편집 폼이 해당 필드에 연결합니다.
    if (isChecklistValidationError(error)) return;
    showNotice(error);
    if (isChecklistItemMissing(error) && itemId !== undefined) {
      queryClient.setQueryData<ChecklistItem[]>(queryKey, (items) =>
        items?.filter((item) => item.itemId !== itemId),
      );
      void queryClient.invalidateQueries({ queryKey, exact: true });
    }
  };
  const replaceItem = (updated: ChecklistItem) =>
    queryClient.setQueryData<ChecklistItem[]>(queryKey, (items = []) =>
      items.some((item) => item.itemId === updated.itemId)
        ? items.map((item) => (item.itemId === updated.itemId ? updated : item))
        : [...items, updated],
    );

  useEffect(() => {
    if (query.error) leaveIfDenied(query.error);
  });

  // 빈 목록이면 API-22로 생성합니다. 서버는 생성 후 전체 삭제한 목록을 다시 생성하지 않습니다.
  const attempts = useMutationState({
    filters: { mutationKey: generateKey, exact: true },
    select: (mutation) => ({ status: mutation.state.status, error: mutation.state.error }),
  });
  const latest = attempts.at(-1);
  const aiFailures = countAiFailures(attempts.map((attempt) => attempt.error));
  const generation = useMutation({
    mutationKey: generateKey,
    mutationFn: () => generateEventChecklist(eventId),
    onSuccess: ({ items }) => queryClient.setQueryData(queryKey, items),
    onError: showNotice,
  });
  const needsGeneration = query.data?.length === 0 && latest?.status !== 'success';
  const { mutate: generate } = generation;
  useEffect(() => {
    // 재마운트돼도 이전 생성 시도가 남아 있으면 자동으로 반복하지 않습니다.
    if (needsGeneration && !latest && !queryClient.isMutating({ mutationKey: generateKey }))
      generate();
  }, [needsGeneration, latest, queryClient, generateKey, generate]);

  // 항목별로 서버에 저장된 완료 상태입니다. 연속 체크 중간 선택은 보내지 않고 마지막 선택만 저장합니다.
  const savedDone = useRef(new Map<number, boolean>());
  const setItemDone = (itemId: number, isDone: boolean) =>
    queryClient.setQueryData<ChecklistItem[]>(queryKey, (items) =>
      items?.map((item) => (item.itemId === itemId ? { ...item, isDone } : item)),
    );
  const toggle = useMutation({
    mutationKey: toggleKey,
    scope,
    // 같은 scope의 앞선 저장이 끝난 뒤 실행됩니다. 그사이 바뀐 최신 선택을 캐시에서 읽어 보내고,
    // 서버 값과 같으면 요청하지 않습니다.
    mutationFn: async ({ itemId }: { itemId: number; isDone: boolean }) => {
      const latest = queryClient
        .getQueryData<ChecklistItem[]>(queryKey)
        ?.find((item) => item.itemId === itemId);
      if (!latest || latest.isDone === savedDone.current.get(itemId)) return null;
      const updated = await updateChecklistItem(eventId, itemId, { isDone: latest.isDone });
      savedDone.current.set(itemId, updated.isDone);
      return updated;
    },
    // 화면에는 바로 반영합니다.
    onMutate: async ({ itemId, isDone }) => {
      const current = queryClient
        .getQueryData<ChecklistItem[]>(queryKey)
        ?.find((item) => item.itemId === itemId);
      if (current && !savedDone.current.has(itemId)) savedDone.current.set(itemId, current.isDone);
      await queryClient.cancelQueries({ queryKey, exact: true });
      setItemDone(itemId, isDone);
    },
    onError: (error, { itemId }) => {
      // 마지막으로 저장된 값으로 되돌립니다. 대기 중인 같은 항목의 선택도 함께 취소됩니다.
      const saved = savedDone.current.get(itemId);
      if (saved !== undefined) setItemDone(itemId, saved);
      handleWriteError(error, itemId);
    },
    onSettled: () => {
      // 마지막 체크 저장이 끝난 뒤에만 서버 목록으로 맞춰 중간 응답이 화면을 되돌리지 않게 합니다.
      if (queryClient.isMutating({ mutationKey: toggleKey }) !== 1) return;
      savedDone.current.clear();
      void queryClient.invalidateQueries({ queryKey, exact: true });
    },
  });
  const createItem = useMutation({
    mutationKey: [...queryKey, 'create'],
    scope,
    mutationFn: (fields: ChecklistItemRequest) => createChecklistItem(eventId, fields),
    onSuccess: replaceItem,
    onError: (error) => {
      // 다른 기기에서 추가해 서버가 50개 상한으로 막았을 수 있습니다. 목록을 다시 받아 개수를 맞춥니다.
      if (isChecklistValidationError(error))
        void queryClient.invalidateQueries({ queryKey, exact: true });
      handleWriteError(error);
    },
  });
  const updateItem = useMutation({
    mutationKey: [...queryKey, 'update'],
    scope,
    mutationFn: ({ itemId, fields }: { itemId: number; fields: ChecklistItemRequest }) =>
      editChecklistItem(eventId, itemId, fields),
    onSuccess: replaceItem,
    onError: (error, { itemId }) => handleWriteError(error, itemId),
  });
  const deleteItem = useMutation({
    mutationKey: [...queryKey, 'delete'],
    scope,
    mutationFn: (itemId: number) => deleteChecklistItem(eventId, itemId),
    onSuccess: (_, itemId) =>
      queryClient.setQueryData<ChecklistItem[]>(queryKey, (items) =>
        items?.filter((item) => item.itemId !== itemId),
      ),
    onError: (error, itemId) => handleWriteError(error, itemId),
  });

  // 종료 오류를 받은 이벤트는 재진입해도 mutation 기록이 남아 있는 동안 읽기 전용으로 둡니다.
  const isReadOnly = useMutationState({
    filters: { mutationKey: queryKey, status: 'error' },
    select: (mutation) => isChecklistEnded(mutation.state.error),
  }).some(Boolean);

  const generationError = needsGeneration && latest?.status === 'error' ? latest.error : null;
  const error = query.error ?? generationError;
  const canRetry = query.isError
    ? !isChecklistBlocked(query.error)
    : Boolean(generationError) &&
      aiFailures < MAX_AI_FAILURES &&
      !isChecklistBlocked(generationError);

  return {
    items: query.data ?? [],
    isReadOnly,
    // 이동·로그인 화면 전환을 기다리는 동안 입력을 막습니다.
    isUnavailable: Boolean(error) && (isSessionError(error) || !!getChecklistRedirect(error)),
    isLoading:
      query.isPending ||
      query.isFetching ||
      (needsGeneration && (!latest || latest.status === 'pending')),
    isError: Boolean(error),
    canRetry,
    errorMessage:
      generationError && aiFailures >= MAX_AI_FAILURES
        ? AI_UNAVAILABLE_MESSAGE
        : generationError && aiFailures > 0
          ? AI_RETRY_MESSAGE
          : (getChecklistNotice(error) ?? ''),
    handleRetry: () => {
      if (!canRetry) return;
      if (query.isError) void query.refetch();
      else if (!generation.isPending) generate();
    },
    handleToggle: (itemId: number, isDone: boolean) => {
      if (!isReadOnly) toggle.mutate({ itemId, isDone });
    },
    handleCreateItem: (fields: ChecklistItemRequest) =>
      runWrite(() => createItem.mutateAsync(fields)),
    handleUpdateItem: (key: string, fields: ChecklistItemRequest) =>
      runWrite(() => updateItem.mutateAsync({ itemId: Number(key), fields })),
    handleDeleteItem: (key: string) => runWrite(() => deleteItem.mutateAsync(Number(key))),
  };
};

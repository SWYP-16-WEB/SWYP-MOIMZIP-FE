'use client';

import { useAtom } from 'jotai';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import {
  clearCreateEventResult,
  type CreateEventResult,
  EMPTY_RESULT_STATE,
  getCreateEventResultState,
  INITIAL_RESULT_STATE,
  refreshCreateEventResult,
  saveCreateEventResult,
  subscribeCreateEventResult,
} from './createEventResult';
import { clearCreateEventAttempt, pendingCreateEventResultAtom } from './createEventSubmission';

interface UseCreateEventResultOptions {
  enabled?: boolean;
  clearOnUnmount?: boolean;
  onClearError?: () => void;
  onCleared?: () => boolean;
}

const subscribeNothing = () => () => {};
const getServerState = () => INITIAL_RESULT_STATE;
const getDisabledState = () => EMPTY_RESULT_STATE;

export const useCreateEventResult = ({
  enabled = true,
  clearOnUnmount = false,
  onClearError,
  onCleared,
}: UseCreateEventResultOptions = {}) => {
  const [pendingResult, setPendingResult] = useAtom(pendingCreateEventResultAtom);
  const state = useSyncExternalStore(
    enabled ? subscribeCreateEventResult : subscribeNothing,
    enabled ? getCreateEventResultState : getDisabledState,
    getServerState,
  );
  // 접근 실패는 결과 삭제가 아닙니다. 삭제·손상·교체를 실제로 읽었을 때만 보관값을 갱신합니다.
  const [lastReadableState, setLastReadableState] = useState(state);
  if (state.status !== 'unavailable' && state !== lastReadableState) {
    setLastReadableState(state);
  }
  const result = enabled
    ? (pendingResult ?? (state.status === 'unavailable' ? lastReadableState.result : state.result))
    : null;
  const ownedResultRef = useRef<CreateEventResult | null>(null);
  const activeRef = useRef(false);
  const onClearErrorRef = useRef(onClearError);
  const onClearedRef = useRef(onCleared);

  useEffect(() => {
    onClearErrorRef.current = onClearError;
    onClearedRef.current = onCleared;
  }, [onClearError, onCleared]);

  useEffect(() => {
    ownedResultRef.current = enabled && clearOnUnmount ? result : null;
  }, [clearOnUnmount, enabled, result]);

  // 옵션·목업 전환은 이탈이 아닙니다. 실제 언마운트 때만 현재 화면의 결과를 정리합니다.
  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
      queueMicrotask(() => {
        if (!activeRef.current && ownedResultRef.current) {
          const owned = ownedResultRef.current;
          const current = getCreateEventResultState().result;
          if (
            current &&
            (current.eventId !== owned.eventId ||
              current.shareCode !== owned.shareCode ||
              current.hostCode !== owned.hostCode)
          )
            return;
          const cleared = clearCreateEventResult(owned);
          if (!cleared) onClearErrorRef.current?.();
          else if (onClearedRef.current?.() === false) onClearErrorRef.current?.();
          else {
            clearCreateEventAttempt();
            setPendingResult((pending) => (pending?.eventId === owned.eventId ? null : pending));
          }
        }
      });
    };
  }, [setPendingResult]);

  const handleRetry = () => {
    if (enabled) {
      if (pendingResult) saveCreateEventResult(pendingResult);
      refreshCreateEventResult();
    }
  };

  return { ...state, result, retry: handleRetry };
};

'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import {
  clearCreateEventResult,
  type CreateEventResult,
  EMPTY_RESULT_STATE,
  getCreateEventResultState,
  INITIAL_RESULT_STATE,
  refreshCreateEventResult,
  subscribeCreateEventResult,
} from './createEventResult';

interface UseCreateEventResultOptions {
  enabled?: boolean;
  clearOnUnmount?: boolean;
  onClearError?: () => void;
}

const subscribeNothing = () => () => {};
const getServerState = () => INITIAL_RESULT_STATE;
const getDisabledState = () => EMPTY_RESULT_STATE;

export const useCreateEventResult = ({
  enabled = true,
  clearOnUnmount = false,
  onClearError,
}: UseCreateEventResultOptions = {}) => {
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
  const result =
    enabled && state.status === 'unavailable' ? lastReadableState.result : state.result;
  const ownedResultRef = useRef<CreateEventResult | null>(null);
  const activeRef = useRef(false);
  const onClearErrorRef = useRef(onClearError);

  useEffect(() => {
    onClearErrorRef.current = onClearError;
  }, [onClearError]);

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
          const cleared = clearCreateEventResult(ownedResultRef.current);
          if (!cleared) onClearErrorRef.current?.();
        }
      });
    };
  }, []);

  const handleRetry = () => {
    if (enabled) refreshCreateEventResult();
  };

  return { ...state, result, retry: handleRetry };
};

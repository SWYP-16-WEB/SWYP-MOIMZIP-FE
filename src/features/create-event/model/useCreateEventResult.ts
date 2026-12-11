'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';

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
}

const subscribeNothing = () => () => {};
const getServerState = () => INITIAL_RESULT_STATE;
const getDisabledState = () => EMPTY_RESULT_STATE;

export const useCreateEventResult = ({
  enabled = true,
  clearOnUnmount = false,
}: UseCreateEventResultOptions = {}) => {
  const state = useSyncExternalStore(
    enabled ? subscribeCreateEventResult : subscribeNothing,
    enabled ? getCreateEventResultState : getDisabledState,
    getServerState,
  );
  const ownedResultRef = useRef<CreateEventResult | null>(null);
  const activeRef = useRef(false);

  useEffect(() => {
    ownedResultRef.current = enabled && clearOnUnmount ? state.result : null;
  }, [clearOnUnmount, enabled, state.result]);

  // 옵션·목업 전환은 이탈이 아닙니다. 실제 언마운트 때만 현재 화면의 결과를 정리합니다.
  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
      queueMicrotask(() => {
        if (!activeRef.current && ownedResultRef.current)
          clearCreateEventResult(ownedResultRef.current);
      });
    };
  }, []);

  const handleRetry = () => {
    if (enabled) refreshCreateEventResult();
  };

  return { ...state, retry: handleRetry };
};

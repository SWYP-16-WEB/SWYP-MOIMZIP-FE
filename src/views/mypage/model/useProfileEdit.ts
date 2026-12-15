'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useLayoutEffect, useRef, useState } from 'react';

import { meQueryKey, updateMe, type User } from '@/entities/user';
import { isApiError, isSessionError } from '@/shared/api/apiError';
import { useToast } from '@/shared/ui';

import {
  createUpdateMeRequest,
  getProfileFormError,
  getProfileFormValues,
  getServerProfileFormError,
  hasProfileChanges,
  hasRequiredProfileValues,
  type ProfileFormField,
  type ProfileFormValues,
} from './profileForm';

export const useProfileEdit = (user: User) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  // 입력하기 전(null)에는 현재 내 정보를 그대로 보여줍니다.
  const [draft, setDraft] = useState<ProfileFormValues | null>(null);
  const [invalidField, setInvalidField] = useState<ProfileFormField | null>(null);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
  const values = draft ?? getProfileFormValues(user);
  // 화면이 숨겨질 때마다 바뀌는 편집 세션 번호. 저장을 누른 세션의 응답만 화면에 반영합니다.
  const editSession = useRef(0);

  // Next 16은 떠난 화면을 지우지 않고 숨겨 두므로(Activity) 다시 들어오면 입력하던 값이 남습니다.
  // 화면이 숨겨질 때 입력값을 비워, 저장하지 않고 나간 내용은 다음 진입 때 현재 내 정보로 다시 시작합니다.
  useLayoutEffect(
    () => () => {
      editSession.current += 1;
      setDraft(null);
      setInvalidField(null);
      setIsLeaveConfirmOpen(false);
    },
    [],
  );

  // 캐시 갱신은 화면을 떠나도 항상 반영합니다.
  const { mutate, isPending } = useMutation({
    mutationFn: updateMe,
    onSuccess: (updatedUser) => queryClient.setQueryData(meQueryKey, updatedUser),
  });

  // 화면 이동·입력칸 표시·토스트는 저장을 누른 편집 세션에만 적용합니다.
  // mutate에 넘긴 콜백은 화면이 언마운트되거나 숨겨지면(Activity) 실행되지 않고, 나갔다가 다시 들어온 새 세션이면 세션 번호로 걸러
  // 저장 중에 나간 뒤 응답이 와도 다시 뒤로 가지 않습니다.
  const createSaveCallbacks = (session: number) => {
    const isCurrentSession = () => editSession.current === session;
    return {
      onSuccess: () => {
        if (!isCurrentSession()) return;
        // 조회 화면(5-3)에서 들어왔으므로 뒤로 돌아갑니다. replace로 이동하면 기록에 조회 화면이 두 번 쌓입니다.
        router.back();
      },
      onError: (error: Error) => {
        // 세션 만료(401)는 공통 처리가 me 캐시를 비우고 MemberGuard가 로그인 화면으로 보냅니다.
        if (!isCurrentSession() || isSessionError(error)) return;
        const fieldError =
          isApiError(error) && error.code === 'VALIDATION_FAILED'
            ? getServerProfileFormError(error.errors)
            : null;
        if (fieldError) {
          setInvalidField(fieldError.field);
          showToast(fieldError.message);
          return;
        }
        showToast('저장하지 못했어요. 잠시 후 다시 시도해주세요.');
      },
    };
  };

  const handleChange = (field: ProfileFormField, value: string) => {
    setDraft({ ...values, [field]: value });
    if (invalidField === field) setInvalidField(null);
  };

  const canSubmit = !isPending && hasRequiredProfileValues(values);

  // 바꾼 내용이 있으면 바로 나가지 않고 확인 팝업을 띄웁니다. (로고는 수정 중 누를 수 없게 막아 둠)
  const handleBack = () => {
    if (hasProfileChanges(user, values)) {
      setIsLeaveConfirmOpen(true);
      return;
    }
    router.back();
  };

  const handleLeaveConfirm = () => {
    setIsLeaveConfirmOpen(false);
    router.back();
  };

  const handleLeaveCancel = () => setIsLeaveConfirmOpen(false);

  const handleSubmit = () => {
    if (!canSubmit) return;
    const error = getProfileFormError(values);
    if (error) {
      setInvalidField(error.field);
      showToast(error.message);
      return;
    }
    mutate(createUpdateMeRequest(values), createSaveCallbacks(editSession.current));
  };

  return {
    values,
    invalidField,
    isPending,
    canSubmit,
    isLeaveConfirmOpen,
    handleChange,
    handleSubmit,
    handleBack,
    handleLeaveConfirm,
    handleLeaveCancel,
  };
};

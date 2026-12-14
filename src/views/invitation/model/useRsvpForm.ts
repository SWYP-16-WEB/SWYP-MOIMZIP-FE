'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { type ChangeEvent, useRef, useState } from 'react';

import { type GuestInvitation, invitationQueryKey } from '@/entities/event';
import { type Attendance, submitRsvp, type SubmitRsvpRequest } from '@/entities/response';
import { trackEvent } from '@/shared/analytics';
import { isApiError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import { hasValidEmail, hasValidName } from './rsvpForm';
import { saveRsvpRecord } from './rsvpRecord';

const FAILURE_MESSAGE = '응답을 보내지 못했어요. 잠시 후 다시 시도해 주세요.';

export const useRsvpForm = (shareCode: string) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  // API-07 참석 응답
  const { mutateAsync } = useMutation({
    mutationFn: (request: SubmitRsvpRequest) => submitRsvp(shareCode, request),
  });
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({ name: false, email: false });
  const [submittingAttendance, setSubmittingAttendance] = useState<Attendance | null>(null);
  // 상태가 다시 그려지기 전의 빠른 연속 클릭도 막습니다.
  const isSubmittingRef = useRef(false);

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
    setErrors((current) => ({ ...current, name: false }));
  };

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
    setErrors((current) => ({ ...current, email: false }));
  };

  const handleSubmit = async (attendance: Attendance) => {
    if (isSubmittingRef.current) return;
    const nextErrors = { name: !hasValidName(name), email: !hasValidEmail(email) };
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.email) return;

    isSubmittingRef.current = true;
    setSubmittingAttendance(attendance);
    try {
      await mutateAsync({ name: name.trim(), attendance, email: email.trim() || null });
      saveRsvpRecord(shareCode);
      // 저장 성공 후에만 보냅니다. 이메일은 값 대신 입력 여부만 보냅니다.
      trackEvent('submit_rsvp', {
        rsvp_status: attendance === 'ATTENDING' ? 'attend' : 'decline',
        has_email: email.trim() !== '',
      });
      router.push(ROUTES.invitationDone(shareCode));
    } catch (error) {
      isSubmittingRef.current = false;
      setSubmittingAttendance(null);
      handleSubmitError(error);
    }
  };

  // 에러는 HTTP 상태가 아니라 code로 나눕니다. (server-integration.md 에러 코드별 화면 처리)
  const handleSubmitError = (error: unknown) => {
    const code = isApiError(error) ? error.code : null;

    // 409 응답 마감: 입력칸을 숨기고 응답 마감 안내를 보여 줍니다. (화면은 rsvpOpen으로 그리므로 그 값만 바꿈)
    if (code === 'RSVP_CLOSED') {
      queryClient.setQueryData<GuestInvitation>(invitationQueryKey(shareCode), (invitation) =>
        invitation ? { ...invitation, rsvpOpen: false } : invitation,
      );
      return;
    }

    // 404 응답 중 초대장이 지워짐: 초대장을 다시 불러와 2-1 오류 화면으로 바꿉니다.
    if (code === 'INVITATION_NOT_FOUND') {
      void queryClient.invalidateQueries({ queryKey: invitationQueryKey(shareCode) });
      return;
    }

    // 400 입력값 오류: 서버가 알려 준 입력칸에 에러를 표시합니다. 표시할 칸이 없으면 실패 토스트를 띄웁니다.
    if (code === 'VALIDATION_FAILED' && isApiError(error)) {
      const fields = new Set(error.errors.map(({ field }) => field));
      if (fields.has('name') || fields.has('email')) {
        setErrors({ name: fields.has('name'), email: fields.has('email') });
        return;
      }
    }

    showToast(FAILURE_MESSAGE);
  };

  return {
    name,
    email,
    errors,
    submittingAttendance,
    isSubmitting: submittingAttendance !== null,
    handleNameChange,
    handleEmailChange,
    handleSubmit,
  };
};

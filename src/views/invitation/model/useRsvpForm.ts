'use client';

import { useRouter } from 'next/navigation';
import { type ChangeEvent, useRef, useState } from 'react';

import type { Attendance } from '@/entities/response';
import { trackEvent } from '@/shared/analytics';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import { hasValidEmail, hasValidName } from './rsvpForm';
import { saveRsvpRecord } from './rsvpRecord';

// API-07 연동 전 퍼블리싱용 제출 대기 시간입니다. 연동 시 실제 요청(mutation)으로 바꿉니다.
const MOCK_SUBMIT_DELAY = 600;

const submitMockRsvp = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, MOCK_SUBMIT_DELAY);
  });

export const useRsvpForm = (shareCode: string) => {
  const router = useRouter();
  const { showToast } = useToast();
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
      // 연동 시 요청 본문: { name: name.trim(), attendance, email: email.trim() || null }
      await submitMockRsvp();
      saveRsvpRecord(shareCode);
      // 저장 성공 후에만 보냅니다. 이메일은 값 대신 입력 여부만 보냅니다.
      trackEvent('submit_rsvp', {
        rsvp_status: attendance === 'ATTENDING' ? 'attend' : 'decline',
        has_email: email.trim() !== '',
      });
      router.push(ROUTES.invitationDone(shareCode));
    } catch {
      isSubmittingRef.current = false;
      setSubmittingAttendance(null);
      showToast('응답을 보내지 못했어요. 잠시 후 다시 시도해 주세요.');
    }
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

'use client';

import { type FormEvent, useId } from 'react';

import { FilledInput, Footer, FooterButtonGroup, FooterGroupButton } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

import { useRsvpForm } from '../model/useRsvpForm';

interface RsvpFormProps {
  shareCode: string;
}

const ERROR_MESSAGE = '올바른 양식을 입력해 주세요.';

// 2-1-3·2-1-4 참석자 정보 입력과 참가/불참 제출
export const RsvpForm = ({ shareCode }: RsvpFormProps) => {
  const helperId = useId();
  const {
    name,
    email,
    errors,
    submittingAttendance,
    isSubmitting,
    handleNameChange,
    handleEmailChange,
    handleSubmit,
  } = useRsvpForm(shareCode);

  // 입력칸에서 Enter를 눌러도 참가·불참 중 하나로 제출되지 않도록 막습니다. (버튼으로만 제출)
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => event.preventDefault();

  return (
    <>
      <form
        aria-label='참석 응답'
        onSubmit={handleFormSubmit}
        className='flex flex-col gap-[2.2rem]'
        noValidate
      >
        <FilledInput
          label='이름'
          required
          name='name'
          autoComplete='name'
          placeholder='이름을 입력해주세요.'
          value={name}
          onChange={handleNameChange}
          disabled={isSubmitting}
          errorMessage={errors.name ? ERROR_MESSAGE : null}
        />
        <div>
          <FilledInput
            label='이메일'
            type='email'
            name='email'
            inputMode='email'
            autoComplete='email'
            placeholder='일정 안내를 받을 이메일을 입력해 주세요.'
            value={email}
            onChange={handleEmailChange}
            disabled={isSubmitting}
            errorMessage={errors.email ? ERROR_MESSAGE : null}
            aria-describedby={errors.email ? undefined : helperId}
          />
          {/* 오류 문구가 같은 자리에 겹쳐 나오므로 안내 문구는 숨기되, 자리는 남겨 버튼 위치가 바뀌지 않게 합니다. */}
          <p
            id={helperId}
            className={cn(
              'mt-[0.4rem] caption-rg-12 break-keep text-text-white/70',
              errors.email && 'invisible',
            )}
          >
            리마인드 발송에만 사용되며 행사 시작 48시간 후 자동 삭제돼요.
          </p>
        </div>
      </form>
      <Footer className='mt-[1.6rem]'>
        <FooterButtonGroup role='group' aria-label='참석 여부 선택'>
          <FooterGroupButton
            type='button'
            disabled={isSubmitting}
            aria-busy={submittingAttendance === 'ATTENDING' || undefined}
            onClick={() => void handleSubmit('ATTENDING')}
          >
            참가할게요
          </FooterGroupButton>
          <FooterGroupButton
            type='button'
            disabled={isSubmitting}
            aria-busy={submittingAttendance === 'DECLINED' || undefined}
            onClick={() => void handleSubmit('DECLINED')}
          >
            불참할게요
          </FooterGroupButton>
        </FooterButtonGroup>
      </Footer>
    </>
  );
};

'use client';

import { Footer, FooterButton } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

import type { useReminderForm } from '../model/useReminderForm';
import { ReminderDayField } from './ReminderDayField';
import { ReminderMessageField } from './ReminderMessageField';
import { ReminderTimeField } from './ReminderTimeField';

interface ReminderFormProps {
  form: ReturnType<typeof useReminderForm>;
}

export const ReminderForm = ({ form }: ReminderFormProps) => {
  const {
    values,
    dayOptions,
    isPending,
    hasSaveError,
    invalidFields,
    isDisabled,
    handleChange,
    handleTitleChange,
    handleTitleKeyDown,
    handleSubmit,
  } = form;
  return (
    <form noValidate aria-busy={isPending} onSubmit={handleSubmit} className='flex flex-1 flex-col'>
      {/* 2-3 시안: 제목 아래 30px(제목 4px 보정 포함 3.4rem) 뒤 첫 설정 박스가 시작됩니다. */}
      <div className='mt-[3.4rem] flex flex-col gap-[3rem]'>
        <ReminderDayField
          options={dayOptions}
          value={values.days}
          onChange={(days) => handleChange({ days })}
        />
        <ReminderTimeField values={values} disabled={isDisabled} onChange={handleChange} />
        <ReminderMessageField
          title={values.title}
          invalidFields={invalidFields}
          message={values.message}
          disabled={isDisabled}
          onTitleChange={handleTitleChange}
          onTitleKeyDown={handleTitleKeyDown}
          onMessageChange={(message) => handleChange({ message })}
        />
      </div>
      <p className='mt-[2.7rem] caption-rg-12'>이메일을 입력한 참석자에게만 발송돼요.</p>
      <Footer
        className='pt-[1.3rem]'
        aria-live='polite'
        data-state={hasSaveError ? 'error' : undefined}
      >
        <FooterButton
          type='submit'
          disabled={isDisabled}
          className={cn(hasSaveError && 'border-text-error text-text-error')}
        >
          {hasSaveError ? '다시 시도' : '확인'}
        </FooterButton>
      </Footer>
    </form>
  );
};

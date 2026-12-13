'use client';

import type { ReactNode } from 'react';

import type { EventReminder } from '@/entities/event';
import {
  Dropdown,
  Footer,
  FooterButton,
  MINUTE_OPTIONS,
  TextButton,
  TextFieldInput,
} from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

import {
  hasReminderDay,
  REMINDER_DAYS,
  REMINDER_HOURS,
  REMINDER_LIMITS,
} from '../model/reminderForm';
import { useReminderForm } from '../model/useReminderForm';
import { ReminderLayout } from './ReminderLayout';

interface ReminderSectionProps {
  title: string;
  className?: string;
  children: ReactNode;
}
const ReminderSection = ({ title, className, children }: ReminderSectionProps) => (
  <section
    className={cn(
      'rounded-[1rem] bg-brand-primary/10 px-[1.7rem] pt-[1.8rem] pb-[1.9rem]',
      className,
    )}
  >
    <h2 className='title-sb-20'>{title}</h2>
    {children}
  </section>
);
interface ReminderFormProps {
  eventAt: string;
  initialReminder: EventReminder | null;
  onSave: (reminder: EventReminder) => void | Promise<void>;
  onBack: () => void;
}
export const ReminderForm = ({ eventAt, initialReminder, onSave, onBack }: ReminderFormProps) => {
  const { values, now, isPending, handleChange, handleSubmit } = useReminderForm({
    eventAt,
    initialReminder,
    onSave,
  });
  return (
    <ReminderLayout onBack={onBack} busy={isPending}>
      <form
        noValidate
        aria-busy={isPending}
        onSubmit={handleSubmit}
        className='flex flex-1 flex-col'
      >
        <div className='mt-[5.4rem] flex flex-col gap-[3rem]'>
          <ReminderSection title='언제 보낼까요?'>
            <div role='group' aria-label='발송일' className='mt-[1.9rem] flex flex-wrap gap-[1rem]'>
              {REMINDER_DAYS.map((days) => (
                <TextButton
                  key={days}
                  aria-pressed={values.days === days}
                  disabled={isPending || now === null || !hasReminderDay(eventAt, days, now)}
                  onClick={() => handleChange({ days })}
                  className={cn(values.days !== days && 'bg-brand-primary/15 text-text-white')}
                >
                  {days === 0 ? '당일' : `${days}일 전`}
                </TextButton>
              ))}
            </div>
          </ReminderSection>
          <ReminderSection title='몇 시에 보낼까요?' className='pb-[2rem]'>
            <div className='mt-[1.9rem] flex items-start gap-[1rem]'>
              <div
                role='group'
                aria-label='오전·오후'
                className='flex shrink-0 flex-col gap-[0.9rem]'
              >
                {(['AM', 'PM'] as const).map((meridiem) => (
                  <TextButton
                    key={meridiem}
                    aria-pressed={values.meridiem === meridiem}
                    disabled={isPending}
                    onClick={() => handleChange({ meridiem })}
                    className={cn(
                      values.meridiem !== meridiem && 'bg-brand-primary/15 text-text-white',
                    )}
                  >
                    {meridiem === 'AM' ? '오전' : '오후'}
                  </TextButton>
                ))}
              </div>
              <Dropdown
                aria-label='시'
                options={REMINDER_HOURS}
                value={values.hour}
                placeholder='0시'
                onChange={(hour) => handleChange({ hour })}
                disabled={isPending}
                className='w-auto max-w-[12.6rem] min-w-0 flex-1'
              />
              <Dropdown
                aria-label='분'
                options={MINUTE_OPTIONS}
                value={values.minute}
                onChange={(minute) => handleChange({ minute })}
                disabled={isPending}
                className='w-auto max-w-[12.6rem] min-w-0 flex-1'
              />
            </div>
          </ReminderSection>
          <ReminderSection title='보낼 문구' className='min-h-[19.1rem] pb-[1.4rem]'>
            <div className='mt-[1rem] flex flex-col gap-[0.9rem]'>
              <TextFieldInput
                required
                aria-label='리마인드 제목'
                placeholder='제목을 입력해주세요.'
                value={values.title}
                maxLength={REMINDER_LIMITS.title}
                maxRows={1}
                disabled={isPending}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.nativeEvent.isComposing)
                    event.preventDefault();
                }}
                onChange={(event) =>
                  handleChange({ title: event.target.value.replace(/[\r\n]/g, '') })
                }
              />
              <TextFieldInput
                required
                aria-label='리마인드 내용'
                placeholder='내용을 입력해주세요.'
                value={values.message}
                maxLength={REMINDER_LIMITS.message}
                maxRows={3}
                disabled={isPending}
                onChange={(event) => handleChange({ message: event.target.value })}
              />
            </div>
          </ReminderSection>
        </div>
        <p className='mt-[2.7rem] caption-rg-12'>이메일을 입력한 참석자에게만 발송돼요.</p>
        <Footer className='pt-[1.3rem]'>
          <FooterButton type='submit' disabled={isPending}>
            확인
          </FooterButton>
        </Footer>
      </form>
    </ReminderLayout>
  );
};

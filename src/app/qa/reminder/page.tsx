'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useState } from 'react';

import {
  Dropdown,
  Header,
  MINUTE_OPTIONS,
  PrimaryButton,
  TextButton,
  TextFieldInput,
} from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

// Figma 2-3 리마인드 설정 (디자인 QA용 임시 화면)
const SEND_DAY_OPTIONS = ['7일 전', '3일 전', '1일 전', '당일'] as const;
const MERIDIEM_OPTIONS = ['오전', '오후'] as const;
const HOUR_OPTIONS_1_TO_12 = Array.from({ length: 12 }, (_, index) => ({
  value: String(index + 1),
  label: `${index + 1}시`,
}));

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className='flex flex-col gap-[1.6rem] rounded-[1rem] bg-brand-primary/10 px-[1.7rem] pt-[1.8rem] pb-[2rem]'>
    <h2 className='title-sb-20'>{title}</h2>
    {children}
  </section>
);

const ChipButton = ({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) => (
  <TextButton
    aria-pressed={selected}
    onClick={onClick}
    className={cn(!selected && 'bg-brand-primary/15 text-text-white')}
  >
    {children}
  </TextButton>
);

export default function QaReminderPage() {
  const router = useRouter();
  const [sendDay, setSendDay] = useState<string>('3일 전');
  const [meridiem, setMeridiem] = useState<string>('오후');
  const [hour, setHour] = useState<string | null>('1');
  const [minute, setMinute] = useState<string | null>('30');
  const [title, setTitle] = useState('제목: 모임 일정 리마인드');
  const [message, setMessage] = useState(
    '안녕하세요, 스위프의 생일파티가 곧 시작돼요.\n즐거운 시간을 함께할 준비 되셨나요?\n곧 만나요!',
  );

  return (
    <main className='flex flex-1 flex-col'>
      <Header variant='back' onBack={() => router.back()} />
      <h1 className='mt-[2.1rem] text-center head-b-28'>
        게스트 리마인드 알림을
        <br />
        설정할게요
      </h1>

      <div className='mt-[3.4rem] flex flex-col gap-[2.1rem]'>
        <Section title='언제 보낼까요?'>
          <div className='flex gap-[0.8rem]'>
            {SEND_DAY_OPTIONS.map((option) => (
              <ChipButton
                key={option}
                selected={sendDay === option}
                onClick={() => setSendDay(option)}
              >
                {option}
              </ChipButton>
            ))}
          </div>
        </Section>

        <Section title='몇 시에 보낼까요?'>
          <div className='flex items-start gap-[1rem]'>
            <div className='flex flex-col items-start gap-[1rem]'>
              {MERIDIEM_OPTIONS.map((option) => (
                <ChipButton
                  key={option}
                  selected={meridiem === option}
                  onClick={() => setMeridiem(option)}
                >
                  {option}
                </ChipButton>
              ))}
            </div>
            <Dropdown
              aria-label='시'
              options={HOUR_OPTIONS_1_TO_12}
              value={hour}
              onChange={setHour}
            />
            <Dropdown
              aria-label='분'
              options={MINUTE_OPTIONS}
              value={minute}
              onChange={setMinute}
            />
          </div>
        </Section>

        <Section title='보낼 문구'>
          <div className='flex flex-col gap-[0.8rem]'>
            <TextFieldInput
              aria-label='리마인드 제목'
              value={title}
              maxLength={28}
              onChange={(event) => setTitle(event.target.value)}
            />
            <TextFieldInput
              aria-label='리마인드 내용'
              value={message}
              maxLength={81}
              onChange={(event) => setMessage(event.target.value)}
            />
          </div>
        </Section>
      </div>

      <p className='mt-[1.3rem] caption-rg-12'>이메일을 입력한 참석자에게만 발송돼요.</p>
      <PrimaryButton className='mt-[1.3rem] w-full'>확인</PrimaryButton>
    </main>
  );
}

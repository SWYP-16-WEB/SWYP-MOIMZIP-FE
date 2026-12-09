'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { ChangeEvent, ReactNode, RefObject } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { CalendarIcon, CameraIcon } from '@/shared/assets';
import birthdayImage from '@/shared/assets/images/event-types/birthday.png';
import {
  DatePicker,
  Envelope,
  Footer,
  FooterButton,
  Header,
  HeaderBackButton,
  IconButton,
  LineInput,
  PageTitle,
} from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

// Figma 3-2-3(인라인 캘린더)·3-2-5(대표 사진 첨부) (디자인 QA용 임시 화면)
// 입력칸은 공용 LineInput을 그대로 사용합니다. (시안 입력 글자 12px, LineInput 14px 차이를 함께 확인)

const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

type DateFieldName = 'eventDate' | 'deadline';

const formatDate = (value: string) => {
  const [year, month, day] = value.split('-').map(Number);
  return `${year}년 ${month}월 ${day}일`;
};

const FieldLabel = ({ label, required }: { label: string; required?: boolean }) => (
  <span className='flex h-[2rem] items-center gap-[0.3rem] px-[0.5rem] caption-rg-10 text-bg-primary'>
    {label}
    {required ? (
      <span aria-label='필수' className='text-text-error'>
        *
      </span>
    ) : null}
  </span>
);

const Field = ({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) => (
  <div className='flex flex-col'>
    <FieldLabel label={label} required={required} />
    {children}
  </div>
);

// 내지는 스크롤 영역이라 안에 두면 잘리므로, 시안처럼 입력칸 아래에 겹쳐 띄우도록 화면 최상단에 그립니다.
const FloatingCalendar = ({
  anchorRef,
  value,
  onChange,
  onClose,
}: {
  anchorRef: RefObject<HTMLElement | null>;
  value: string | null;
  onChange: (date: string) => void;
  onClose: () => void;
}) => {
  const calendarRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    const updatePosition = () => {
      const rect = anchorRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPosition({ top: rect.bottom + 4, left: rect.left });
    };
    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [anchorRef]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (calendarRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
      onClose();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [anchorRef, onClose]);

  if (!position) return null;

  return createPortal(
    <div ref={calendarRef} className='fixed z-40' style={position}>
      <DatePicker
        value={value}
        onChange={onChange}
        defaultMonth={value ?? '2027-01-01'}
        aria-label='날짜 선택'
      />
    </div>,
    document.body,
  );
};

export default function QaInvitationPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const eventDateRef = useRef<HTMLDivElement>(null);
  const deadlineRef = useRef<HTMLDivElement>(null);

  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState(false);
  const [dates, setDates] = useState<Record<DateFieldName, string | null>>({
    eventDate: null,
    deadline: null,
  });
  const [openCalendar, setOpenCalendar] = useState<DateFieldName | null>(null);

  // 미리보기 주소는 사진을 바꾸거나 화면을 떠날 때 해제합니다.
  useEffect(() => () => (photoUrl ? URL.revokeObjectURL(photoUrl) : undefined), [photoUrl]);

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_SIZE) {
      setPhotoError(true);
      return;
    }
    setPhotoError(false);
    setPhotoUrl(URL.createObjectURL(file));
  };

  const toggleCalendar = (name: DateFieldName) =>
    setOpenCalendar((prev) => (prev === name ? null : name));

  const renderDateField = (name: DateFieldName, anchorRef: RefObject<HTMLDivElement | null>) => {
    const value = dates[name];
    const isActive = value !== null || openCalendar === name;
    return (
      <div ref={anchorRef}>
        <LineInput
          readOnly
          placeholder='날짜를 입력해주세요.'
          value={value ? formatDate(value) : ''}
          onClick={() => toggleCalendar(name)}
          className='cursor-pointer'
          action={
            <IconButton
              aria-label='날짜 선택'
              aria-expanded={openCalendar === name}
              icon={<CalendarIcon />}
              onClick={() => toggleCalendar(name)}
              className={isActive ? 'bg-bg-primary' : 'bg-brand-secondary'}
            />
          }
        />
        {openCalendar === name ? (
          <FloatingCalendar
            anchorRef={anchorRef}
            value={value}
            onChange={(date) => {
              setDates((prev) => ({ ...prev, [name]: date }));
              setOpenCalendar(null);
            }}
            onClose={() => setOpenCalendar(null)}
          />
        ) : null}
      </div>
    );
  };

  return (
    <>
      <Header left={<HeaderBackButton onClick={() => router.back()} />} />
      <main className='flex flex-1 flex-col'>
        <PageTitle>초대장을 작성해주세요</PageTitle>

        {/* 봉투는 화면 바닥에서 6.622rem 위에서 끝나고, 하단 영역(8.7rem)과 2.078rem 겹칩니다. */}
        <section
          aria-label='초대장 정보'
          className='mt-[1.3rem] -mb-[2.078rem] flex flex-1 flex-col'
        >
          <Envelope
            icon={
              photoUrl ? (
                <Image
                  src={photoUrl}
                  alt='대표 사진'
                  width={150}
                  height={150}
                  unoptimized
                  className='rounded-[2rem] object-cover'
                />
              ) : (
                <Image
                  src={birthdayImage}
                  alt=''
                  sizes='150px'
                  className='size-full object-contain'
                />
              )
            }
            scrollable
            className='flex-1 basis-0'
          >
            <div className='flex flex-col px-[3rem] pt-[2.3rem]'>
              <Field label='제목' required>
                <LineInput
                  placeholder='제목을 입력해주세요.'
                  defaultValue='스위프의 생일파티'
                  action={
                    <IconButton
                      aria-label='대표 사진 첨부'
                      icon={<CameraIcon />}
                      onClick={() => fileInputRef.current?.click()}
                      className='bg-bg-primary'
                    />
                  }
                />
                <input
                  ref={fileInputRef}
                  type='file'
                  accept={ACCEPTED_IMAGE_TYPES.join(',')}
                  onChange={handlePhotoChange}
                  className='hidden'
                />
                <p
                  role='alert'
                  className={cn(
                    'px-[0.5rem] pt-[0.4rem] caption-rg-10 text-text-error',
                    !photoError && 'hidden',
                  )}
                >
                  JPG, JPEG, PNG, WEBP 형식의 5MB 이하 사진만 업로드할 수 있어요.
                </p>
              </Field>
              <Field label='일시' required>
                {renderDateField('eventDate', eventDateRef)}
              </Field>
              <Field label='시간' required>
                <LineInput placeholder='예) 18시 30분' />
              </Field>
              <Field label='장소' required>
                <LineInput placeholder='장소를 입력해주세요.' />
              </Field>
              <Field label='참가비'>
                <LineInput placeholder='금액을 입력해주세요.' />
              </Field>
              <Field label='정산 정보'>
                <LineInput placeholder='은행명, 예금주, 계좌번호를 입력해주세요.' />
              </Field>
              <Field label='응답마감일'>{renderDateField('deadline', deadlineRef)}</Field>
            </div>
          </Envelope>
        </section>

        {/* 봉투 앞면 위에 버튼이 올라오도록 쌓임 순서를 올립니다. */}
        <Footer className='relative z-40'>
          <FooterButton>다음</FooterButton>
        </Footer>
      </main>
    </>
  );
}

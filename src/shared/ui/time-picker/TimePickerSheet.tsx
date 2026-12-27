'use client';

import { useState } from 'react';

import { BottomSheet } from '../bottom-sheet';
import { FooterButton } from '../footer';
import { TimePicker } from './TimePicker';
import { getTimePickerValue, getTimeString } from './timePickerUtils';

interface TimePickerSheetProps {
  id?: string;
  open: boolean;
  title: string;
  // 24시간제 HH:mm
  value: string | null;
  onClose: () => void;
  onChange: (time: string) => void;
}

export const TimePickerSheet = ({
  id,
  open,
  title,
  value,
  onClose,
  onChange,
}: TimePickerSheetProps) => {
  const [session, setSession] = useState({ open, key: 0 });
  const [selected, setSelected] = useState(() => getTimePickerValue(value));

  // 닫기·ESC·드래그는 임시 선택을 버리고, 다시 열 때 저장된 값으로 시작합니다.
  if (session.open !== open) {
    setSession({ open, key: session.key + (open ? 1 : 0) });
    if (open) setSelected(getTimePickerValue(value));
  }

  const time = getTimeString(selected);
  const handleConfirm = () => {
    if (!time) return;
    onChange(time);
    onClose();
  };

  return (
    <BottomSheet
      id={id}
      open={open}
      onClose={onClose}
      title={title}
      className='bg-bg-primary backdrop:bg-transparent'
      contentClassName='pb-0'
      handleClassName='pb-[3rem] [&>span]:bg-brand-primary/10'
      footerClassName='pt-[3rem] pb-[max(2rem,env(safe-area-inset-bottom))]'
      footer={
        <FooterButton type='button' disabled={!time} onClick={handleConfirm}>
          선택 완료
        </FooterButton>
      }
    >
      <div className='h-[25.4rem] rounded-[1rem] bg-brand-primary/10 px-[1.7rem] pt-[1.8rem]'>
        {/* 같은 이름의 제목을 시트가 이미 읽어 주므로 화면에만 보여 줍니다. */}
        <p aria-hidden='true' className='title-sb-20'>
          {title}
        </p>
        {/* 펼친 목록이 이 칸을 넘지 않도록 높이를 제한하고 목록 안에서 스크롤합니다. */}
        <TimePicker
          key={session.key}
          value={selected}
          onChange={(patch) => setSelected((current) => ({ ...current, ...patch }))}
          className='mt-[1.9rem]'
          listClassName='max-h-[14.4rem] overflow-y-auto overscroll-contain'
        />
      </div>
    </BottomSheet>
  );
};

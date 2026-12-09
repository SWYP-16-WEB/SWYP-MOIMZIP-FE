'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { FormEvent, ReactNode } from 'react';
import { useState } from 'react';

import birthdayImage from '@/shared/assets/images/event-types/birthday.png';
import {
  BottomSheet,
  Checkbox,
  CircularProgress,
  FilledInput,
  Header,
  HeaderBackButton,
  LinkButton,
  PageTitle,
  PrimaryButton,
  TextButton,
} from '@/shared/ui';

// Figma 7-1 AI 체크리스트·7-2 항목 상세 설정 (디자인 QA용 임시 화면)
interface ChecklistItem {
  id: number;
  label: string;
  checked: boolean;
  memo: string;
  link: string;
}

const INITIAL_ITEMS: ChecklistItem[] = [
  '파티룸 예약',
  '케이크 주문',
  '풍선, 가랜드',
  '일회용 식기, 컵',
  '블루투스 스피커',
  '음료, 주류, 물',
  '디저트 플래터',
  '과자, 젤리 등 간식',
].map((label, index) => ({
  id: index + 1,
  label,
  checked: [0, 3, 7].includes(index),
  memo: '',
  link: '',
}));

// 바텀시트(brand-secondary) 위에서는 시안처럼 어두운 반투명 배경을 씁니다.
const SHEET_INPUT_CLASS_NAME = 'w-full bg-bg-primary/15';

const SheetField = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className='flex flex-col gap-[0.8rem]'>
    <span className='body-sb-16'>{label}</span>
    {children}
  </div>
);

type EditingTarget = { mode: 'add' } | { mode: 'edit'; item: ChecklistItem };

export default function QaChecklistPage() {
  const router = useRouter();
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [editing, setEditing] = useState<EditingTarget | null>(null);
  const [form, setForm] = useState({ label: '', memo: '', link: '' });
  const completedCount = items.filter((item) => item.checked).length;
  // 완료 비율(0 ~ 100). 항목이 없으면 0%로 봅니다. 원형 진행률은 5% 단위로 반올림해 그립니다.
  const progress = items.length > 0 ? (completedCount / items.length) * 100 : 0;

  const toggleItem = (id: number) =>
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)),
    );

  const openSheet = (target: EditingTarget) => {
    setEditing(target);
    setForm(
      target.mode === 'edit'
        ? { label: target.item.label, memo: target.item.memo, link: target.item.link }
        : { label: '', memo: '', link: '' },
    );
  };

  const closeSheet = () => setEditing(null);

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const label = form.label.trim();
    if (!label || !editing) return;
    setItems((prev) =>
      editing.mode === 'edit'
        ? prev.map((item) => (item.id === editing.item.id ? { ...item, ...form, label } : item))
        : [...prev, { id: Date.now(), checked: false, ...form, label }],
    );
    closeSheet();
  };

  const handleDelete = () => {
    if (editing?.mode === 'edit') {
      setItems((prev) => prev.filter((item) => item.id !== editing.item.id));
    }
    closeSheet();
  };

  const searchKeyword = form.label.trim();

  return (
    <main className='flex flex-1 flex-col items-center'>
      <Header left={<HeaderBackButton onClick={() => router.back()} />} className='self-stretch' />
      <PageTitle className='self-stretch'>{`${items.length}개 항목 중 ${completedCount}개 완료`}</PageTitle>

      <CircularProgress
        value={progress}
        aria-label='준비물 체크리스트 진행률'
        className='mt-[4.4rem]'
      >
        <Image src={birthdayImage} alt='' sizes='150px' className='size-full object-contain' />
      </CircularProgress>
      <p className='mt-[2.7rem] caption-rg-12'>항목 클릭 시 세부사항 수정 가능해요</p>

      <section className='mt-[1.7rem] w-full rounded-[1rem] bg-brand-primary/10 px-[1.2rem] pt-[1.8rem] pb-[1.4rem]'>
        <div className='flex items-baseline justify-between px-[0.5rem]'>
          <h2 className='title-sb-20'>준비물 체크리스트</h2>
          <span className='caption-rg-12 text-text-white/50'>Ai 추천 항목 포함</span>
        </div>
        <ul className='mt-[1.2rem] flex flex-col gap-[1.1rem]'>
          {items.map((item) => (
            <li key={item.id} className='flex h-[2.4rem] items-center gap-[1.5rem] px-[1rem]'>
              <Checkbox
                aria-label={`${item.label} 완료`}
                checked={item.checked}
                onChange={() => toggleItem(item.id)}
              />
              <button
                type='button'
                onClick={() => openSheet({ mode: 'edit', item })}
                className='flex-1 text-left body-md-16'
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <TextButton variant='lime' className='mt-[1.9rem]' onClick={() => openSheet({ mode: 'add' })}>
        항목 추가하기
      </TextButton>
      <PrimaryButton className='mt-[1.3rem] w-full'>전체 완료하기</PrimaryButton>

      <BottomSheet
        open={editing !== null}
        onClose={closeSheet}
        title={editing?.mode === 'edit' ? '항목 상세 설정' : '항목 추가'}
        size='large'
        footer={
          <div className='flex gap-[1.6rem]'>
            <PrimaryButton size='small' className='flex-1' onClick={handleDelete}>
              삭제
            </PrimaryButton>
            <PrimaryButton
              type='submit'
              form='checklist-item-form'
              size='small'
              className='flex-1'
              disabled={!searchKeyword}
            >
              저장
            </PrimaryButton>
          </div>
        }
      >
        <form id='checklist-item-form' onSubmit={handleSave} className='flex flex-col gap-[1.3rem]'>
          <FilledInput
            aria-label='항목 이름'
            placeholder='항목 이름을 입력해주세요.'
            value={form.label}
            onChange={(event) => setForm((prev) => ({ ...prev, label: event.target.value }))}
            className={SHEET_INPUT_CLASS_NAME}
          />
          <SheetField label='메모'>
            <FilledInput
              aria-label='메모'
              placeholder='수량, 색상 등'
              value={form.memo}
              onChange={(event) => setForm((prev) => ({ ...prev, memo: event.target.value }))}
              className={SHEET_INPUT_CLASS_NAME}
            />
          </SheetField>
          <SheetField label='구매 · 예약 바로가기'>
            <div className='flex gap-[1rem]'>
              <a
                href={`https://search.shopping.naver.com/search/all?query=${encodeURIComponent(searchKeyword)}`}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center rounded-[4.7rem] bg-text-white px-[1rem] py-[0.4rem] caption-sb-12 text-brand-secondary'
              >
                네이버쇼핑 검색 바로가기
              </a>
              <LinkButton href={form.link || '#'} target='_blank'>
                저장링크 바로가기
              </LinkButton>
            </div>
          </SheetField>
          <SheetField label='구매링크'>
            <FilledInput
              aria-label='구매링크'
              type='url'
              placeholder='최종 구매 링크를 입력해주세요.'
              value={form.link}
              onChange={(event) => setForm((prev) => ({ ...prev, link: event.target.value }))}
              className={SHEET_INPUT_CLASS_NAME}
            />
          </SheetField>
        </form>
      </BottomSheet>
    </main>
  );
}

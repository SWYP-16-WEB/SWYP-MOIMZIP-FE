'use client';

import type { ReactNode } from 'react';
import { useRef, useState } from 'react';

import { HomeLogo } from '@/features/auth';
import { PlusIcon, SearchIcon, SmallXIcon } from '@/shared/assets';
import defaultProfileImage from '@/shared/assets/images/default-profile.png';
import {
  ActionMenu,
  BottomSheet,
  Checkbox,
  CopyField,
  DatePicker,
  Dropdown,
  Envelope,
  FilledInput,
  Footer,
  FooterButton,
  FooterButtonGroup,
  FooterGroupButton,
  Header,
  HeaderBackButton,
  HeaderLogo,
  HeaderMyPageButton,
  HOUR_OPTIONS,
  IconButton,
  ImageBox,
  InfoField,
  InfoFieldInput,
  LineInput,
  LinkButton,
  ListCard,
  MINUTE_OPTIONS,
  PageTitle,
  Popup,
  PopupButton,
  PrimaryButton,
  SelectionIndicator,
  TextButton,
  TextFieldInput,
} from '@/shared/ui';

// 디자인 QA용 임시 화면: 지금까지 구현한 공용 컴포넌트를 한곳에서 확인합니다.
type SheetName = 'basic' | 'form' | 'long' | 'locked' | 'nested';
type PopupName = 'confirm' | 'danger';

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className='flex flex-col gap-[1.2rem] border-t border-text-white/10 pt-[2.4rem]'>
    <h2 className='title-sb-20'>{title}</h2>
    {children}
  </section>
);

export default function QaComponentsPage() {
  const [openSheet, setOpenSheet] = useState<SheetName | null>(null);
  const [isChildOpen, setIsChildOpen] = useState(false);
  const [nickname, setNickname] = useState('');
  const nicknameInputRef = useRef<HTMLInputElement>(null);

  const [isSelected, setIsSelected] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [hour, setHour] = useState<string | null>(null);
  const [minute, setMinute] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('');
  const [memo, setMemo] = useState('');
  const [copyMessage, setCopyMessage] = useState('');
  const [openPopup, setOpenPopup] = useState<PopupName | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuMessage, setMenuMessage] = useState('');
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  const close = () => setOpenSheet(null);

  return (
    <main className='flex flex-col gap-[2.4rem] pt-[2rem]'>
      <h1 className='head-b-28'>공용 컴포넌트</h1>

      <Section title='Header'>
        <Header center={<HomeLogo />} right={<HeaderMyPageButton onClick={() => undefined} />} />
        <Header left={<HeaderBackButton onClick={() => undefined} />} center={<HomeLogo />} />
        <Header left={<HeaderBackButton onClick={() => undefined} />} />
        <Header center={<HeaderLogo />} />
        <PageTitle>Header 아래 제목 (PageTitle)</PageTitle>
      </Section>

      <Section title='Button'>
        <PrimaryButton>PrimaryButton large</PrimaryButton>
        <PrimaryButton size='small'>PrimaryButton small</PrimaryButton>
        <PrimaryButton disabled>PrimaryButton disabled</PrimaryButton>
        <div className='flex items-center gap-[1.2rem]'>
          <TextButton>TextButton secondary</TextButton>
          <TextButton variant='lime'>TextButton lime</TextButton>
        </div>
        <div className='flex items-center gap-[1.2rem]'>
          <IconButton aria-label='추가' icon={<PlusIcon />} />
          <IconButton aria-label='검색' icon={<SearchIcon />} variant='plain' />
          <IconButton
            aria-label='선택'
            icon={<PlusIcon />}
            selected={isSelected}
            onClick={() => setIsSelected((prev) => !prev)}
          />
          <SelectionIndicator selected={isSelected} />
        </div>
        <LinkButton href='https://example.com'>LinkButton (외부 링크)</LinkButton>
      </Section>

      <Section title='Checkbox'>
        <label className='flex items-center gap-[0.8rem] body-md-14'>
          <Checkbox checked={isChecked} onChange={(event) => setIsChecked(event.target.checked)} />
          약관에 동의합니다 ({isChecked ? '체크됨' : '미체크'})
        </label>
      </Section>

      <Section title='Input'>
        <FilledInput placeholder='FilledInput' />
        <FilledInput placeholder='FilledInput invalid' invalid />
        <FilledInput label='이메일' placeholder='일정 안내를 받을 이메일을 입력해 주세요.' />
        <FilledInput label='이름' required placeholder='이름을 입력해주세요.' />
        <FilledInput
          label='이름'
          required
          defaultValue='올바른 이름을 입력해 주세요.'
          errorMessage='올바른 양식을 입력해 주세요.'
        />
        <div className='rounded-[1rem] bg-brand-light p-[1.2rem]'>
          <LineInput
            placeholder='LineInput (내지 위에서 사용)'
            value={place}
            onChange={(event) => setPlace(event.target.value)}
            action={<TextButton onClick={() => setPlace('')}>지우기</TextButton>}
          />
        </div>
        <InfoFieldInput
          label='모임 이름'
          placeholder='InfoFieldInput'
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          onClear={() => setTitle('')}
        />
        <InfoField label='InfoField' value={title || '입력값이 여기에 보여요'} />
        <TextFieldInput
          placeholder='TextFieldInput (최대 50자)'
          value={memo}
          maxLength={50}
          onChange={(event) => setMemo(event.target.value)}
        />
      </Section>

      <Section title='CopyField'>
        <CopyField
          label='초대 링크'
          value='https://moimzip.app/invitations/abc123'
          onCopy={() => setCopyMessage('복사 버튼을 눌렀어요')}
        />
        <p className='caption-rg-12 text-text-white/60'>{copyMessage || 'onCopy 결과'}</p>
      </Section>

      <Section title='DatePicker · Dropdown'>
        <DatePicker
          value={date}
          onChange={setDate}
          defaultMonth='2026-12-01'
          minDate='2026-12-01'
        />
        <p className='caption-rg-12 text-text-white/60'>선택한 날짜: {date ?? '없음'}</p>
        <div className='flex gap-[0.8rem]'>
          <Dropdown
            aria-label='시'
            options={HOUR_OPTIONS}
            value={hour}
            onChange={setHour}
            placeholder='시'
          />
          <Dropdown
            aria-label='분'
            options={MINUTE_OPTIONS}
            value={minute}
            onChange={setMinute}
            placeholder='분'
          />
          <Dropdown
            aria-label='비활성'
            options={HOUR_OPTIONS}
            value={null}
            onChange={() => undefined}
            disabled
          />
        </div>
      </Section>

      <Section title='ImageBox · ListCard'>
        <div className='flex gap-[1.2rem]'>
          <ImageBox alt='이미지 없음 (배경만)' />
          <ImageBox alt='기본 이미지' fallbackSrc={defaultProfileImage} />
        </div>
        <ListCard
          title='연말 홈파티'
          description='12월 24일 (목) 오후 7시'
          badge='진행 중'
          leading={<ImageBox alt='' className='size-[5.6rem]' />}
        />
        <ListCard
          title='스터디 회고'
          description='12월 10일 (수) 오후 8시'
          badge='종료'
          tone='secondary'
          href='/qa'
        />
      </Section>

      <Section title='Envelope (small)'>
        <Envelope size='small'>
          <p className='p-[2rem] body-sb-16'>초대장 내용</p>
        </Envelope>
      </Section>

      <Section title='BottomSheet'>
        <PrimaryButton onClick={() => setOpenSheet('basic')}>1. 기본 (내용 높이)</PrimaryButton>
        <PrimaryButton onClick={() => setOpenSheet('form')}>2. 입력 폼 (초기 포커스)</PrimaryButton>
        <PrimaryButton onClick={() => setOpenSheet('long')}>3. 긴 내용 (size=large)</PrimaryButton>
        <PrimaryButton onClick={() => setOpenSheet('locked')}>
          4. 닫기 막기 (dismissible=false)
        </PrimaryButton>
        <PrimaryButton onClick={() => setOpenSheet('nested')}>5. 시트 위에 시트</PrimaryButton>
        <p className='body-md-14 text-text-white/60'>입력한 닉네임: {nickname || '없음'}</p>
      </Section>

      <Section title='Popup'>
        <PrimaryButton onClick={() => setOpenPopup('confirm')}>1. 제목만</PrimaryButton>
        <PrimaryButton onClick={() => setOpenPopup('danger')}>2. 설명 + 위험 버튼</PrimaryButton>
      </Section>

      <Section title='ActionMenu'>
        <div className='relative self-end'>
          <IconButton
            ref={menuTriggerRef}
            aria-label='메뉴 열기'
            aria-haspopup='menu'
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((current) => !current)}
            icon={<PlusIcon className='size-[2rem]' focusable='false' />}
          />
          <ActionMenu
            open={isMenuOpen}
            onClose={() => setIsMenuOpen(false)}
            anchorRef={menuTriggerRef}
            aria-label='QA 메뉴'
            className='top-[calc(100%+0.6rem)] right-0'
            items={[
              {
                id: 'change',
                label: '다른 사진으로 변경',
                icon: <PlusIcon className='size-[2rem]' focusable='false' />,
                onSelect: () => {
                  setMenuMessage('다른 사진으로 변경');
                  setIsMenuOpen(false);
                },
              },
              {
                id: 'remove',
                label: '첨부 사진 삭제',
                icon: <SmallXIcon className='size-[2rem]' focusable='false' />,
                onSelect: () => {
                  setMenuMessage('첨부 사진 삭제');
                  setIsMenuOpen(false);
                },
              },
            ]}
          />
        </div>
        <p className='body-md-14 text-text-white/60'>선택한 메뉴: {menuMessage || '없음'}</p>
      </Section>

      <Section title='Footer'>
        <p className='body-md-14 text-text-white/60'>
          화면 하단 영역이에요. 버튼 1개·버튼 2개·탭 내비게이션(FooterNav, 화면 아래 고정된 QA 탭)을
          넣어요.
        </p>
        <Footer className='pb-0'>
          <FooterButton>버튼 1개 (FooterButton)</FooterButton>
        </Footer>
        <Footer className='pb-0'>
          <FooterButtonGroup>
            <FooterGroupButton>참가할게요</FooterGroupButton>
            <FooterGroupButton>불참할게요</FooterGroupButton>
          </FooterButtonGroup>
        </Footer>
      </Section>

      <Popup
        open={openPopup === 'confirm'}
        onClose={() => setOpenPopup(null)}
        title='로그아웃 할까요?'
        actions={
          <>
            <PopupButton onClick={() => setOpenPopup(null)}>취소</PopupButton>
            <PopupButton onClick={() => setOpenPopup(null)}>로그아웃</PopupButton>
          </>
        }
      />

      <Popup
        open={openPopup === 'danger'}
        onClose={() => setOpenPopup(null)}
        title='정말 탈퇴할까요?'
        description='탈퇴 시 계정 정보, 주최한 이벤트·대표 사진, AI 체크리스트, 연결된 참석 응답이 즉시 영구 삭제되며 진행 중인 초대장 링크도 즉시 만료됩니다.'
        actions={
          <>
            <PopupButton onClick={() => setOpenPopup(null)}>취소</PopupButton>
            <PopupButton tone='danger' onClick={() => setOpenPopup(null)}>
              탈퇴하기
            </PopupButton>
          </>
        }
      />

      <BottomSheet
        open={openSheet === 'basic'}
        onClose={close}
        title='모임 삭제 확인'
        footer={
          <PrimaryButton className='w-full' onClick={close}>
            확인
          </PrimaryButton>
        }
      >
        <p className='body-sb-16'>모임을 삭제할까요?</p>
        <p className='mt-[0.8rem] body-md-14 text-text-white/60'>
          손잡이를 끌어내리거나 시트 바깥, ESC로도 닫을 수 있어요.
        </p>
      </BottomSheet>

      <BottomSheet
        open={openSheet === 'form'}
        onClose={close}
        title='닉네임 수정'
        initialFocusRef={nicknameInputRef}
        footer={
          <PrimaryButton type='submit' form='nickname-form' className='w-full'>
            저장
          </PrimaryButton>
        }
      >
        <form
          id='nickname-form'
          onSubmit={(event) => {
            event.preventDefault();
            setNickname(nicknameInputRef.current?.value ?? '');
            close();
          }}
        >
          <label htmlFor='nickname' className='body-sb-16'>
            닉네임
          </label>
          <FilledInput
            ref={nicknameInputRef}
            id='nickname'
            defaultValue={nickname}
            className='mt-[0.8rem]'
          />
        </form>
      </BottomSheet>

      <BottomSheet open={openSheet === 'long'} onClose={close} title='참석자 목록' size='large'>
        <ul className='flex flex-col gap-[1.6rem]'>
          {Array.from({ length: 30 }, (_, index) => (
            <li key={index} className='body-md-14'>
              참석자 {index + 1}
            </li>
          ))}
        </ul>
      </BottomSheet>

      <BottomSheet
        open={openSheet === 'locked'}
        onClose={close}
        title='약관 동의'
        dismissible={false}
        footer={
          <PrimaryButton className='w-full' onClick={close}>
            동의하고 닫기
          </PrimaryButton>
        }
      >
        <p className='body-sb-16'>버튼을 눌러야만 닫혀요.</p>
      </BottomSheet>

      <BottomSheet
        open={openSheet === 'nested'}
        onClose={close}
        title='초대장 옵션'
        footer={
          <PrimaryButton className='w-full' onClick={() => setIsChildOpen(true)}>
            하위 시트 열기
          </PrimaryButton>
        }
      >
        <p className='body-sb-16'>부모 시트예요.</p>
        <BottomSheet open={isChildOpen} onClose={() => setIsChildOpen(false)} title='하위 옵션'>
          <p className='body-sb-16'>자식 시트예요. 닫으면 부모 시트로 포커스가 돌아가요.</p>
        </BottomSheet>
      </BottomSheet>
    </main>
  );
}

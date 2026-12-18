'use client';

import { useId } from 'react';

import { useAuth, type User } from '@/entities/user';
import {
  Footer,
  FooterButton,
  Header,
  HeaderBackButton,
  HeaderLogo,
  InfoFieldInput,
  PageTitle,
  Popup,
  PopupButton,
} from '@/shared/ui';

import {
  EMAIL_MAX_LENGTH,
  NICKNAME_MAX_LENGTH,
  SETTLEMENT_INFO_MAX_LENGTH,
} from '../model/profileForm';
import { useProfileEdit } from '../model/useProfileEdit';
import { ProfileContent } from './ProfileContent';

// 5-3-2 프로필 수정. 회원 전용 layout(MemberGuard)이 회원일 때만 그리므로 user가 있습니다.
export const MyPageEditView = () => {
  const { user } = useAuth();
  if (!user) return null;
  return <ProfileEditForm user={user} />;
};

interface ProfileEditFormProps {
  user: User;
}

const ProfileEditForm = ({ user }: ProfileEditFormProps) => {
  const formId = useId();
  const {
    values,
    invalidField,
    isPending,
    canSubmit,
    isLeaveConfirmOpen,
    handleChange,
    handleSubmit,
    handleBack,
    handleLeaveConfirm,
    handleLeaveCancel,
  } = useProfileEdit(user);

  return (
    <>
      {/* 저장 전 이탈을 막기 위해 로고는 누를 수 없게 둡니다. */}
      <Header left={<HeaderBackButton onClick={handleBack} />} center={<HeaderLogo disabled />} />
      {/* 제목·본문·하단 영역 사이를 모두 3rem 띄웁니다. */}
      <main className='flex flex-1 flex-col gap-[3rem]'>
        <PageTitle className='mt-[2rem]'>프로필 설정</PageTitle>
        <form
          id={formId}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit();
          }}
        >
          <ProfileContent>
            <InfoFieldInput
              label='이름'
              required
              maxLength={NICKNAME_MAX_LENGTH}
              autoComplete='nickname'
              value={values.nickname}
              invalid={invalidField === 'nickname'}
              disabled={isPending}
              onChange={(event) => handleChange('nickname', event.target.value)}
              onClear={() => handleChange('nickname', '')}
            />
            <InfoFieldInput
              label='이메일'
              type='email'
              maxLength={EMAIL_MAX_LENGTH}
              autoComplete='email'
              value={values.email}
              invalid={invalidField === 'email'}
              disabled={isPending}
              onChange={(event) => handleChange('email', event.target.value)}
              onClear={() => handleChange('email', '')}
            />
            <InfoFieldInput
              label='정산정보'
              maxLength={SETTLEMENT_INFO_MAX_LENGTH}
              value={values.settlementInfo}
              invalid={invalidField === 'settlementInfo'}
              disabled={isPending}
              onChange={(event) => handleChange('settlementInfo', event.target.value)}
              onClear={() => handleChange('settlementInfo', '')}
            />
          </ProfileContent>
        </form>
        <Footer>
          <FooterButton type='submit' form={formId} disabled={!canSubmit}>
            완료
          </FooterButton>
        </Footer>
      </main>
      <Popup
        open={isLeaveConfirmOpen}
        onClose={handleLeaveCancel}
        title='수정을 그만둘까요?'
        description='지금 나가면 변경한 내용이 저장되지 않아요.'
        actions={
          <>
            <PopupButton onClick={handleLeaveCancel}>계속 수정</PopupButton>
            <PopupButton onClick={handleLeaveConfirm}>나가기</PopupButton>
          </>
        }
      />
    </>
  );
};

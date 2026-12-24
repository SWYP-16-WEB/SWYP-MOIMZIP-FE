'use client';

import Image from 'next/image';

import { EVENT_TYPE_META, InvitationCard } from '@/entities/event';
import {
  CopyField,
  Envelope,
  Footer,
  FooterButtonGroup,
  FooterGroupButton,
  PageTitle,
  TextButton,
} from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

import { useCreateShare } from '../model/useCreateShare';
import { HostCodeDescription, HostCodeNotice } from './HostCodeNotice';

export const CreateShareView = () => {
  const {
    result,
    invitation,
    url,
    isLoading,
    disabled,
    canComplete,
    showAuthError,
    showResultError,
    handleRetryResult,
    handleCopyLink,
    handleCopyHostCode,
    handleShare,
    handleComplete,
    handleRecover,
    handleRetryAuth,
  } = useCreateShare();
  return (
    <main
      className='flex flex-1 flex-col pt-[5rem]'
      data-toast-raised={result?.hostCode ? '' : undefined}
    >
      <PageTitle>초대장이 완성되었어요</PageTitle>
      {isLoading ? (
        <p role='status' className='flex flex-1 items-center justify-center body-md-14'>
          초대장을 불러오고 있어요.
        </p>
      ) : !result ? (
        <div className='flex flex-1 flex-col items-center justify-center gap-[1.6rem]'>
          <p role='alert' className='text-center body-md-14'>
            {showResultError ? (
              '작성 내용을 불러오지 못했어요. 저장 공간을 확인한 뒤 다시 시도해주세요.'
            ) : (
              <>
                완성된 초대장을 찾을 수 없어요.
                <br />
                초대장 확인 화면에서 다시 진행해주세요.
              </>
            )}
          </p>
          {showResultError ? (
            <TextButton onClick={handleRetryResult}>다시 불러오기</TextButton>
          ) : null}
          <TextButton onClick={handleRecover}>초대장 확인으로</TextButton>
        </div>
      ) : (
        <>
          {result.hostCode ? <HostCodeDescription /> : null}
          <section aria-label='완성된 초대장' className='flex min-h-0 flex-1 flex-col'>
            {invitation ? (
              <Envelope
                size='small'
                className={cn(
                  'my-auto -translate-x-[0.513%]',
                  // 시안 배치: 4-1-3은 봉투가 안내 문구 아래 10px·관리 코드 칸 위 18px(390×740), 화면 높이가 844px 이상이면 15px·48px입니다.
                  // 4-1은 아이콘이 제목 아래 70px·링크 칸 위 63px입니다.
                  // 화면이 더 높으면 남는 공간을 위아래에 나눠 가운데에 둡니다.
                  result.hostCode
                    ? 'pt-[1rem] pb-[1.8rem] [@media(min-height:844px)]:pt-[1.5rem] [@media(min-height:844px)]:pb-[4.8rem]'
                    : 'pt-[7rem] pb-[6.3rem]',
                )}
                icon={
                  <Image
                    src={EVENT_TYPE_META[invitation.eventType].image}
                    alt={EVENT_TYPE_META[invitation.eventType].label}
                    sizes='(max-width: 550px) 28vw, 155px'
                    className='object-contain'
                  />
                }
              >
                <InvitationCard invitation={invitation} size='small' />
              </Envelope>
            ) : (
              <p role='status' className='my-auto py-[4rem] text-center body-md-14'>
                초대장 미리보기를 표시할 수 없어요.
                <br />
                {result.hostCode
                  ? '관리 코드는 아래에서 확인해주세요.'
                  : '공유 링크는 아래에서 확인해주세요.'}
              </p>
            )}
          </section>
          {/*
            하단 버튼 위에 복사 토스트(4.4rem)가 뜨므로, 6-1처럼 토스트 위아래 간격(1.5rem)까지 더해 7.4rem을 둡니다.
            4-1-3은 화면 높이가 844px보다 짧으면 토스트가 관리 코드 칸 위에 뜨므로(data-toast-raised) 1rem만 둡니다.
          */}
          <div
            className={cn(
              'flex shrink-0 flex-col gap-[1.5rem]',
              result.hostCode ? 'mb-[1rem] [@media(min-height:844px)]:mb-[7.4rem]' : 'mb-[7.4rem]',
            )}
          >
            {showResultError ? (
              <div className='text-center caption-rg-12'>
                <p role='alert'>
                  저장 공간에 접근하지 못했어요. 표시된 정보는 계속 복사할 수 있어요.
                </p>
                <TextButton onClick={handleRetryResult}>다시 불러오기</TextButton>
                <TextButton onClick={handleRecover}>초대장 확인으로</TextButton>
              </div>
            ) : null}
            {result.hostCode ? (
              <HostCodeNotice
                hostCode={result.hostCode}
                disabled={disabled}
                onCopy={handleCopyHostCode}
              />
            ) : (
              <CopyField
                value={url}
                label='초대장 링크'
                onCopy={handleCopyLink}
                disabled={disabled}
              />
            )}
            {showAuthError ? (
              <div className='text-center caption-rg-12'>
                <p role='alert'>로그인 상태를 확인하지 못했어요.</p>
                <TextButton onClick={handleRetryAuth}>다시 확인하기</TextButton>
              </div>
            ) : null}
          </div>
          <Footer>
            <FooterButtonGroup aria-label='초대장 공유 및 완료'>
              <FooterGroupButton type='button' disabled={disabled} onClick={handleShare}>
                공유하기
              </FooterGroupButton>
              <FooterGroupButton type='button' disabled={!canComplete} onClick={handleComplete}>
                완료
              </FooterGroupButton>
            </FooterButtonGroup>
          </Footer>
        </>
      )}
    </main>
  );
};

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
import { HostCodeNotice } from './HostCodeNotice';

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
    <main className='flex flex-1 flex-col pt-[5rem]'>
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
          <section aria-label='완성된 초대장' className='flex min-h-0 flex-1 flex-col'>
            {invitation ? (
              <Envelope
                size='small'
                className={cn(
                  'my-auto -translate-x-[0.513%]',
                  // 4-1-3 시안: 제목 아래 15px에 아이콘. 위에서 줄인 만큼 아래에 더해 가운데 정렬 위치를 유지합니다.
                  result.hostCode ? 'pt-[1.5rem] pb-[4.2rem]' : 'pt-[6.4rem] pb-[8.6rem]',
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
                  ? '공유 링크와 관리 코드는 아래에서 확인해주세요.'
                  : '공유 링크는 아래에서 확인해주세요.'}
              </p>
            )}
          </section>
          <div className='mb-[3rem] flex shrink-0 flex-col gap-[1.6rem]'>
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
            ) : null}
            <CopyField
              value={url}
              label='초대장 링크'
              onCopy={handleCopyLink}
              disabled={disabled}
            />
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

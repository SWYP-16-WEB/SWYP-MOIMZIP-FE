'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSyncExternalStore } from 'react';

import { EVENT_TYPE_META, type GuestInvitation, InvitationCard } from '@/entities/event';
import { getHomePath, useAuth } from '@/entities/user';
import { HomeLogo } from '@/features/auth';
import { Envelope, Footer, FooterButton, Header, IconButton, PageTitle } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

import { hasRsvpRecord, subscribeRsvpRecord } from '../model/rsvpRecord';
import { useInvitation } from '../model/useInvitation';
import { useTrackInvitationView } from '../model/useTrackInvitationView';
import { InvitationErrorView } from './InvitationErrorView';
import { RsvpForm } from './RsvpForm';

interface InvitationViewProps {
  shareCode: string;
}

const CLOSED_NOTICE =
  '초대장 응답 기간이 종료되었어요.\n행사 정보는 계속 확인할 수 있지만, 새로운 참석 응답은 제출할 수 없어요.';
const RESPONDED_NOTICE = '이미 응답을 완료한 초대장이에요.\n행사 정보는 계속 확인할 수 있어요.';

const getInvitationTypeName = ({ eventType, customEventType }: GuestInvitation) =>
  eventType === 'CUSTOM' && customEventType ? customEventType : EVENT_TYPE_META[eventType].label;

// 2-1 초대장 조회·응답. 상태 우선순위: 조회 중·조회 실패 → 오류·만료 → 응답 마감 → 이미 응답함 → 응답 가능
export const InvitationView = ({ shareCode }: InvitationViewProps) => {
  const router = useRouter();
  const { status } = useAuth();
  const { result, isFetching, refetch } = useInvitation(shareCode);
  // 서버 렌더링 중에는 기록을 알 수 없어(null) 하단 영역을 그리지 않고, 브라우저에서 확인한 뒤 그립니다.
  const hasResponded = useSyncExternalStore(
    subscribeRsvpRecord,
    () => hasRsvpRecord(shareCode),
    () => null,
  );
  useTrackInvitationView(result, hasResponded);

  if (result.status === 'error') return <InvitationErrorView />;
  if (result.status === 'loading' || result.status === 'load_error') {
    return (
      <>
        <Header center={<HomeLogo />} />
        <main className='flex flex-1 flex-col' aria-busy={isFetching}>
          {/* TODO: 기획·디자인 확정 후 로딩 안내와 조회 실패 문구·텍스트 재시도 버튼을 적용합니다. (초대장 수정 화면과 같은 임시 처리) */}
          <div className='flex flex-1 items-center justify-center'>
            {result.status === 'load_error' ? (
              <IconButton
                aria-label='초대장 다시 불러오기'
                variant='plain'
                icon={<span className='title-b-24'>↻</span>}
                disabled={isFetching}
                onClick={refetch}
              />
            ) : null}
          </div>
        </main>
      </>
    );
  }

  const { invitation } = result;
  const notice = invitation.rsvpOpen ? (hasResponded ? RESPONDED_NOTICE : null) : CLOSED_NOTICE;
  const showsForm = invitation.rsvpOpen && hasResponded === false;

  return (
    <>
      <Header center={<HomeLogo />} />
      {/*
        블록 사이 간격: 응답 폼은 1.5rem, 응답 종료·기응답 안내는 아이콘이 수정 이력 아래 2.9rem에 옵니다. (740px 시안 2-1-2: 수정 이력 100~118, 아이콘 147)
        안내 상태는 수정 이력 아래 여백(0.5rem)을 뺀 2.4rem을 두고, 안내 문구와 버튼 사이는 Footer에서 3rem 띄웁니다.
      */}
      <main className={cn('flex flex-1 flex-col', notice ? 'gap-[2.4rem]' : 'gap-[1.5rem]')}>
        <div>
          <PageTitle>{getInvitationTypeName(invitation)}에 초대합니다</PageTitle>
          {/*
            수정 이력은 카드 안이 아니라 제목 바로 아래(아이콘 위)에 표시합니다. 자리는 항상 비워 두어 봉투 위치를 고정합니다.
            시안의 제목 영역은 수정 이력 아래 0.5rem까지입니다. (6-1과 같은 위치·색)
          */}
          <p className='-mt-[0.5rem] mb-[0.5rem] h-[1.8rem] text-center caption-rg-12 text-text-white'>
            {invitation.edited ? '수정됨' : null}
          </p>
        </div>
        <Envelope
          size='small'
          scrollable
          icon={
            <Image
              src={EVENT_TYPE_META[invitation.eventType].image}
              alt=''
              sizes='110px'
              className='size-full object-contain'
            />
          }
        >
          <InvitationCard invitation={{ ...invitation, edited: false }} size='small' />
        </Envelope>

        {showsForm ? <RsvpForm shareCode={shareCode} /> : null}
        {notice ? (
          <Footer className='gap-[3rem]'>
            <p className='text-center caption-rg-12 break-keep whitespace-pre-line text-text-white'>
              {notice}
            </p>
            {/* 로그인 확인 전(loading)에는 목적지를 몰라 누를 수 없게 둡니다. */}
            <FooterButton
              disabled={status === 'loading'}
              onClick={() => router.replace(getHomePath(status))}
            >
              완료
            </FooterButton>
          </Footer>
        ) : null}
      </main>
    </>
  );
};

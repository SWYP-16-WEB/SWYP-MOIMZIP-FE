'use client';

import { useRouter } from 'next/navigation';

import { getHomePath, useAuth } from '@/entities/user';
import { HomeLogo } from '@/features/auth';
import { CompleteIcon } from '@/shared/assets';
import { Footer, FooterButton, Header, ResultMessage } from '@/shared/ui';

// 2-2 응답 완료. 참석 응답 제출(API-07 201)에 성공하면 들어옵니다.
// 창 닫기는 모바일 웹에서 막혀 있어 쓰지 않고, [완료]로 권한별 홈(비회원 1-1, 회원 5-1)에 보냅니다.
export const InvitationDoneView = () => {
  const router = useRouter();
  const { status } = useAuth();

  return (
    <>
      <Header center={<HomeLogo />} />
      <main className='flex flex-1 flex-col'>
        <ResultMessage
          icon={<CompleteIcon className='pop-in' />}
          title='응답을 보냈어요'
          description={'응답해주셔서 감사합니다.\n입력하신 사항이 호스트에게 전달되었어요!'}
        />
        <Footer>
          {/* 로그인 여부를 확인하기 전에는 목적지를 몰라 누를 수 없게 둡니다. */}
          <FooterButton
            disabled={status === 'loading'}
            onClick={() => router.push(getHomePath(status))}
          >
            완료
          </FooterButton>
        </Footer>
      </main>
    </>
  );
};

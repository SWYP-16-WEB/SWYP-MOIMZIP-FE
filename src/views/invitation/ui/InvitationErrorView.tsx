'use client';

import { useRouter } from 'next/navigation';

import { getHomePath, useAuth } from '@/entities/user';
import { HomeLogo } from '@/features/auth';
import { Footer, FooterButton, Header, ResultMessage } from '@/shared/ui';

export const InvitationErrorView = () => {
  const router = useRouter();
  const { status } = useAuth();

  return (
    <div className='screen-bg-plain flex flex-1 flex-col'>
      <Header center={<HomeLogo />} />
      <main className='flex flex-1 flex-col'>
        <ResultMessage
          title='페이지를 확인할 수 없습니다.'
          description={
            '초대장 링크가 올바르지 않거나 유효기간이 만료되었어요.\n링크를 다시 확인하거나 초대한 사람에게 문의해 주세요.'
          }
        />
        <Footer>
          <FooterButton
            disabled={status === 'loading'}
            onClick={() => router.replace(getHomePath(status))}
          >
            완료
          </FooterButton>
        </Footer>
      </main>
    </div>
  );
};

'use client';

import { useRouter } from 'next/navigation';

import { ROUTES } from '@/shared/config/routes';
import { Footer, FooterButton, Header, HeaderBackButton, ResultMessage } from '@/shared/ui';

interface EventDetailFallbackProps {
  // 없으면 불러오는 중입니다.
  error?: {
    isRetrying: boolean;
    onRetry: () => void;
  };
}

// 상세(API-09)를 불러오는 중이거나 다시 불러와야 할 때의 화면. 6-1·1-3 모두 [<]는 5-2로 돌아갑니다.
export const EventDetailFallback = ({ error }: EventDetailFallbackProps) => {
  const router = useRouter();
  return (
    <>
      <Header left={<HeaderBackButton onClick={() => router.push(ROUTES.myEvents)} />} />
      <main className='flex flex-1 flex-col' aria-busy={error ? error.isRetrying : true}>
        {error ? (
          <>
            <ResultMessage
              role='alert'
              title={'이벤트를 불러오지 못했어요.\n잠시 후 다시 시도해 주세요.'}
            />
            <Footer>
              <FooterButton disabled={error.isRetrying} onClick={error.onRetry}>
                다시 불러오기
              </FooterButton>
            </Footer>
          </>
        ) : (
          <p role='status' className='sr-only'>
            이벤트를 불러오는 중이에요.
          </p>
        )}
      </main>
    </>
  );
};

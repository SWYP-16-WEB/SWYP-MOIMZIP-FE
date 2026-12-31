import '@/styles/globals.css';

import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import Script from 'next/script';
import { Suspense } from 'react';

import {
  GA_MEASUREMENT_ID,
  GA_SCRIPT_URL,
  GTAG_INIT_SCRIPT,
  PageViewTracker,
} from '@/shared/analytics';
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_OPEN_GRAPH,
  SITE_TWITTER,
} from '@/shared/config/siteMetadata';
import { KAKAO_JAVASCRIPT_KEY, KAKAO_SDK_URL } from '@/shared/sdk/kakao';
import { ToastViewport } from '@/shared/ui';

import { JotaiProvider } from './providers/JotaiProvider';
import { QueryProvider } from './providers/QueryProvider';

const pretendard = localFont({
  src: '../shared/assets/fonts/PretendardVariable.woff2',
  variable: '--font-pretendard',
  weight: '45 920',
  style: 'normal',
  display: 'swap',
});

// 아이폰에서 16px보다 작은 입력칸을 누를 때 화면이 확대되지 않도록 최대 배율을 1로 고정합니다.
// 손가락으로 확대하는 것도 함께 막히므로, 글자 크기가 작은 화면은 디자인에서 읽기 쉬운지 함께 확인합니다.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

// 파비콘·공유 이미지는 public/images에 두고 경로를 직접 연결합니다.
// SVG 파비콘을 못 쓰는 브라우저(Safari 등)를 위해 PNG를 함께 두고, iOS 홈 화면 아이콘은 180px PNG를 씁니다.
export const metadata: Metadata = {
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  icons: {
    icon: [
      { url: '/images/favicon.svg', type: 'image/svg+xml' },
      { url: '/images/favicon.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/images/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: SITE_OPEN_GRAPH,
  twitter: SITE_TWITTER,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang='ko' className={pretendard.variable}>
      <body>
        {/* 화면에서 보내는 이벤트보다 page_view가 먼저 나가도록 화면보다 앞에 둡니다. */}
        {GA_MEASUREMENT_ID ? (
          <Suspense fallback={null}>
            <PageViewTracker />
          </Suspense>
        ) : null}
        <JotaiProvider>
          <QueryProvider>
            {/*
            전 화면 공통 레이아웃: 가운데 최대 너비 45rem 열 안에서만 스크롤합니다. (데스크톱에서도 모바일 폭으로 표시)
            스크롤 영역에 좌우 2rem 여백만 둡니다. 위·아래 여백은 없고, 하단 버튼·탭바 아래 2rem은 각 화면(공용 레이아웃)이 둡니다. 페이지는 flex-1로 남은 높이를 채웁니다.
            바텀시트 스크롤 잠금은 data-app-scroll 영역을 함께 잠급니다.
          */}
            <div className='mx-auto h-dvh w-full max-w-app'>
              <div
                data-app-scroll
                className='scrollbar-hide h-full overflow-y-auto overscroll-contain'
              >
                <div className='flex min-h-full flex-col px-[2rem]'>{children}</div>
              </div>
            </div>
          </QueryProvider>
          <ToastViewport />
        </JotaiProvider>
        {KAKAO_JAVASCRIPT_KEY ? <Script src={KAKAO_SDK_URL} strategy='afterInteractive' /> : null}
        {/*
          GA4: 측정 ID가 있는 배포(운영)에서만 불러옵니다. 초기화 코드는 화면의 이벤트 전송보다 먼저 실행되도록 beforeInteractive로 넣습니다.
          첫 진입 page_view는 태그가 자동으로, 이후 경로 이동은 PageViewTracker가 보냅니다.
        */}
        {GA_MEASUREMENT_ID ? (
          <>
            <Script id='gtag-init' strategy='beforeInteractive'>
              {GTAG_INIT_SCRIPT}
            </Script>
            <Script src={GA_SCRIPT_URL} strategy='afterInteractive' />
          </>
        ) : null}
      </body>
    </html>
  );
}

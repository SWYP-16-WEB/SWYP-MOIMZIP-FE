import '@/styles/globals.css';

import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import Script from 'next/script';

import { GA_MEASUREMENT_ID, GA_SCRIPT_URL, GTAG_INIT_SCRIPT } from '@/shared/analytics';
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
const SITE_DESCRIPTION =
  '모임 컨셉 기획부터 초대장 배포, 참석자 취합, AI 준비물 체크리스트까지 하나로 끝내는 올인원 플래너';

const OG_IMAGE = {
  url: '/images/og-image.png',
  width: 1200,
  height: 630,
  alt: '모임Zip 대표 이미지',
};

export const metadata: Metadata = {
  title: '모임Zip',
  description: SITE_DESCRIPTION,
  icons: {
    icon: [
      { url: '/images/favicon.svg', type: 'image/svg+xml' },
      { url: '/images/favicon.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/images/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: '모임Zip',
    description: SITE_DESCRIPTION,
    siteName: '모임Zip',
    locale: 'ko_KR',
    type: 'website',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: '모임Zip',
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang='ko' className={pretendard.variable}>
      <body>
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
          페이지 이동은 App Router가 주소(history)를 바꿀 때 GA4 향상된 측정이 page_view로 수집합니다.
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

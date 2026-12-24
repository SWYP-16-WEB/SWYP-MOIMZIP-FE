import type { NextConfig } from 'next';
import { HTML_LIMITED_BOT_UA_RE } from 'next/dist/shared/lib/router/utils/html-bots';

const BACKEND_URL = process.env.BACKEND_URL?.trim().replace(/\/+$/, '');

const nextConfig: NextConfig = {
  /* config options here */
  // GA4 debug_mode 판단용 배포 환경(production·preview, 로컬은 빈 값)을 브라우저 코드에 넣습니다. (shared/analytics/gtag.ts)
  env: {
    NEXT_PUBLIC_VERCEL_ENV: process.env.VERCEL_ENV ?? '',
    // rewrites와 같은 빌드 시점의 목적지를 검사하고 주소 자체는 번들에 넣지 않습니다.
    API_REWRITE_IS_HTTPS: String(
      !!BACKEND_URL && URL.canParse(BACKEND_URL) && new URL(BACKEND_URL).protocol === 'https:',
    ),
  },
  // 카카오 프로필 사진(API-12 profileImageUrl)을 next/image로 불러옵니다. 그 외 외부 주소는 막습니다.
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '*.kakaocdn.net', port: '', search: '' }],
  },
  // 카카오톡 링크 미리보기(kakaotalk-scrap)도 OG를 <head>에서 읽도록 추가합니다. 지정하면 Next 기본 목록이 대체되므로 함께 넣습니다.
  htmlLimitedBots: new RegExp(`${HTML_LIMITED_BOT_UA_RE.source}|kakaotalk-scrap`, 'i'),
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  rewrites: async () => {
    // 배포 환경에서 빠지면 모든 API가 404가 되므로 빌드를 멈춥니다. CI 검사용 빌드는 값 없이 통과시킵니다.
    if (!BACKEND_URL) {
      if (process.env.VERCEL) {
        throw new Error('BACKEND_URL을 설정해주세요.');
      }

      return [];
    }

    return [
      {
        source: '/api/:path*',
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;

import type { NextConfig } from 'next';

const BACKEND_URL = process.env.BACKEND_URL?.trim().replace(/\/+$/, '');

const nextConfig: NextConfig = {
  /* config options here */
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

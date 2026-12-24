import { isIP } from 'node:net';
import { type NextRequest, NextResponse } from 'next/server';

const CLIENT_IP_HEADER = 'X-Moimzip-Client-IP';
const PROXY_SECRET_HEADER = 'X-Moimzip-Proxy-Secret';

export const proxy = (request: NextRequest) => {
  const headers = new Headers(request.headers);
  // 서버 설정이나 IP가 없어도 클라이언트가 보낸 값은 백엔드에 넘기지 않습니다.
  headers.delete(CLIENT_IP_HEADER);
  headers.delete(PROXY_SECRET_HEADER);

  const secret = process.env.PROXY_SECRET?.trim();
  const ip = headers.get('x-vercel-forwarded-for')?.trim();
  const isDeployment = process.env.VERCEL === '1' && process.env.VERCEL_ENV !== 'development';

  if (isDeployment && process.env.API_REWRITE_IS_HTTPS === 'true' && secret && ip && isIP(ip)) {
    headers.set(CLIENT_IP_HEADER, ip);
    headers.set(PROXY_SECRET_HEADER, secret);
  }

  return NextResponse.next({ request: { headers } });
};

export const config = {
  matcher: '/api/:path*',
};

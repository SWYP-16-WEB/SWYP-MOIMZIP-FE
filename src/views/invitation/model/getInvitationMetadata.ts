import type { Metadata } from 'next';

import { getInvitation } from '@/entities/event';
import { SITE_OPEN_GRAPH, SITE_TWITTER } from '@/shared/config/siteMetadata';

// 응답이 늦어도 카카오톡 등이 카드를 만들 수 있도록 기다리는 시간을 제한합니다.
const REQUEST_TIMEOUT = 3000;

// 초대장 링크를 공유했을 때 보이는 카드(OG)를 모임 제목과 대표 사진으로 만듭니다. (서버에서만 호출)
// 없는 초대장·만료·조회 실패면 빈 값을 돌려줘 루트 레이아웃의 공통 OG를 그대로 씁니다.
export const getInvitationMetadata = async (shareCode: string): Promise<Metadata> => {
  // 서버에서는 rewrites를 거치는 상대 경로(/api)를 쓸 수 없어 백엔드 주소로 직접 요청합니다.
  const backendUrl = process.env.BACKEND_URL?.trim().replace(/\/+$/, '');
  if (!backendUrl) return {};

  try {
    const { title, photoUrl } = await getInvitation(shareCode, {
      baseURL: `${backendUrl}/api`,
      timeout: REQUEST_TIMEOUT,
    });
    if (!title) return {};

    // openGraph·twitter는 레이아웃 값과 합쳐지지 않고 통째로 바뀌므로 공통 값을 함께 넣습니다.
    const card = { title, ...(photoUrl ? { images: [{ url: photoUrl, alt: title }] } : {}) };
    return {
      openGraph: { ...SITE_OPEN_GRAPH, ...card },
      twitter: { ...SITE_TWITTER, ...card },
    };
  } catch {
    return {};
  }
};

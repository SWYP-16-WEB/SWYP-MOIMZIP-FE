// 사이트 공통 메타데이터. 루트 레이아웃과, 화면별로 OG를 바꾸는 페이지가 함께 씁니다.
export const SITE_NAME = '모임Zip';

export const SITE_DESCRIPTION =
  '모임 컨셉 기획부터 초대장 배포, 참석자 취합, AI 준비물 체크리스트까지 하나로 끝내는 올인원 플래너';

const SITE_OG_IMAGE = {
  url: '/images/og-image.png',
  width: 1200,
  height: 630,
  alt: '모임Zip 대표 이미지',
};

export const SITE_OPEN_GRAPH = {
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  siteName: SITE_NAME,
  locale: 'ko_KR',
  type: 'website' as const,
  images: [SITE_OG_IMAGE],
};

export const SITE_TWITTER = {
  card: 'summary_large_image' as const,
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  images: [SITE_OG_IMAGE],
};

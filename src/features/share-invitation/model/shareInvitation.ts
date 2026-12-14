import { type KakaoFeedMessage, sendKakaoFeed } from '@/shared/sdk/kakao';

export interface InvitationShareData {
  url: string;
  title: string;
  photoUrl?: string | null;
}

export type InvitationShareOutcome = 'shared' | 'copied' | 'failed';

// 카카오 서버가 읽을 수 있는 원격 사진만 사용합니다. 임시 blob·data URL은 기본 OG 이미지로 대체합니다.
export const createInvitationShareMessage = ({
  url,
  title,
  photoUrl,
}: InvitationShareData): KakaoFeedMessage => {
  const link = new URL(url);
  if (link.protocol !== 'https:' && link.protocol !== 'http:') throw new Error('Invalid share URL');
  let imageUrl = new URL('/images/og-image.png', link.origin).href;
  if (photoUrl) {
    try {
      const photo = new URL(photoUrl, photoUrl.startsWith('/') ? link.origin : undefined);
      if (photo.protocol === 'https:' || photo.protocol === 'http:') imageUrl = photo.href;
    } catch {
      // 유효하지 않은 사진 주소도 기본 OG 이미지로 공유합니다.
    }
  }
  return {
    objectType: 'feed',
    content: { title, imageUrl, link: { mobileWebUrl: link.href, webUrl: link.href } },
  };
};

// shared는 SDK 호출만, feature는 초대장 공유 메시지 구성을 담당합니다.
// SDK 호출 완료는 전송 완료가 아닙니다. 공유 취소·수신 여부를 성공 토스트로 알리지 않습니다.
export const shareInvitation = async (
  data: InvitationShareData,
): Promise<InvitationShareOutcome> => {
  try {
    sendKakaoFeed(createInvitationShareMessage(data));
    return 'shared';
  } catch {
    return 'failed';
  }
};

import { copyText } from '@/shared/utils/copyText';

export interface InvitationShareData {
  url: string;
  title: string;
}

export type InvitationShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

// 퍼블리싱에서는 브라우저 공유를 사용합니다. 카카오 SDK·공유 이벤트 측정은 연동 단계에서 연결합니다.
export const shareInvitation = async (
  data: InvitationShareData,
): Promise<InvitationShareOutcome> => {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.share &&
      (!navigator.canShare || navigator.canShare(data))
    ) {
      await navigator.share(data);
      return 'shared';
    }
    return (await copyText(data.url)) ? 'copied' : 'failed';
  } catch (error) {
    return error instanceof Error && error.name === 'AbortError' ? 'cancelled' : 'failed';
  }
};

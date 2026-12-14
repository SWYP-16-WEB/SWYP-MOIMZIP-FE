'use client';

import { useEffect, useRef, useState } from 'react';

import { type GaEventParams, trackEvent } from '@/shared/analytics';
import { useToast } from '@/shared/ui';
import { copyText } from '@/shared/utils/copyText';

import {
  type InvitationShareData,
  type InvitationShareOutcome,
  shareInvitation,
} from './shareInvitation';

interface UseShareInvitationOptions extends InvitationShareData {
  hostCode?: string | null;
  screenName: GaEventParams['share_invitation']['screen_name'];
  userType?: GaEventParams['share_invitation']['user_type'];
}

export const useShareInvitation = ({
  url,
  title,
  photoUrl,
  hostCode,
  screenName,
  userType,
}: UseShareInvitationOptions) => {
  const { showToast } = useToast();
  const activeRef = useRef(false);
  const pendingRef = useRef(false);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
    };
  }, []);

  const runAction = async (
    action: () => Promise<InvitationShareOutcome>,
    {
      shareMethod,
      copyMessage = '링크가 복사되었습니다',
      failureMessage = '공유하지 못했어요. 다시 시도해주세요.',
    }: {
      shareMethod?: GaEventParams['share_invitation']['share_method'];
      copyMessage?: string;
      failureMessage?: string;
    } = {},
  ) => {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setIsPending(true);
    // 명세는 클릭 시점 측정입니다. 성공·실패·취소 횟수로 해석하지 않습니다.
    if (shareMethod && userType) {
      try {
        trackEvent('share_invitation', {
          share_method: shareMethod,
          screen_name: screenName,
          user_type: userType,
        });
      } catch {
        // 분석 도구의 오류가 복사·공유 동작을 막지 않게 합니다.
      }
    }
    try {
      const outcome = await action();
      if (!activeRef.current) return;
      if (outcome === 'copied') showToast(copyMessage);
      else if (outcome === 'failed') showToast(failureMessage);
    } catch {
      if (activeRef.current) showToast(failureMessage);
    } finally {
      pendingRef.current = false;
      if (activeRef.current) setIsPending(false);
    }
  };

  const handleCopyLink = () => {
    if (!url) return;
    void runAction(async () => ((await copyText(url)) ? 'copied' : 'failed'), {
      shareMethod: 'copy_link',
      failureMessage: '링크를 복사하지 못했어요. 다시 시도해주세요.',
    });
  };
  const handleCopyHostCode = () => {
    if (!hostCode) return;
    void runAction(async () => ((await copyText(hostCode)) ? 'copied' : 'failed'), {
      copyMessage: '관리 코드가 복사되었어요.',
      failureMessage: '관리 코드를 복사하지 못했어요. 다시 시도해주세요.',
    });
  };
  const handleShare = () => {
    if (!url) return;
    void runAction(() => shareInvitation({ url, title, photoUrl }), { shareMethod: 'kakao_share' });
  };

  return { isPending, handleCopyLink, handleCopyHostCode, handleShare };
};

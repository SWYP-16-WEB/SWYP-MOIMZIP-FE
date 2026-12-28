'use client';

import { useEffect, useRef, useState } from 'react';

import { type GaEventParams, trackEvent } from '@/shared/analytics';
import { useToast } from '@/shared/ui';
import { copyText } from '@/shared/utils/copyText';

import {
  canShareNatively,
  type InvitationShareData,
  type InvitationShareOutcome,
  shareInvitation,
  shareInvitationNatively,
} from './shareInvitation';

interface UseShareInvitationOptions extends InvitationShareData {
  hostCode?: string | null;
  // [공유하기]가 여는 화면입니다. 4-1·6-1은 OS 기본 공유(native)를 씁니다. 카카오톡 공유(kakao)는 지금 쓰는 화면이 없습니다.
  shareTarget?: 'kakao' | 'native';
  screenName: GaEventParams['share_invitation']['screen_name'];
  userType?: GaEventParams['share_invitation']['user_type'];
}

export const useShareInvitation = ({
  url,
  title,
  photoUrl,
  hostCode,
  shareTarget = 'kakao',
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
      actionType,
      copyMessage = screenName === '4-1' ? '링크가 복사되었어요.' : '링크가 복사되었습니다',
      failureMessage = '공유하지 못했어요. 다시 시도해주세요.',
    }: {
      actionType?: GaEventParams['share_invitation']['share_method'] | 'copy_host_code';
      copyMessage?: string;
      failureMessage?: string;
    } = {},
  ) => {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setIsPending(true);
    // 명세는 클릭 시점 측정입니다. 성공·실패·취소 횟수로 해석하지 않습니다.
    if (actionType === 'copy_host_code') {
      // 생성 결과에 관리 코드가 있는 초대장은 라이트 호스트가 만든 초대장입니다.
      if (screenName === '4-1') trackEvent('copy_host_code', { user_type: 'light' });
    } else if (actionType && userType) {
      trackEvent('share_invitation', {
        share_method: actionType,
        screen_name: screenName,
        user_type: userType,
      });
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
      actionType: 'copy_link',
      failureMessage: '링크를 복사하지 못했어요. 다시 시도해주세요.',
    });
  };
  const handleCopyHostCode = () => {
    if (!hostCode) return;
    void runAction(async () => ((await copyText(hostCode)) ? 'copied' : 'failed'), {
      actionType: 'copy_host_code',
      copyMessage: '관리 코드가 복사되었어요.',
      failureMessage: '관리 코드를 복사하지 못했어요. 다시 시도해주세요.',
    });
  };
  const handleShare = () => {
    if (!url) return;
    if (shareTarget === 'native') {
      // GA4: OS 공유 화면을 열 수 있으면 web_share, 지원하지 않아 링크 복사로 넘어가면 copy_link입니다.
      const actionType = canShareNatively({ url, title }) ? 'web_share' : 'copy_link';
      void runAction(() => shareInvitationNatively({ url, title }), { actionType });
      return;
    }
    void runAction(() => shareInvitation({ url, title, photoUrl }), { actionType: 'kakao_share' });
  };

  return { isPending, handleCopyLink, handleCopyHostCode, handleShare };
};

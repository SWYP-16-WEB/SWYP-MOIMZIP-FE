'use client';

import { useEffect, useRef, useState } from 'react';

import { useToast } from '@/shared/ui';
import { copyText } from '@/shared/utils/copyText';

import {
  type InvitationShareData,
  type InvitationShareOutcome,
  shareInvitation,
} from './shareInvitation';

interface UseShareInvitationOptions extends InvitationShareData {
  hostCode?: string | null;
}

export const useShareInvitation = ({ url, title, hostCode }: UseShareInvitationOptions) => {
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
      copyMessage = '링크가 복사되었어요.',
      failureMessage = '공유하지 못했어요. 다시 시도해주세요.',
    } = {},
  ) => {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setIsPending(true);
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
    void runAction(() => shareInvitation({ url, title }));
  };

  return { isPending, handleCopyLink, handleCopyHostCode, handleShare };
};

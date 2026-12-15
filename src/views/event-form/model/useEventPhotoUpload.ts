'use client';

import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { uploadEventPhoto } from '@/entities/event';
import { isApiError } from '@/shared/api/apiError';
import { useToast } from '@/shared/ui';

// 생성·수정 모두 선택 직후 업로드합니다. 마지막 선택의 성공값만 화면에 반영합니다.
export const useEventPhotoUpload = () => {
  const active = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const { showToast } = useToast();
  const mutation = useMutation({
    mutationFn: ({ file, signal }: { file: File; signal: AbortSignal }) =>
      uploadEventPhoto(file, signal),
    retry: false,
    gcTime: 0,
  });

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      controller.current?.abort();
    };
  }, []);

  const upload = async (file: File) => {
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    try {
      const photo = await mutation.mutateAsync({ file, signal: request.signal });
      return active.current && !request.signal.aborted && controller.current === request
        ? photo
        : null;
    } catch (error) {
      if (!active.current || request.signal.aborted || controller.current !== request) return null;
      if (
        isApiError(error) &&
        ['FILE_TOO_LARGE', 'UNSUPPORTED_FILE_TYPE'].includes(error.code ?? '')
      ) {
        showToast('JPG, JPEG, PNG, WEBP 형식의 5MB 이하 사진만 업로드할 수 있어요.');
      }
      // 미확정 실패 문구는 추가하지 않습니다. 기존 사진을 유지하고 같은 파일을 다시 선택할 수 있습니다.
      return null;
    }
  };

  return {
    upload,
    isPending: mutation.isPending,
    isError: mutation.isError,
    reset: mutation.reset,
    cancel: () => controller.current?.abort(),
  };
};

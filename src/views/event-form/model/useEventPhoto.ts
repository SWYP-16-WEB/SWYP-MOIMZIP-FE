'use client';

import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

import { type UploadedEventPhoto, uploadEventPhoto } from '@/entities/event';
import { isApiError } from '@/shared/api/apiError';
import { useToast } from '@/shared/ui';

import { getPhotoError } from './photoValidation';

export type EventPhotoStatus = 'idle' | 'uploading' | 'error';

interface UseEventPhotoOptions {
  hasPhoto: boolean;
  onUploaded: (photo: UploadedEventPhoto) => void;
  onRemove: () => void;
}

// 생성·수정 공용 대표 사진의 검증·API-19 업로드·토스트·메뉴 상태를 관리합니다.
export const useEventPhoto = ({ hasPhoto, onUploaded, onRemove }: UseEventPhotoOptions) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const controller = useRef<AbortController | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { showToast } = useToast();
  const mutation = useMutation({
    mutationFn: ({ file, signal }: { file: File; signal: AbortSignal }) =>
      uploadEventPhoto(file, signal),
    retry: false,
    gcTime: 0,
  });

  // 화면을 벗어나면 진행 중인 업로드를 취소합니다. mutate 콜백도 언마운트 뒤에는 실행되지 않습니다.
  useEffect(() => () => controller.current?.abort(), []);

  const status: EventPhotoStatus = mutation.isPending
    ? 'uploading'
    : mutation.isError
      ? 'error'
      : 'idle';

  const handleSelect = (file: File | undefined) => {
    if (!file) return;
    const error = getPhotoError(file);
    if (error) {
      showToast(error);
      return;
    }
    setMenuOpen(false);
    const request = new AbortController();
    controller.current = request;
    mutation.mutate(
      { file, signal: request.signal },
      {
        onSuccess: (photo) => {
          if (request.signal.aborted) return;
          onUploaded(photo);
          showToast('사진이 첨부되었어요.');
        },
        onError: (uploadError) => {
          if (request.signal.aborted) return;
          // 미확정 실패 문구는 추가하지 않습니다. 기존 사진을 유지하고 같은 파일을 다시 선택할 수 있습니다.
          if (
            isApiError(uploadError) &&
            ['FILE_TOO_LARGE', 'UNSUPPORTED_FILE_TYPE'].includes(uploadError.code ?? '')
          )
            showToast('JPG, JPEG, PNG, WEBP 형식의 5MB 이하 사진만 업로드할 수 있어요.');
        },
      },
    );
  };

  const handleRemove = () => {
    mutation.reset();
    onRemove();
    setMenuOpen(false);
    showToast('사진이 삭제되었어요.');
  };

  return {
    inputRef,
    hasPhoto,
    status,
    isUploading: status === 'uploading',
    menuOpen,
    closeMenu: () => setMenuOpen(false),
    openPicker: () => {
      setMenuOpen(false);
      inputRef.current?.click();
    },
    handlePhotoClick: () =>
      hasPhoto ? setMenuOpen((current) => !current) : inputRef.current?.click(),
    handleSelect,
    handleRemove,
    cancel: () => controller.current?.abort(),
  };
};

export type EventPhoto = ReturnType<typeof useEventPhoto>;

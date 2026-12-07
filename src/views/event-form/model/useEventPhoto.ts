'use client';

import { useEffect, useRef, useState } from 'react';

import { useToast } from '@/shared/ui';

import { getPhotoError } from './photoValidation';

export const useEventPhoto = (savedPhotoUrl: string | null, onRemove: () => void) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { showToast } = useToast();

  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo.url);
    },
    [photo],
  );

  const handleSelect = (file: File | undefined) => {
    if (!file) return;
    const error = getPhotoError(file);
    if (error) {
      showToast(error);
      return;
    }
    // 기존 원격 사진을 새 미리보기로 바꿨다면 이전 사진이 다음 화면에서 되살아나지 않게 합니다.
    onRemove();
    setPhoto({ file, url: URL.createObjectURL(file) });
    setMenuOpen(false);
    showToast('사진이 첨부되었어요.');
  };

  const handleRemove = () => {
    setPhoto(null);
    onRemove();
    setMenuOpen(false);
    showToast('사진이 삭제되었어요.');
  };

  return {
    inputRef,
    photoUrl: photo?.url ?? savedPhotoUrl,
    menuOpen,
    closeMenu: () => setMenuOpen(false),
    openPicker: () => {
      setMenuOpen(false);
      inputRef.current?.click();
    },
    handlePhotoClick: () =>
      photo || savedPhotoUrl ? setMenuOpen(true) : inputRef.current?.click(),
    handleSelect,
    handleRemove,
  };
};

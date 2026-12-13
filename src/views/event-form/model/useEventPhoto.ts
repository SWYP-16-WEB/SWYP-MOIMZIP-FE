'use client';

import { useRef, useState } from 'react';

import { useCreateEventPhoto } from '@/features/create-event';
import { useToast } from '@/shared/ui';

import { getPhotoError } from './photoValidation';

export const useEventPhoto = (savedPhotoUrl: string | null, onRemove: () => void) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { photo, selectPhoto } = useCreateEventPhoto();
  const [menuOpen, setMenuOpen] = useState(false);
  const { showToast } = useToast();

  const handleSelect = (file: File | undefined) => {
    if (!file) return;
    const error = getPhotoError(file);
    if (error) {
      showToast(error);
      return;
    }
    // 기존 원격 사진을 새 미리보기로 바꿨다면 이전 사진이 다음 화면에서 되살아나지 않게 합니다.
    onRemove();
    selectPhoto(file);
    setMenuOpen(false);
    showToast('사진이 첨부되었어요.');
  };

  const handleRemove = () => {
    selectPhoto(null);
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
      photo || savedPhotoUrl ? setMenuOpen((current) => !current) : inputRef.current?.click(),
    handleSelect,
    handleRemove,
  };
};

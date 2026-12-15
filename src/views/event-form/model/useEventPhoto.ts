'use client';

import { useEffect, useRef, useState } from 'react';

import { useToast } from '@/shared/ui';

import { getPhotoError } from './photoValidation';

export const useEventPhoto = (
  hasPhoto: boolean,
  onSelect: (file: File) => void | Promise<boolean>,
  onRemove: () => void,
) => {
  const active = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  const inputRef = useRef<HTMLInputElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { showToast } = useToast();

  const handleSelect = async (file: File | undefined) => {
    if (!file) return;
    const error = getPhotoError(file);
    if (error) {
      showToast(error);
      return;
    }
    setMenuOpen(false);
    const succeeded = await onSelect(file);
    if (active.current && succeeded !== false) showToast('사진이 첨부되었어요.');
  };

  const handleRemove = () => {
    onRemove();
    setMenuOpen(false);
    showToast('사진이 삭제되었어요.');
  };

  return {
    inputRef,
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
  };
};

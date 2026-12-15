'use client';

import { useId, useRef } from 'react';

import { CameraIcon, PlusIcon, SmallXIcon } from '@/shared/assets';
import { ActionMenu, IconButton } from '@/shared/ui';

import { useEventPhoto } from '../model/useEventPhoto';

interface EventPhotoActionProps {
  hasPhoto: boolean;
  onSelect: (file: File) => void | Promise<boolean>;
  disabled: boolean;
  uploading?: boolean;
  failed?: boolean;
  onRemove: () => void;
}

export const EventPhotoAction = ({
  hasPhoto,
  disabled,
  uploading = false,
  failed = false,
  onSelect,
  onRemove,
}: EventPhotoActionProps) => {
  const {
    inputRef,
    menuOpen,
    closeMenu,
    openPicker,
    handlePhotoClick,
    handleSelect,
    handleRemove,
  } = useEventPhoto(hasPhoto, onSelect, onRemove);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  return (
    <>
      <input
        ref={inputRef}
        type='file'
        accept='image/jpeg,image/png,image/webp'
        className='hidden'
        aria-label='대표 사진 선택'
        disabled={disabled}
        onChange={(event) => {
          void handleSelect(event.currentTarget.files?.[0]);
          event.currentTarget.value = '';
        }}
      />
      <span className='relative inline-flex'>
        <IconButton
          ref={triggerRef}
          aria-label={hasPhoto ? '첨부 사진 변경 또는 삭제' : '대표 사진 첨부'}
          aria-haspopup={hasPhoto ? 'menu' : undefined}
          aria-expanded={hasPhoto ? menuOpen : undefined}
          aria-controls={menuOpen ? menuId : undefined}
          aria-busy={uploading}
          aria-invalid={failed || undefined}
          className={failed ? 'text-text-error' : undefined}
          data-state={failed ? 'error' : undefined}
          selected={hasPhoto}
          disabled={disabled}
          onClick={handlePhotoClick}
          icon={<CameraIcon className='size-[2rem]' focusable='false' />}
        />
        {/* 시안에서 메뉴는 제목 입력칸 바로 아래, 입력칸 오른쪽 끝에 맞춰 붙습니다. (LineInput 오른쪽 여백 1.1rem + 테두리 0.15rem, 아래 여백 0.15rem + 테두리 0.15rem) */}
        <ActionMenu
          id={menuId}
          open={menuOpen}
          onClose={closeMenu}
          anchorRef={triggerRef}
          aria-label='대표 사진 관리'
          className='top-[calc(100%+0.3rem)] -right-[1.25rem]'
          items={[
            {
              id: 'change',
              label: '다른 사진으로 변경',
              icon: <PlusIcon className='size-[2rem]' focusable='false' />,
              onSelect: openPicker,
            },
            {
              id: 'remove',
              label: '첨부 사진 삭제',
              icon: <SmallXIcon className='size-[2rem]' focusable='false' />,
              onSelect: handleRemove,
            },
          ]}
        />
      </span>
    </>
  );
};

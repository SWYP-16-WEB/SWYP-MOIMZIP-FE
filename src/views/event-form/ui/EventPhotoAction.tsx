'use client';

import { CameraIcon } from '@/shared/assets';
import { BottomSheet, IconButton, TextButton } from '@/shared/ui';

import { useEventPhoto } from '../model/useEventPhoto';

interface EventPhotoActionProps {
  hasPhoto: boolean;
  onSelect: (file: File) => void;
  disabled: boolean;
  onRemove: () => void;
}

export const EventPhotoAction = ({
  hasPhoto,
  disabled,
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
          handleSelect(event.currentTarget.files?.[0]);
          event.currentTarget.value = '';
        }}
      />
      <IconButton
        aria-label={hasPhoto ? '첨부 사진 변경 또는 삭제' : '대표 사진 첨부'}
        selected={hasPhoto}
        disabled={disabled}
        onClick={handlePhotoClick}
        icon={<CameraIcon className='size-[2rem]' focusable='false' />}
      />
      <BottomSheet open={menuOpen} onClose={closeMenu} title='대표 사진 관리'>
        <div className='flex flex-col items-center gap-[1.6rem]'>
          <TextButton type='button' onClick={openPicker}>
            다른 사진으로 변경
          </TextButton>
          <TextButton type='button' onClick={handleRemove}>
            첨부 사진 삭제
          </TextButton>
        </div>
      </BottomSheet>
    </>
  );
};

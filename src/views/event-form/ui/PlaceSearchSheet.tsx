'use client';

import type { RefObject } from 'react';
import { useRef, useState } from 'react';

import { NextIcon } from '@/shared/assets';
import { BottomSheet, ButtonBase, SearchInput } from '@/shared/ui';

import { PLACE_MAX_LENGTH } from '../model/eventForm';
import { usePlaceSearch } from '../model/usePlaceSearch';

interface PlaceSearchSheetProps {
  id: string;
  open: boolean;
  onClose: () => void;
  onSelect: (place: string) => void;
}

interface PlaceSearchProps {
  inputRef: RefObject<HTMLInputElement | null>;
  onSelect: (place: string) => void;
}

const PlaceSearch = ({ inputRef, onSelect }: PlaceSearchProps) => {
  const { input, places, isSearching, hasNoResult, handleInputChange, handleSubmit, handleClear } =
    usePlaceSearch();

  return (
    <div className='flex min-h-0 flex-1 flex-col rounded-[1rem] bg-brand-primary/10 px-[1.6rem] pt-[1.7rem]'>
      <form
        role='search'
        className='shrink-0'
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
          // 결과가 가려지지 않도록 키보드를 내립니다.
          inputRef.current?.blur();
        }}
      >
        <SearchInput
          ref={inputRef}
          value={input}
          aria-label='장소명 또는 주소'
          placeholder='장소명 또는 주소를 입력하세요.'
          onChange={(event) => handleInputChange(event.target.value)}
          onClear={() => {
            handleClear();
            inputRef.current?.focus();
          }}
        />
      </form>
      <div
        aria-live='polite'
        aria-busy={isSearching}
        className='mt-[0.2rem] mb-[1.6rem] scrollbar-hide min-h-0 flex-1 overflow-y-auto overscroll-contain'
      >
        {hasNoResult ? (
          <p className='py-[1.3rem] text-center caption-rg-12 text-text-white/50'>
            검색 결과가 없어요. 장소를 직접 입력해 주세요.
          </p>
        ) : null}
        {places.length > 0 ? (
          <ul>
            {places.map((place) => (
              <li key={place.id} className='border-b-[0.05rem] border-brand-primary'>
                <ButtonBase
                  className='w-full justify-between gap-[0.3rem] py-[1.3rem] text-left text-text-white focus-visible:outline-offset-[-0.3rem]'
                  onClick={() => onSelect(place.place_name.slice(0, PLACE_MAX_LENGTH))}
                >
                  <span className='min-w-0 flex-1'>
                    <span className='block truncate caption-sb-12'>{place.place_name}</span>
                    {/* 도로명 주소가 없는 장소는 지번 주소를 보여 줍니다. */}
                    <span className='block truncate caption-rg-10'>
                      {place.road_address_name || place.address_name}
                    </span>
                  </span>
                  <NextIcon aria-hidden='true' focusable='false' className='shrink-0' />
                </ButtonBase>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
};

export const PlaceSearchSheet = ({ id, open, onClose, onSelect }: PlaceSearchSheetProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [session, setSession] = useState({ open, key: 0 });

  // 다시 열 때 이전 검색어·결과 없이 시작합니다.
  if (session.open !== open) setSession({ open, key: session.key + (open ? 1 : 0) });

  return (
    <BottomSheet
      id={id}
      open={open}
      onClose={onClose}
      title='장소 검색'
      initialFocusRef={inputRef}
      className='h-[40.3rem] bg-bg-primary backdrop:bg-transparent'
      contentClassName='flex flex-col overflow-hidden'
      handleClassName='pb-[3rem] [&>span]:bg-brand-primary/10'
    >
      <PlaceSearch
        key={session.key}
        inputRef={inputRef}
        onSelect={(place) => {
          onSelect(place);
          onClose();
        }}
      />
    </BottomSheet>
  );
};

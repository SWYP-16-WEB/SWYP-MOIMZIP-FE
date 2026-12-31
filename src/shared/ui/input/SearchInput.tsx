import type { ComponentProps } from 'react';

import { SearchIcon, SmallXIcon } from '@/shared/assets';
import { IconButton } from '@/shared/ui/button';
import { cn } from '@/shared/utils/cn';

import { InputBase } from './InputBase';

interface SearchInputProps extends Omit<
  ComponentProps<typeof InputBase>,
  'aria-label' | 'className' | 'type' | 'value'
> {
  'aria-label': string;
  value: string;
  onClear: () => void;
  // 바깥 칸에 적용된다. (배치·여백 조정용)
  className?: string;
}

export const SearchInput = ({ value, onClear, className, ...props }: SearchInputProps) => (
  <div
    className={cn(
      'flex w-full items-center gap-[1rem] rounded-[1.5rem] border-[0.05rem] border-brand-primary bg-bg-primary px-[1.2rem] py-[0.9rem]',
      className,
    )}
  >
    <SearchIcon
      aria-hidden='true'
      focusable='false'
      className='size-[2rem] shrink-0 text-text-white/50'
    />
    <InputBase
      autoComplete='off'
      enterKeyHint='search'
      {...props}
      value={value}
      className='flex-1 caption-rg-12 text-text-white placeholder:text-text-white/50'
    />
    <IconButton
      variant='plain'
      aria-label='검색어 지우기'
      disabled={!value}
      className='size-[2rem] disabled:opacity-50'
      icon={<SmallXIcon className='size-[2rem]' focusable='false' />}
      onClick={onClear}
    />
  </div>
);

'use client';

import { ClosedIcon } from '@/shared/assets';
import { cn } from '@/shared/utils/cn';

import { ButtonBase } from '../button';
import { useDropdown } from './useDropdown';

interface DropdownOption {
  value: string;
  label: string;
}

interface DropdownProps {
  options: DropdownOption[];
  value: string | null;
  onChange: (value: string) => void;
  'aria-label': string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  listClassName?: string;
}

export const Dropdown = ({
  options,
  value,
  onChange,
  'aria-label': ariaLabel,
  placeholder = '선택',
  disabled = false,
  className,
  listClassName,
}: DropdownProps) => {
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selectedLabel = selectedIndex >= 0 ? options[selectedIndex].label : placeholder;
  const { open, listId, rootRef, triggerRef, toggle, close, setOptionRef, handleListKeyDown } =
    useDropdown({ optionCount: options.length, selectedIndex });

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    close();
  };

  return (
    <div ref={rootRef} className={cn('relative w-[12.6rem]', className)}>
      <ButtonBase
        ref={triggerRef}
        aria-label={`${ariaLabel}: ${selectedLabel}`}
        aria-expanded={open}
        aria-controls={listId}
        disabled={disabled}
        onClick={toggle}
        className='w-full justify-between gap-[1.3rem] rounded-[1.8rem] border-[0.05rem] border-brand-primary bg-bg-primary px-[1rem] py-[0.2rem] caption-sb-12 text-text-white'
      >
        <span className='min-w-0 flex-1 truncate text-left'>{selectedLabel}</span>
        <ClosedIcon
          aria-hidden='true'
          focusable='false'
          className={cn(
            'size-[2.16rem] shrink-0 transition-transform duration-200 ease-out motion-reduce:transition-none',
            open && 'rotate-180',
          )}
        />
      </ButtonBase>
      <ul
        id={listId}
        aria-label={ariaLabel}
        onKeyDown={handleListKeyDown}
        className={cn(
          'absolute top-full left-0 z-10 mt-[0.6rem] flex w-full origin-top flex-col gap-[0.3rem] rounded-[1rem] bg-brand-primary px-[0.45rem] py-[0.5rem]',
          'duration-200 ease-out motion-reduce:transition-none',
          // 열 때는 바로 보이게 해서 항목에 포커스를 줄 수 있게 하고, 닫을 때는 애니메이션이 끝난 뒤 숨긴다.
          open
            ? 'visible translate-y-0 scale-100 opacity-100 transition-[opacity,translate,scale]'
            : 'pointer-events-none invisible translate-y-[-0.4rem] scale-95 opacity-0 transition-[opacity,translate,scale,visibility]',
          listClassName,
        )}
      >
        {options.map((option, index) => (
          <li key={option.value} className='flex shrink-0'>
            <ButtonBase
              ref={setOptionRef(index)}
              aria-pressed={option.value === value}
              onClick={() => handleSelect(option.value)}
              className={cn(
                'h-[1.8rem] w-full rounded-[4.9rem] caption-rg-12 text-bg-primary focus-visible:outline-offset-0',
                option.value === value && 'bg-brand-secondary',
              )}
            >
              {option.label}
            </ButtonBase>
          </li>
        ))}
      </ul>
    </div>
  );
};

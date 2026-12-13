'use client';

import type { ReactNode, RefObject } from 'react';

import { cn } from '@/shared/utils/cn';

import { ButtonBase } from '../button';
import { useActionMenu } from './useActionMenu';

interface ActionMenuItem {
  id: string;
  label: string;
  icon: ReactNode;
  /** 고르면 메뉴는 알아서 닫히고 포커스는 메뉴를 연 버튼으로 돌아갑니다. */
  onSelect: () => void;
}

interface ActionMenuProps {
  open: boolean;
  onClose: () => void;
  /** 메뉴를 여는 버튼입니다. 바깥 클릭 판단과 닫은 뒤 포커스 복귀에 씁니다. */
  anchorRef: RefObject<HTMLElement | null>;
  items: ActionMenuItem[];
  'aria-label': string;
  id?: string;
  className?: string;
}

// 버튼 아래에 붙어 뜨는 동작 메뉴 (Figma: ImageActionMenu)
// 위치는 호출부가 relative 부모 안에서 className으로 정합니다.
export const ActionMenu = ({
  open,
  onClose,
  anchorRef,
  items,
  'aria-label': ariaLabel,
  id,
  className,
}: ActionMenuProps) => {
  const { menuRef, setItemRef, selectItem, handleKeyDown } = useActionMenu({
    open,
    onClose,
    anchorRef,
    itemCount: items.length,
  });

  return (
    <div
      ref={menuRef}
      id={id}
      role='menu'
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={cn(
        'absolute z-10 flex w-[16.6rem] origin-top-right flex-col divide-y-[0.1rem] divide-brand-primary overflow-hidden rounded-[1rem] border-[0.1rem] border-brand-primary bg-text-white',
        'duration-200 ease-out motion-reduce:transition-none',
        // 열 때는 바로 보이게 해서 첫 항목에 포커스를 줄 수 있게 하고, 닫을 때는 애니메이션이 끝난 뒤 숨깁니다.
        open
          ? 'visible translate-y-0 scale-100 opacity-100 transition-[opacity,translate,scale]'
          : 'pointer-events-none invisible translate-y-[-0.4rem] scale-95 opacity-0 transition-[opacity,translate,scale,visibility]',
        className,
      )}
    >
      {items.map((item, index) => (
        <ButtonBase
          key={item.id}
          ref={setItemRef(index)}
          role='menuitem'
          tabIndex={-1}
          onClick={() => selectItem(item.onSelect)}
          className='h-[2.85rem] w-full justify-between gap-[0.8rem] pr-[0.85rem] pl-[0.95rem] caption-rg-12 text-bg-primary focus-visible:outline-offset-[-0.3rem]'
        >
          <span className='min-w-0 truncate'>{item.label}</span>
          <span aria-hidden='true' className='inline-flex shrink-0 text-bg-primary/60'>
            {item.icon}
          </span>
        </ButtonBase>
      ))}
    </div>
  );
};

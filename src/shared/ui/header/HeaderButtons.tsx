import type { ComponentProps, MouseEventHandler } from 'react';

import { BackIcon, LogoIcon, UserIcon } from '@/shared/assets';

import { ButtonBase, IconButton } from '../button';

// 헤더에 넣는 부품입니다. 모양과 접근 가능한 이름은 고정하고, 누를 때의 동작만 화면에서 넘깁니다.
type HeaderBackButtonProps = Omit<
  ComponentProps<typeof IconButton>,
  'aria-label' | 'icon' | 'variant'
>;

export const HeaderBackButton = (props: HeaderBackButtonProps) => (
  <IconButton
    {...props}
    variant='plain'
    aria-label='뒤로가기'
    icon={<BackIcon focusable='false' />}
  />
);

type HeaderMyPageButtonProps = Omit<
  ComponentProps<typeof IconButton>,
  'aria-label' | 'icon' | 'variant'
>;

export const HeaderMyPageButton = (props: HeaderMyPageButtonProps) => (
  <IconButton
    {...props}
    variant='plain'
    aria-label='마이페이지'
    icon={<UserIcon focusable='false' />}
  />
);

interface HeaderLogoProps {
  // 전달하면 홈으로 이동하는 버튼이 됩니다. 화면에서는 권한별 홈으로 보내는 `features/auth`의 `HomeLogo`를 씁니다.
  // 전달하지 않으면 누를 수 없는 로고 그림입니다.
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
}

export const HeaderLogo = ({ onClick, disabled = false }: HeaderLogoProps) => {
  const logo = (
    <LogoIcon
      role='img'
      aria-label='모임집'
      focusable='false'
      className='block h-[2rem] w-[6rem] text-brand-primary'
    />
  );

  if (!onClick && !disabled) return logo;

  return (
    <ButtonBase
      aria-label='홈으로 이동'
      onClick={onClick}
      disabled={disabled}
      className='disabled:opacity-100'
    >
      <span aria-hidden='true'>{logo}</span>
    </ButtonBase>
  );
};

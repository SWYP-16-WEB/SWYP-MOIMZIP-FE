import type { ComponentPropsWithRef, MouseEventHandler, ReactNode } from 'react';

import { BackIcon, LogoIcon, UserIcon } from '@/shared/assets';
import { cn } from '@/shared/utils/cn';

import { ButtonBase, IconButton } from '../button';

// title은 화면 제목 slot으로 쓰므로 HTML title 속성은 받지 않습니다.
type HeaderElementProps = Omit<ComponentPropsWithRef<'header'>, 'children' | 'title'>;

interface LogoHeaderProps extends HeaderElementProps {
  // 로그인 여부와 목적지는 상위 화면에서 판단해 연결합니다.
  onLogoClick?: MouseEventHandler<HTMLButtonElement>;
  logoDisabled?: boolean;
}

// 로고만 있는 헤더입니다. (Figma 2-1-1 오류·2-2 응답 완료)
interface OnlyLogoHeaderProps extends LogoHeaderProps {
  variant: 'logo';
  onBack?: never;
  onMyPage?: never;
  title?: never;
}

interface BackLogoHeaderProps extends LogoHeaderProps {
  variant: 'back-logo';
  onBack: MouseEventHandler<HTMLButtonElement>;
  onMyPage?: never;
  title?: never;
}

interface BackHeaderProps extends HeaderElementProps {
  variant: 'back';
  onBack: MouseEventHandler<HTMLButtonElement>;
  // 뒤로가기 오른쪽 가운데에 들어가는 화면 제목입니다. (Figma Input_Line/Header_1, 길면 여러 줄)
  title?: ReactNode;
  onMyPage?: never;
  onLogoClick?: never;
  logoDisabled?: never;
}

interface UserHeaderProps extends LogoHeaderProps {
  variant: 'logo-user';
  onMyPage?: MouseEventHandler<HTMLButtonElement>;
  onBack?: never;
  title?: never;
}

type HeaderProps = OnlyLogoHeaderProps | BackLogoHeaderProps | BackHeaderProps | UserHeaderProps;

export const Header = ({
  variant,
  onBack,
  onMyPage,
  onLogoClick,
  logoDisabled = false,
  title,
  className,
  ...props
}: HeaderProps) => {
  const logo = (
    <LogoIcon
      role='img'
      aria-label='모임집'
      focusable='false'
      className='block h-[2rem] w-[6rem] text-brand-primary'
    />
  );

  // 모든 헤더는 제목 한 줄 높이(4.2rem) 기준으로 맞춥니다. 아이콘·로고는 첫 줄 가운데에 둡니다.
  const slotClassName = 'flex h-[4.2rem] items-center';

  return (
    <header
      {...props}
      className={cn(
        // 화면 맨 위(0)에서 시작해 스크롤해도 위에 고정됩니다. Figma 상단 상태 표시줄 영역은 구현하지 않습니다. (design-tokens.md 화면 레이아웃 기준)
        // 아래로 늘린 여백(0.6rem)은 음수 여백으로 상쇄해 다음 요소 위치는 시안 기준(Header 아래)으로 둡니다.
        'sticky top-0 z-40 -mx-[2rem] -mb-[0.6rem] grid grid-cols-[2.4rem_minmax(0,1fr)_2.4rem] items-start px-[2rem] pb-[0.6rem] backdrop-blur-[1rem]',
        className,
      )}
    >
      <span className={slotClassName}>
        {variant === 'back' || variant === 'back-logo' ? (
          <IconButton
            variant='plain'
            aria-label='뒤로가기'
            onClick={onBack}
            icon={<BackIcon focusable='false' />}
          />
        ) : null}
      </span>
      {variant === 'back' ? (
        title ? (
          <h1 className='text-center head-b-28 break-keep'>{title}</h1>
        ) : (
          <span aria-hidden='true' />
        )
      ) : onLogoClick || logoDisabled ? (
        <ButtonBase
          aria-label='홈으로 이동'
          onClick={onLogoClick}
          disabled={logoDisabled}
          className={cn(slotClassName, 'justify-self-center disabled:opacity-100')}
        >
          <span aria-hidden='true'>{logo}</span>
        </ButtonBase>
      ) : (
        <span className={cn(slotClassName, 'justify-self-center')}>{logo}</span>
      )}
      <span className={slotClassName}>
        {variant === 'logo-user' ? (
          <IconButton
            variant='plain'
            aria-label='마이페이지'
            onClick={onMyPage}
            icon={<UserIcon focusable='false' />}
          />
        ) : null}
      </span>
    </header>
  );
};

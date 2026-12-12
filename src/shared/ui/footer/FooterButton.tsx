import type { ComponentProps, ComponentPropsWithRef } from 'react';

import { cn } from '@/shared/utils/cn';

import { PrimaryButton } from '../button';

// 버튼 속성(type·form·disabled·onClick 등)을 그대로 받습니다. 폼 밖에서 제출할 때는 `type='submit'`과 `form`을 넘깁니다.
type FooterButtonProps = Omit<ComponentProps<typeof PrimaryButton>, 'size'>;

// 하단 영역의 버튼 1개
export const FooterButton = ({ className, ...props }: FooterButtonProps) => (
  <PrimaryButton {...props} size='large' className={cn('w-full', className)} />
);

// div 속성(aria-label·role 등)을 그대로 받습니다. 두 버튼이 한 선택지 묶음이면 `role='group'`과 `aria-label`을 넘깁니다.
type FooterButtonGroupProps = ComponentPropsWithRef<'div'>;

// 하단 영역의 버튼 2개 (2등분·간격 1.6rem, 전체 너비)
export const FooterButtonGroup = ({ className, ...props }: FooterButtonGroupProps) => (
  <div {...props} className={cn('grid w-full grid-cols-2 gap-[1.6rem]', className)} />
);

type FooterGroupButtonProps = Omit<ComponentProps<typeof PrimaryButton>, 'size'>;

// FooterButtonGroup 안의 버튼
export const FooterGroupButton = ({ className, ...props }: FooterGroupButtonProps) => (
  <PrimaryButton {...props} size='small' className={cn('w-full', className)} />
);

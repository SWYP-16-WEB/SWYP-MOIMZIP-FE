import { type ComponentProps, type ReactNode, useId } from 'react';

import { RequiredIcon } from '@/shared/assets';
import { cn } from '@/shared/utils/cn';

import { InputBase } from './InputBase';

interface FilledInputProps extends ComponentProps<typeof InputBase> {
  label?: ReactNode;
  errorMessage?: ReactNode;
  fieldClassName?: string;
}

const INPUT_CLASS_NAME =
  'rounded-[1rem] border border-transparent bg-brand-primary/15 px-[1.9rem] py-[1.3rem] body-md-16 text-text-white placeholder:text-text-white/50 aria-invalid:border-text-error';

export const FilledInput = ({
  label,
  errorMessage,
  fieldClassName,
  id,
  required,
  invalid,
  className,
  'aria-describedby': ariaDescribedBy,
  ...props
}: FilledInputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hasError = Boolean(errorMessage);

  // 라벨·에러 문구가 있든 없든 같은 div로 감쌉니다.
  // 구조가 바뀌면 React가 입력칸을 새로 만들어 입력 중인 값·포커스가 사라지기 때문입니다.
  return (
    <div className={cn('relative flex w-full flex-col', fieldClassName)}>
      {label ? (
        <label
          htmlFor={inputId}
          className='mb-[0.3rem] flex items-center gap-[0.4rem] body-md-14 text-text-white'
        >
          {label}
          {required ? <RequiredIcon aria-hidden='true' className='text-text-error' /> : null}
        </label>
      ) : null}
      <InputBase
        {...props}
        id={inputId}
        required={required}
        invalid={invalid || hasError}
        aria-describedby={cn(ariaDescribedBy, hasError && errorId) || undefined}
        className={cn(INPUT_CLASS_NAME, className)}
      />
      {/*
        에러 문구는 레이아웃을 밀지 않도록 입력칸 아래 빈 공간에 겹쳐 둡니다. (Figma 2-1-4: 에러가 나도 폼·버튼 위치 그대로)
        그래서 사용하는 화면은 입력칸 아래에 문구 높이(2.2rem) 이상의 간격을 둡니다.
      */}
      {hasError ? (
        <p
          id={errorId}
          role='alert'
          className='absolute inset-x-0 top-full mt-[0.4rem] caption-rg-12 text-text-error'
        >
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
};

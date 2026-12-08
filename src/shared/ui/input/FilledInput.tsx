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

  const input = (
    <InputBase
      {...props}
      id={inputId}
      required={required}
      invalid={invalid || hasError}
      aria-describedby={cn(ariaDescribedBy, hasError && errorId) || undefined}
      className={cn(INPUT_CLASS_NAME, className)}
    />
  );

  // 라벨·에러 문구가 없으면 입력칸만 그립니다.
  if (!label && !hasError) return input;

  return (
    <div className={cn('flex w-full flex-col', fieldClassName)}>
      {label ? (
        <label
          htmlFor={inputId}
          className='mb-[0.3rem] flex items-center gap-[0.4rem] body-md-14 text-text-white'
        >
          {label}
          {required ? <RequiredIcon aria-hidden='true' className='text-text-error' /> : null}
        </label>
      ) : null}
      {input}
      {hasError ? (
        <p id={errorId} role='alert' className='mt-[0.4rem] caption-rg-12 text-text-error'>
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
};

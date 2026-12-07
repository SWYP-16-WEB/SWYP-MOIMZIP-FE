import type { ReactNode } from 'react';

interface EventFormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}

export const EventFormField = ({ id, label, required, error, children }: EventFormFieldProps) => (
  <div className='min-w-0'>
    <label
      htmlFor={id}
      className='flex items-center gap-[0.3rem] px-[0.5rem] py-[0.25rem] caption-rg-10'
    >
      {label}
      {required ? (
        <span aria-hidden='true' className='text-text-error'>
          *
        </span>
      ) : null}
    </label>
    {children}
    {error ? (
      <p id={`${id}-error`} className='mt-[0.3rem] caption-rg-10 text-text-error'>
        {error}
      </p>
    ) : null}
  </div>
);

import { cn } from '@/shared/utils/cn';

import { TextButton } from '../button';

interface CopyFieldProps {
  value: string;
  label: string;
  onCopy: () => void;
  className?: string;
  disabled?: boolean;
}

export const CopyField = ({
  value,
  label,
  onCopy,
  className,
  disabled = false,
}: CopyFieldProps) => (
  <div
    className={cn(
      'flex w-full items-center gap-[1rem] rounded-[1rem] bg-brand-primary/15 px-[1.85rem] py-[1.3rem]',
      className,
    )}
  >
    <span className='min-w-0 flex-1 truncate body-sb-16 text-text-white' title={value}>
      {value}
    </span>
    <TextButton disabled={disabled} aria-label={`${label} 복사`} onClick={onCopy}>
      복사
    </TextButton>
  </div>
);

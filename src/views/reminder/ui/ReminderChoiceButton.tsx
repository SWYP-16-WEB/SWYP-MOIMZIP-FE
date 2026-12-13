import type { ComponentProps } from 'react';

import { TextButton } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

interface ReminderChoiceButtonProps extends ComponentProps<typeof TextButton> {
  selected: boolean;
}

export const ReminderChoiceButton = ({
  selected,
  className,
  ...props
}: ReminderChoiceButtonProps) => (
  <TextButton
    {...props}
    aria-pressed={selected}
    className={cn(!selected && 'bg-brand-primary/15 text-text-white', className)}
  />
);

import { Checkbox } from '@/shared/ui';

import type { ChecklistEditorItem } from '../model/useChecklistItemEditor';

export type ChecklistRow = ChecklistEditorItem;

interface ChecklistListProps {
  items: ChecklistRow[];
  disabled: boolean;
  onToggle: (key: string, isDone: boolean) => void;
  onEdit?: (key: string) => void;
}

export const ChecklistList = ({ items, disabled, onToggle, onEdit }: ChecklistListProps) => (
  <ul className='mt-[1.2rem] flex min-h-0 flex-col gap-[1.3rem] overflow-y-auto px-[0.5rem] pt-[0.5rem] pb-[1.4rem]'>
    {items.map((item) => (
      <li key={item.key} className='flex min-h-[2.4rem] shrink-0 items-center gap-[2rem]'>
        <Checkbox
          className='size-[2.4rem]'
          checked={item.isDone}
          disabled={disabled}
          aria-label={`${item.content} 완료`}
          onChange={(event) => onToggle(item.key, event.target.checked)}
        />
        <button
          type='button'
          className='min-w-0 flex-1 rounded-[0.2rem] text-left body-md-14 break-words focus-visible:outline-[0.2rem] focus-visible:outline-brand-primary'
          aria-disabled={disabled || !onEdit}
          onClick={!disabled && onEdit ? () => onEdit(item.key) : undefined}
        >
          {item.content}
        </button>
      </li>
    ))}
  </ul>
);

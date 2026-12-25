import { PencilIcon } from '@/shared/assets';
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
  <ul className='mt-[1.2rem] flex flex-col gap-[1.3rem] px-[0.5rem] pt-[0.5rem] pb-[1.4rem]'>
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
          className='flex min-w-0 flex-1 items-center gap-[0.5rem] rounded-[0.2rem] text-left body-md-14 focus-visible:outline-[0.2rem] focus-visible:outline-brand-primary'
          aria-disabled={disabled || !onEdit}
          onClick={!disabled && onEdit ? () => onEdit(item.key) : undefined}
        >
          <span className='min-w-0 break-words whitespace-normal'>{item.content}</span>
          {/* 수정할 수 없는 상태(종료된 모임 등)에서는 아이콘을 숨깁니다. */}
          {!disabled && onEdit ? (
            <PencilIcon aria-hidden='true' width={24} height={24} className='shrink-0' />
          ) : null}
        </button>
      </li>
    ))}
  </ul>
);

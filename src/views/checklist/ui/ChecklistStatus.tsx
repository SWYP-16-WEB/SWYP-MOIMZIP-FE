import { TextButton } from '@/shared/ui';

interface ChecklistStatusProps {
  loading: boolean;
  error: boolean;
  errorMessage: string;
  canRetry: boolean;
  onRetry: () => void;
}

export const ChecklistStatus = ({
  loading,
  error,
  errorMessage,
  canRetry,
  onRetry,
}: ChecklistStatusProps) => (
  <div
    role='status'
    className='flex flex-1 flex-col px-[1rem] py-[2rem] text-center body-md-14 break-keep'
  >
    <div className='my-auto flex shrink-0 flex-col items-center gap-[1.6rem]'>
      <p>
        {loading
          ? '모임에 맞는 준비물을 추천하고 있어요.'
          : error
            ? errorMessage
            : '등록된 준비물이 없어요. 버튼을 눌러 항목을 추가해 보세요.'}
      </p>
      {error && canRetry ? <TextButton onClick={onRetry}>다시 시도하기</TextButton> : null}
    </div>
  </div>
);

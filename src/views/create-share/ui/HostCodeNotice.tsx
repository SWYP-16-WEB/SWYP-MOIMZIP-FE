import { FilledInput, TextButton } from '@/shared/ui';

interface HostCodeNoticeProps {
  hostCode: string;
  disabled: boolean;
  onCopy: () => void;
}

export const HostCodeNotice = ({ hostCode, disabled, onCopy }: HostCodeNoticeProps) => (
  <section aria-label='초대장 관리 코드' className='flex flex-col gap-[1.5rem]'>
    <p id='host-code-description' className='text-center caption-rg-12 break-keep'>
      초대장 관리 코드는 한 번만 확인할 수 있어요.
      <br />
      이후에는 다시 확인할 수 없으니, 코드를 꼭 복사해 보관해 주세요.
    </p>
    <div className='flex items-center gap-[1.5rem]'>
      <FilledInput
        value={hostCode}
        readOnly
        aria-label='초대장 관리 코드'
        aria-describedby='host-code-description'
        fieldClassName='min-w-0 flex-1'
        className='rounded-[1.5rem] border-[0.05rem] border-brand-primary bg-bg-primary px-[1.2rem] py-[0.9rem] caption-rg-12'
      />
      <TextButton
        type='button'
        aria-label='관리 코드 복사'
        disabled={disabled}
        onClick={onCopy}
        className='mr-[1.9rem]'
      >
        복사
      </TextButton>
    </div>
  </section>
);

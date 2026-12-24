import { FilledInput, TextButton } from '@/shared/ui';

const DESCRIPTION_ID = 'host-code-description';
const USAGE_ID = 'host-code-usage';

// 화면 제목 바로 아래에 두는 관리 코드 안내
export const HostCodeDescription = () => (
  <p
    id={DESCRIPTION_ID}
    className='mt-[1rem] text-center caption-rg-12 break-keep [@media(min-height:844px)]:mt-[1.5rem]'
  >
    초대장 관리 코드는 한 번만 확인할 수 있어요.
    <br />
    이후에는 다시 확인할 수 없으니, 코드를 꼭 복사해 보관해 주세요.
  </p>
);

interface HostCodeNoticeProps {
  hostCode: string;
  disabled: boolean;
  onCopy: () => void;
}

export const HostCodeNotice = ({ hostCode, disabled, onCopy }: HostCodeNoticeProps) => (
  <section aria-label='초대장 관리 코드' className='flex flex-col gap-[1.5rem]'>
    <div className='flex items-center gap-[1.5rem]'>
      <FilledInput
        value={hostCode}
        readOnly
        aria-label='초대장 관리 코드'
        aria-describedby={`${DESCRIPTION_ID} ${USAGE_ID}`}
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
    <p id={USAGE_ID} className='text-center caption-rg-12 break-keep'>
      메인 페이지에 입력 후 참석 현황을 볼 수 있어요.
    </p>
  </section>
);

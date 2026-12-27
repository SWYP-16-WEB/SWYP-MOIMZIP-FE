'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import type { EventDetail } from '@/entities/event';
import { ROUTES } from '@/shared/config/routes';
import { Header, HeaderBackButton, IconButton, PageTitle, Popup, PopupButton } from '@/shared/ui';

import { useEditEvent } from '../model/useEditEvent';
import { useEditEventDetail } from '../model/useEditEventDetail';
import { EventForm } from './EventForm';
import { EventPhotoAction } from './EventPhotoAction';

interface EditEventFormProps {
  event: EventDetail;
  onLeave: () => void;
}

const EditEventForm = ({ event, onLeave }: EditEventFormProps) => {
  const form = useEditEvent(event, onLeave);
  return (
    <>
      <EventForm
        mode='edit'
        step={form.step}
        values={form.values}
        originalValues={form.originalValues}
        eventType={event.eventType}
        disabled={form.saving}
        canSubmit={form.canSubmit}
        invalidFields={form.invalidFields}
        onChange={form.handleChange}
        onBack={form.handleBack}
        onSubmit={form.handleSubmit}
        photoAction={
          <EventPhotoAction photo={form.photo} disabled={form.saving || form.photo.isUploading} />
        }
      />
      <Popup
        open={form.leaveOpen}
        onClose={form.handleCancelLeave}
        title='수정을 그만둘까요?'
        description='지금 나가면 변경한 내용이 저장되지 않아요.'
        actions={
          <>
            <PopupButton type='button' onClick={form.handleCancelLeave}>
              계속 수정
            </PopupButton>
            <PopupButton type='button' onClick={form.handleConfirmLeave}>
              나가기
            </PopupButton>
          </>
        }
      />
    </>
  );
};

interface EditEventInfoProps {
  eventId: string;
}

export const EditEventInfo = ({ eventId }: EditEventInfoProps) => {
  const router = useRouter();
  const query = useEditEventDetail(eventId);
  const [leaveCount, setLeaveCount] = useState(0);
  // cacheComponents가 떠난 화면의 state를 보존하므로, [수정하기]로 새로 들어올 때마다(push·replace)
  // 폼을 다시 만들어 취소한 입력값 대신 저장된 값을 보여 줍니다. 브라우저 앞·뒤 이동은 입력 중인 값을 유지합니다.
  // 저장·취소로 나간 뒤 뒤로가기로 돌아오면 나가기 전 입력값이 남지 않도록 leaveCount로도 폼을 새로 만듭니다.
  if (query.data && !query.leaving)
    return (
      <EditEventForm
        key={`${eventId}:${router.bfcacheId}:${leaveCount}`}
        event={query.data}
        onLeave={() => setLeaveCount((count) => count + 1)}
      />
    );
  return (
    <>
      <Header left={<HeaderBackButton onClick={() => router.replace(ROUTES.event(eventId))} />} />
      <main className='flex flex-1 flex-col' aria-busy={query.isFetching}>
        <PageTitle>초대장 수정하기</PageTitle>
        {/* TODO: 기획·디자인 확정 후 로딩 안내와 조회 실패 문구·텍스트 재시도 버튼을 API 연동 시 적용합니다. */}
        <div className='flex flex-1 items-center justify-center'>
          {query.isError && !query.leaving ? (
            <IconButton
              aria-label='다시 불러오기'
              variant='plain'
              icon={<span className='title-b-24'>↻</span>}
              disabled={query.isFetching}
              onClick={() => {
                void query.refetch();
              }}
            />
          ) : null}
        </div>
      </main>
    </>
  );
};

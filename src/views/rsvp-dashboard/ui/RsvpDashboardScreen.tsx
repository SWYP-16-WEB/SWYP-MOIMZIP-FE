'use client';

import type { UseQueryResult } from '@tanstack/react-query';

import {
  type EventRsvps,
  getRsvpsErrorMessage,
  hasRetryableRsvpsError,
  type RsvpsViewer,
  useRsvpsRedirect,
} from '@/entities/response';

import { RsvpDashboard, RsvpDashboardError, RsvpDashboardLoading } from './RsvpDashboard';

interface RsvpDashboardScreenProps {
  query: UseQueryResult<EventRsvps>;
  viewer: RsvpsViewer;
  reminderHref: string;
  backHref: string;
  onRedirect?: () => void;
}

// 4-2 참석현황 조회 결과에 따라 대시보드·다시 불러오기·로딩 중 하나를 그립니다. (회원·라이트 호스트 공통)
// 화면을 떠나야 하는 실패(만료·없는 코드·권한 없음 등)는 안내 후 이동하고, 그동안은 로딩을 보여 줍니다.
export const RsvpDashboardScreen = ({
  query,
  viewer,
  reminderHref,
  backHref,
  onRedirect,
}: RsvpDashboardScreenProps) => {
  useRsvpsRedirect(query.error, viewer, onRedirect);

  if (query.data)
    return <RsvpDashboard data={query.data} reminderHref={reminderHref} backHref={backHref} />;
  if (query.isError && hasRetryableRsvpsError(query.error, viewer))
    return (
      <RsvpDashboardError
        message={getRsvpsErrorMessage(query.error)}
        backHref={backHref}
        isRetrying={query.isFetching}
        onRetry={() => void query.refetch()}
      />
    );
  return <RsvpDashboardLoading backHref={backHref} />;
};

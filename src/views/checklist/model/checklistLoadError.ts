import { ApiError } from '@/shared/api/apiError';

import { getChecklistErrorCode } from './checklistErrors';

// AI 실패만 연속 횟수에 포함합니다. 요청 제한·조회 오류는 AI 실패 횟수로 세지 않습니다.
export class ChecklistLoadError extends ApiError {
  readonly generationFailures: number;
  constructor(cause: unknown, previousGenerationFailures: number) {
    super({
      status: cause instanceof ApiError ? cause.status : null,
      code: getChecklistErrorCode(cause),
      message: 'Checklist load failed',
      errors: cause instanceof ApiError ? cause.errors : [],
    });
    this.cause = cause;
    this.generationFailures =
      this.code === 'AI_GENERATION_FAILED' ? previousGenerationFailures + 1 : 0;
  }
}

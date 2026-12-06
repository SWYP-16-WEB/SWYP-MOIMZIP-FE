import { EVENT_TYPE_META } from './eventTypeMeta';
import type { Invitation } from './invitation';

const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
const FINAL_CONSONANT_COUNT = 28;
// 받침 ㄹ의 인덱스입니다. ㄹ 받침 뒤에는 '으로'가 아니라 '로'를 씁니다. (예: 서울로)
const FINAL_CONSONANT_RIEUL = 8;

// 장소 뒤에 붙는 조사(으로/로)를 고릅니다. 한글로 끝나지 않으면 '로'를 씁니다.
export const getDirectionParticle = (word: string) => {
  const code = word.trim().slice(-1).charCodeAt(0);
  if (Number.isNaN(code) || code < HANGUL_START || code > HANGUL_END) return '로';
  const finalConsonant = (code - HANGUL_START) % FINAL_CONSONANT_COUNT;
  return finalConsonant === 0 || finalConsonant === FINAL_CONSONANT_RIEUL ? '로' : '으로';
};

// 모임 유형 이름입니다. 직접 입력(CUSTOM)은 사용자가 입력한 이름을 씁니다.
export const getEventTypeLabel = ({
  eventType,
  customEventType,
}: Pick<Invitation, 'eventType' | 'customEventType'>) =>
  eventType === 'CUSTOM' && customEventType ? customEventType : EVENT_TYPE_META[eventType].label;

const eventAtFormatter = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
});

// 예) 2027년 1월 1일 18시, 2027년 1월 1일 18시 30분 (한국 시간 기준)
export const formatEventAt = (eventAt: string) => {
  const parts = Object.fromEntries(
    eventAtFormatter.formatToParts(new Date(eventAt)).map(({ type, value }) => [type, value]),
  );
  const minute = Number(parts.minute);
  return `${parts.year}년 ${parts.month}월 ${parts.day}일 ${Number(parts.hour)}시${minute ? ` ${minute}분` : ''}`;
};

// 예) 참가비 20,000원
export const formatFee = (fee: number) => `참가비 ${fee.toLocaleString('ko-KR')}원`;

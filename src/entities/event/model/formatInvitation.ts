const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
const FINAL_CONSONANT_COUNT = 28;
// 받침 ㄹ의 인덱스입니다. ㄹ 받침 뒤에는 '으로'가 아니라 '로'를 씁니다. (예: 서울로)
const FINAL_CONSONANT_RIEUL = 8;

// 숫자로 끝날 때 끝자리 발음에 받침(ㄹ 제외)이 있으면 '으로'를 씁니다.
// 0(영)이나 끝자리가 0인 수(십·백·천·만)와 3(삼)·6(육)은 '으로', 나머지는 '로'입니다. (예: 스튜디오 3으로, 2층 1로)
const DIGITS_WITH_FINAL_CONSONANT = new Set(['0', '3', '6']);

// 끝에 붙은 괄호·따옴표·문장부호는 발음하지 않으므로 떼고 판단합니다. (예: 스타벅스(강남점) → 강남점)
const TRAILING_SYMBOLS = /[\s)\]}>'"”’.,!?~·]+$/;

// 장소 뒤에 붙는 조사(으로/로)를 고릅니다. 한글·숫자로 끝나지 않으면 '로'를 씁니다.
export const getDirectionParticle = (word: string) => {
  const lastChar = word.replace(TRAILING_SYMBOLS, '').slice(-1);
  if (/[0-9]/.test(lastChar)) return DIGITS_WITH_FINAL_CONSONANT.has(lastChar) ? '으로' : '로';
  const code = lastChar.charCodeAt(0);
  if (Number.isNaN(code) || code < HANGUL_START || code > HANGUL_END) return '로';
  const finalConsonant = (code - HANGUL_START) % FINAL_CONSONANT_COUNT;
  return finalConsonant === 0 || finalConsonant === FINAL_CONSONANT_RIEUL ? '로' : '으로';
};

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

const eventDateFormatter = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

// 예) 2027.01.01 (한국 시간 기준, 목록 카드용)
export const formatEventDate = (eventAt: string) => {
  const parts = Object.fromEntries(
    eventDateFormatter.formatToParts(new Date(eventAt)).map(({ type, value }) => [type, value]),
  );
  return `${parts.year}.${parts.month}.${parts.day}`;
};

// 예) 참가비 20,000원
export const formatFee = (fee: number) => `참가비 ${fee.toLocaleString('ko-KR')}원`;

const POSSESSIVE_SEPARATOR = '의 ';

// 1-3 과거형 카드의 제목 강조 범위입니다. 시안(「현석의 홈파티」)처럼 첫 「의 」 앞까지만 강조합니다.
// 「의 」가 없거나 맨 앞에 있으면 강조할 이름을 정할 수 없어 제목 전체를 강조합니다. (예: 연말 파티)
export const splitPastTitle = (title: string) => {
  const index = title.indexOf(POSSESSIVE_SEPARATOR);
  return index > 0
    ? { highlight: title.slice(0, index), rest: title.slice(index) }
    : { highlight: title, rest: '' };
};

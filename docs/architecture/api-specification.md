# API 명세서

> 기준: 노션 「API 명세서 v1」 (2026-12-07 최종본)  
> 상태: 백엔드 기준 문서이며, 각 API의 문서 상태·검토 제안은 원문을 따릅니다. 팀이 따로 확정한 화면 처리는 [서버 연동·인증 가이드](./server-integration.md)에 적습니다.

| 구분          | API                                             | 메서드                   | 경로                                                                                | 권한                                       | CSRF 토큰         | 검토 제안         |
| ------------- | ----------------------------------------------- | ------------------------ | ----------------------------------------------------------------------------------- | ------------------------------------------ | ----------------- | ----------------- |
| 로그인·회원   | API-13 카카오 로그인                            | GET (브라우저 이동)      | `/api/v1/auth/login/kakao`                                                          | **공개**                                   | 불필요            | 픽스 후보         |
| 로그인·회원   | API-12 내 정보 조회                             | GET                      | `/api/v1/users/me`                                                                  | **회원**                                   | 불필요            | 픽스 후보         |
| 로그인·회원   | API-20 내 정보 수정                             | PUT                      | `/api/v1/users/me`                                                                  | **회원**                                   | 필요              | 픽스 후보         |
| 로그인·회원   | API-21 로그아웃                                 | POST                     | `/api/v1/auth/logout`                                                               | **회원**                                   | 필요              | 픽스 후보         |
| 로그인·회원   | API-16 회원 탈퇴                                | DELETE                   | `/api/v1/users/me`                                                                  | **회원**                                   | 필요              | 보류              |
| 초대장 만들기 | API-19 사진 올리기                              | POST                     | `/api/v1/images`                                                                    | **공개**                                   | 불필요            | 보류              |
| 초대장 만들기 | API-02 AI 체크리스트 생성                       | POST                     | `/api/v1/checklist/generate`                                                        | **회원**                                   | 필요              | 보류              |
| 초대장 만들기 | API-01 이벤트 만들기                            | POST                     | `/api/v1/events`                                                                    | **공개** 또는 **회원**                     | 필요              | 보류              |
| 초대장 만들기 | API-14 리마인드 설정·조회                       | PUT, GET                 | `/api/v1/events/{eventId}/reminder` (회원), `/api/v1/host/reminder` (라이트 호스트) | **회원 + 본인 이벤트**, 또는 **관리 코드** | 회원의 PUT만 필요 | 보류              |
| 호스트        | 정산 리마인드 설정·조회                         | PUT, GET                 | `/api/v1/events/{eventId}/settlement-reminder`                                      | **회원 + 본인 이벤트**                     | PUT만 필요        | 서버 Swagger 기준 |
| 게스트        | API-06 초대장 조회                              | GET                      | `/api/v1/invitations/{shareCode}`                                                   | **공개**                                   | 불필요            | 픽스 후보         |
| 게스트        | API-07 참석 응답                                | POST                     | `/api/v1/invitations/{shareCode}/rsvps`                                             | **공개**                                   | 불필요            | 픽스 후보         |
| 호스트        | API-09 내 모임 목록·상세                        | GET                      | `/api/v1/events`, `/api/v1/events/{eventId}`                                        | **회원** (상세는 **본인 이벤트**)          | 불필요            | 픽스 후보         |
| 호스트        | API-05 초대장 수정                              | PUT                      | `/api/v1/events/{eventId}`                                                          | **회원 + 본인 이벤트**                     | 필요              | 보류              |
| 호스트        | API-08 참석현황 (회원)                          | GET                      | `/api/v1/events/{eventId}/rsvps`                                                    | **회원 + 본인 이벤트**                     | 불필요            | 픽스 후보         |
| 호스트        | API-10 참석현황 (라이트 호스트)                 | GET                      | `/api/v1/host/rsvps`                                                                | **관리 코드**                              | 불필요            | 픽스 후보         |
| 준비보드      | API-03 준비보드 조회                            | GET                      | `/api/v1/events/{eventId}/checklist`                                                | **회원 + 본인 이벤트**                     | 불필요            | 보류              |
| 준비보드      | API-04 체크리스트 항목 추가·수정·완료 체크·삭제 | POST, PUT, PATCH, DELETE | `/api/v1/events/{eventId}/checklist/items`, `.../items/{itemId}`                    | **회원 + 본인 이벤트**                     | 필요              | 보류              |
| 준비보드      | API-22 AI 체크리스트 생성·저장                  | POST                     | `/api/v1/events/{eventId}/checklist/generate`                                       | **회원 + 본인 이벤트**                     | 필요              | 보류              |

## 화면별 API

| 피그마 화면                  | 부르는 API                     | 메모                                                                                                                                                    |
| ---------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1-1 메인 랜딩                | API-10                         | 관리 코드를 넣으면 참석현황(4-2)으로 이동                                                                                                               |
| 1-3 완료된 이벤트            | API-09 상세, 정산 리마인드     | `attendingCount`로 「총 N명이 함께했어요」 표시. 참석현황(4-2)과 준비보드(7-1) 버튼은 두지 않음. `settlementReminderStatus`로 정산 리마인드 버튼을 나눔 |
| 1-5 카카오 로그인            | API-13                         | 브라우저를 이동해 로그인 시작                                                                                                                           |
| 2-1 초대장 조회 및 응답      | API-06, API-07                 |                                                                                                                                                         |
| 2-2 응답 완료                | 없음                           |                                                                                                                                                         |
| 2-3 리마인드 설정            | API-14, 정산 리마인드          | 모임을 만든 뒤 4-2에서 들어올 때 사용. 생성 중 정한 값은 3-4에서 API-01과 함께 전송. 정산 리마인드는 3-2B(생성 중)와 1-3(완료 후)에서 들어옴            |
| 3-1 유형 선택                | 없음                           | 3-4에서 한 번에 저장                                                                                                                                    |
| 3-2 기본 정보 폼             | API-19                         | 사진을 올릴 때만 호출. 받은 `uploadUrl`로 S3에 직접 업로드                                                                                              |
| 3-3 이벤트 준비 관리         | 없음                           | 고른 값은 화면 이동에만 사용하고 저장하지 않음                                                                                                          |
| 3-4 완성 전 확인             | API-01                         | 리마인드를 정했으면 `reminder`에, 정산 리마인드는 `settlementReminder`에 함께 보냄                                                                      |
| 4-1 링크 공유                | 없음                           | API-01 응답의 `shareCode`와 `hostCode`를 표시. 복사와 공유는 화면에서 처리                                                                              |
| 4-2 참석현황                 | API-08, API-10                 | 회원은 API-08, 라이트 호스트는 API-10                                                                                                                   |
| 5-1 홈                       | API-09 목록                    | `size`로 목록 크기를 줄여 사용                                                                                                                          |
| 5-2 내 모임                  | API-09 목록                    |                                                                                                                                                         |
| 5-3 마이페이지               | API-12, API-20, API-21, API-16 | 조회, 수정, 로그아웃, 탈퇴                                                                                                                              |
| 6-1 나의 초대장              | API-09 상세, API-05            | 수정하기는 API-05. 준비물 체크리스트 버튼으로 7-1 이동                                                                                                  |
| 7-1 AI 체크리스트            | API-02, API-03, API-22         | 모임 생성 전에는 API-02. 생성 후에는 API-03으로 조회하고, 비어 있으면 API-22. API-22는 이벤트당 최초 1회 생성. 생성 이력 후 빈 응답은 유지              |
| 7-2 항목 상세, 7-3 항목 추가 | API-04                         | 모임을 만들기 전에는 화면에서만 변경하고 API-01로 한 번에 전송. 만든 뒤에는 API-04 사용                                                                 |

## 공통 규칙

### 주소와 형식

- 경로는 `/api/v1` 아래 복수형 명사, 소문자와 하이픈
- 화면은 자기 주소의 `/api/...`를 부름 (Vercel rewrites로 백엔드에 넘김)
- 요청과 응답은 JSON, 필드 이름은 camelCase
- 성공 응답은 감싸지 않고 데이터를 그대로 줌
- 값이 없는 필드는 빼지 않고 null로 줌
- 날짜·시간(datetime)은 ISO 8601에 시간대 오프셋 포함 (예: `2027-01-01T18:00:00+09:00`). 날짜만 있는 값(date)은 `2027-01-01`
- 목록은 `page`·`size` 쿼리로 나눔. 체크리스트와 참석 응답처럼 한 이벤트 안의 목록은 나누지 않음
- 나눈 목록의 응답은 `items`와 `hasNext`를 담은 객체. 전체 개수는 주지 않음. `page`는 0부터

### 로그인 (세션 쿠키)

- 로그인은 세션 쿠키로 유지됨. 화면이 따로 보관하거나 실을 값은 없음
- 로그인 여부는 내 정보 조회(API-12)가 401인지로 확인
- 로그인 유지는 14일. 배포 때 풀릴 수 있음

### CSRF 토큰

- 값을 바꾸는 요청(POST·PUT·PATCH·DELETE)에는 `XSRF-TOKEN` 쿠키의 값을 `X-XSRF-TOKEN` 헤더로 실음
- 토큰은 보관하지 말고 요청할 때마다 쿠키에서 읽음
- 토큰이 없거나 틀리면 403 `CSRF_TOKEN_INVALID`. 한 번 더 시도하면 됨
- 미정: 쿠키가 없는 첫 방문자(로그인하지 않은 라이트 호스트 포함)가 `XSRF-TOKEN` 쿠키를 받는 응답. 첫 페이지 응답에서 주는지, 403 응답이 새 쿠키를 주는지 명세에 없음. 정해지기 전에는 재시도로 쿠키가 생긴다고 보지 않음
- 토큰이 필요한 API: API-01·02·04·05·14(회원의 PUT)·16·20·21·22
- 이벤트 만들기(API-01)는 로그인하지 않은 라이트 호스트도 토큰을 실음
- 토큰 없이 부르는 API: 모든 GET과 API-06·07·19, API-14의 라이트 호스트 경로
- `CSRF_TOKEN_INVALID`는 아래 API별 에러 목록에 따로 적지 않음

### 관리 코드 (라이트 호스트)

- 라이트 호스트의 요청에는 관리 코드를 `X-Host-Code` 헤더로 실음. 주소나 본문에는 싣지 않음
- 헤더를 싣는 API: API-10, API-14의 라이트 호스트 경로
- 코드는 이벤트 만들기(API-01)의 응답이나 랜딩(1-1)의 입력 칸에서 얻음. 화면이 들고 있다가 요청마다 실음
- 코드는 16자 (숫자 2~9와 I·O를 뺀 대문자). 소문자로 넣거나 공백·하이픈이 섞여도 받음
- 헤더가 없거나 코드가 맞지 않으면 401 `HOST_CODE_INVALID`
- 같은 IP에서 10분 안에 5번 틀리면 10분 동안 429 `TOO_MANY_ATTEMPTS`

### 행사 시각에 따라 바뀌는 것

- 행사 시작 시각부터: 리마인드 조회·저장(API-14)이 409 `REMINDER_CLOSED`
- 행사 다음 날 00:00(KST)부터: 내 모임의 상태가 `DONE`, 초대장 수정(API-05)과 체크리스트 변경(API-04)이 409 `EVENT_ENDED`
- 행사 시작 +48시간부터: 초대장 조회(API-06)와 참석현황(API-08·10)이 410 `EVENT_EXPIRED`, 내 모임 상세(API-09)의 참가비와 정산 정보가 null, 정산 리마인드 조회·저장이 409 `REMINDER_CLOSED`
- 행사 시작 +1년부터: 내 모임 목록에서 빠지고, 그 이벤트의 조회는 404 `EVENT_NOT_FOUND`. 라이트 호스트 참석현황(API-10)은 410 `EVENT_EXPIRED`이고, 정리 작업이 이벤트를 지운 뒤에는 401 `HOST_CODE_INVALID`

### 권한 표기

- **공개**: 로그인 없이 호출
- **회원**: 로그인한 회원. 로그인하지 않았으면 401 `UNAUTHENTICATED`. 예외: 로그아웃(API-21)은 로그인하지 않은 요청에도 204
- **회원 + 본인 이벤트**: 그 이벤트를 만든 회원인지 서버가 확인. 남의 이벤트면 403 `FORBIDDEN`
- **관리 코드**: 라이트 호스트(로그인 없이 만든 사람)가 이벤트를 만들 때 받은 코드로 확인

### 에러 형식

화면에 보여 줄 문구는 `code`를 보고 화면이 정하는 안. 입력 오류일 때는 어느 필드가 틀렸는지 `errors` 배열이 더 붙음

```json
{
  "code": "VALIDATION_FAILED",
  "message": "입력값이 올바르지 않습니다",
  "errors": [{ "field": "name", "message": "이름을 입력해 주세요" }]
}
```

## 에러 코드

| 코드                        | HTTP                 | 의미                                                                                                   | 화면 처리 (문서에 적힌 안)                                                   |
| --------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| `VALIDATION_FAILED`         | 400                  | 필수 값 없음, 글자 수 초과, 이메일 형식 오류, 지난 리마인드 시각, 구매링크 형식, 시작 시간 형식 등     | 필드별 안내                                                                  |
| `UNAUTHENTICATED`           | 401                  | 로그인이 필요한데 로그인 정보가 없거나 만료됨                                                          | 접근을 막고 로그인 안내                                                      |
| `KAKAO_AUTH_FAILED`         | (응답으로 주지 않음) | 카카오 인증 취소·실패. 화면 주소의 `error` 값으로 넘김 (API-13)                                        | 재시도 버튼과 안내                                                           |
| `HOST_CODE_INVALID`         | 401                  | 맞지 않는 관리 코드                                                                                    | 코드 확인 안내                                                               |
| `USER_NOT_FOUND`            | 401                  | 세션은 있는데 그 회원이 없음. 탈퇴한 회원의 세션이 남은 경우                                           | 로그인 상태를 지우고 로그인 안내                                             |
| `FORBIDDEN`                 | 403                  | 본인이 만든 이벤트가 아님                                                                              | 접근을 막음                                                                  |
| `CSRF_TOKEN_INVALID`        | 403                  | 값을 바꾸는 요청에 CSRF 토큰이 없거나 맞지 않음                                                        | 토큰을 다시 읽어 한 번 더 시도                                               |
| `INVITATION_NOT_FOUND`      | 404                  | 없거나 지워진 초대장 링크                                                                              | 「존재하지 않는 초대장입니다」 안내 화면                                     |
| `EVENT_NOT_FOUND`           | 404                  | 없는 이벤트, 또는 행사 시작 +1년이 지난 이벤트                                                         | [연동 가이드](./server-integration.md#에러-코드별-화면-처리) 문구 (PM 확정)  |
| `CHECKLIST_ITEM_NOT_FOUND`  | 404                  | 없거나 그 이벤트의 것이 아닌 체크리스트 항목. 이미 지운 항목 포함                                      | [연동 가이드](./server-integration.md#에러-코드별-화면-처리) 문구 (PM 확정)  |
| `RSVP_CLOSED`               | 409                  | 응답 기한이 지난 뒤의 응답. 보통은 `rsvpOpen`으로 화면이 먼저 막음                                     | 입력칸을 숨기고 [응답 마감]                                                  |
| `EVENT_ENDED`               | 409                  | 행사일이 지난 이벤트를 수정, 또는 행사 다음 날 00:00(KST)부터 체크리스트 항목 추가·수정·완료 체크·삭제 | [연동 가이드](./server-integration.md#에러-코드별-화면-처리) 문구 (PM 확정)  |
| `REMINDER_CLOSED`           | 409                  | 행사 시작 시각부터 리마인드 조회·저장, 행사 시작 +48시간부터 정산 리마인드 조회·저장                   | 게스트: 행사 시작 안내 후 참석현황으로. 정산: 설정 가능 시간 안내 후 1-3으로 |
| `REMINDER_ALREADY_SENT`     | 409                  | 발송 처리가 끝난(`SENT`) 리마인드를 수정                                                               | 발송 완료 안내 후 참석현황 새로 조회                                         |
| `REMINDER_DISPATCH_STARTED` | 409                  | 보내는 중인 리마인드를 수정                                                                            | 수정을 멈추고 참석현황 새로 조회                                             |
| `EVENT_EXPIRED`             | 410                  | 행사 시작 +48시간부터 초대장 조회(API-06)나 참석현황(API-08·10)에 접근                                 | [연동 가이드](./server-integration.md#에러-코드별-화면-처리) 문구 (PM 확정)  |
| `FILE_TOO_LARGE`            | 413                  | 5MB를 넘는 사진                                                                                        | [연동 가이드](./server-integration.md#에러-코드별-화면-처리) 문구 (PM 확정)  |
| `UNSUPPORTED_FILE_TYPE`     | 415                  | jpg·png·webp가 아닌 파일                                                                               | [연동 가이드](./server-integration.md#에러-코드별-화면-처리) 문구 (PM 확정)  |
| `TOO_MANY_ATTEMPTS`         | 429                  | 관리 코드를 여러 번 틀림, 사진을 너무 많이 올림, API-02·22 실제 AI 호출 합계가 회원당 10분 10회를 넘음 | 잠시 뒤 다시 시도 안내                                                       |
| `AI_GENERATION_FAILED`      | 502                  | AI 체크리스트 생성 실패. 10초 초과, 8개를 채우지 못함, OpenAI 오류·외부 한도 소진(429) 모두 포함       | 오류 안내와 재시도 버튼                                                      |
| `WITHDRAWAL_FAILED`         | 502                  | 회원 탈퇴를 끝내지 못함 (구현 전)                                                                      | 잠시 뒤 다시 시도 안내                                                       |

## 로그인·회원

### API-13 카카오 로그인

- 화면: 피그마 1-5
- 권한: **공개**
- 문서 상태: 미정 (백엔드가 정함, 프론트엔드 합의 전) / 검토 제안: 픽스 후보

화면이 요청을 보내는 API가 아니라 브라우저를 이동시키는 주소임

**요청** 본문 없음

**응답** 본문 없음. 아래 순서로 화면이 이동함

1. 로그인 버튼을 누르면 화면이 브라우저를 `/api/v1/auth/login/kakao`로 이동시킴
2. 서버가 카카오 로그인 화면으로 보냄 (302)
3. 카카오가 브라우저를 `/api/v1/auth/callback/kakao`로 돌려보냄. 이 주소는 화면이 부르지 않음
4. 성공하면 화면의 `/login/callback`으로 보냄. 이어서 어디로 갈지는 그 화면이 정함
5. 실패하거나 취소하면 화면의 `/login?error=KAKAO_AUTH_FAILED`로 보냄

- 처음 로그인하면 가입시킴. `isNewUser` 같은 값은 주지 않음
- 로그인이 됐는지는 내 정보 조회(API-12)로 확인
- 이름의 처음 값은 카카오 닉네임 (30자까지)
- 성공 경로 `/login/callback`은 프론트엔드가 정해 주면 바꿈

### API-12 내 정보 조회

- `GET /api/v1/users/me`
- 화면: 피그마 5-3 (마이페이지)
- 권한: **회원**
- 문서 상태: 미정 (백엔드가 정함, 프론트엔드 합의 전) / 검토 제안: 픽스 후보
- 에러: `UNAUTHENTICATED`, `USER_NOT_FOUND`

**요청** 본문 없음

**응답 200**

| 필드              | 타입   | 설명                                                                                                          |
| ----------------- | ------ | ------------------------------------------------------------------------------------------------------------- |
| `nickname`        | string | 이름                                                                                                          |
| `email`           | string | 이메일. 없으면 null                                                                                           |
| `settlementInfo`  | string | 정산정보. 없으면 null                                                                                         |
| `profileImageUrl` | string | 카카오 프로필 사진 주소(https). 사진 동의가 없거나 카카오 기본 사진이면 null (dev 서버 응답 확인, 2026-12-15) |

```json
{
  "nickname": "하늘",
  "email": "haneul@example.com",
  "settlementInfo": "회비는 당일 현금으로",
  "profileImageUrl": "https://(카카오 프로필 사진 주소)"
}
```

- 카카오에서는 닉네임과 프로필 사진만 받음. 이메일과 정산정보는 가입 때 null이고 마이페이지에서 넣음
- 정산정보는 이벤트 만들기 화면(3-2)의 정산 정보 칸을 화면이 미리 채우는 데 씀
- 미정: 이메일의 쓰임 (PM 확인 전)

### API-20 내 정보 수정

- `PUT /api/v1/users/me`
- 화면: 피그마 5-3 「프로필 설정」
- 권한: **회원** / CSRF 토큰 필요
- 문서 상태: 미정 (백엔드가 정함, 프론트엔드 합의 전) / 검토 제안: 픽스 후보
- 에러: `VALIDATION_FAILED`, `UNAUTHENTICATED`, `USER_NOT_FOUND`

**요청** 세 값을 항상 함께 보냄

| 필드             | 타입   | 필수     | 설명                           |
| ---------------- | ------ | -------- | ------------------------------ |
| `nickname`       | string | **필수** | 이름. 1~30자                   |
| `email`          | string | 선택     | 이메일. 이메일 형식, 80자 이하 |
| `settlementInfo` | string | 선택     | 정산정보. 40자 이하            |

```json
{
  "nickname": "바다",
  "email": "haneul@example.com",
  "settlementInfo": "회비는 당일 현금으로"
}
```

**응답 200** 바뀐 내 정보

| 필드              | 타입   | 설명                                                    |
| ----------------- | ------ | ------------------------------------------------------- |
| `nickname`        | string | 이름                                                    |
| `email`           | string | 이메일. 없으면 null                                     |
| `settlementInfo`  | string | 정산정보. 없으면 null                                   |
| `profileImageUrl` | string | 카카오 프로필 사진 주소. 내 정보 조회(API-12)와 같은 값 |

```json
{
  "nickname": "바다",
  "email": "haneul@example.com",
  "settlementInfo": "회비는 당일 현금으로",
  "profileImageUrl": "https://(카카오 프로필 사진 주소)"
}
```

- 이메일과 정산정보는 보내지 않거나 null, 빈 글자면 지워짐. 이름은 비울 수 없음
- 값의 앞뒤 공백은 떼고 저장함
- `profileImageUrl`은 응답에만 있고 요청으로는 받지 않음

### API-21 로그아웃

- `POST /api/v1/auth/logout`
- 화면: 피그마 5-3
- 권한: **회원** / CSRF 토큰 필요
- 문서 상태: 제안 / 검토 제안: 픽스 후보

**요청** 본문 없음

**응답 204** 본문 없음

- 로그인하지 않은 요청에도 204 (권한 표기의 예외. 백엔드 실제 동작 확인 필요)

### API-16 회원 탈퇴

- `DELETE /api/v1/users/me`
- 화면: 피그마 5-3
- 권한: **회원** / CSRF 토큰 필요
- 문서 상태: 제안 / 검토 제안: 보류
- 에러: `UNAUTHENTICATED`, `WITHDRAWAL_FAILED`

**요청** 본문 없음

**응답 204** 본문 없음

- 그 회원이 만든 이벤트와 응답·체크리스트·사진이 함께 지워짐
- 성공하면 세션과 세션 쿠키도 지워져 로그아웃된 상태가 됨
- 중간에 실패하면 502 `WITHDRAWAL_FAILED`. 화면은 다시 시도하도록 안내하고, 다시 보내면 남은 단계가 이어짐
- 요청 한 번으로 끝남. 카카오 로그인을 다시 거치지 않음
- 구현 전

## 초대장 만들기

부르는 순서 (백엔드 안, 프론트엔드 합의 전): 사진 올릴 주소 받기(API-19) → 받은 주소로 S3에 사진을 직접 올림 → 「준비까지 한 번에」를 고른 회원이면 AI 체크리스트 생성(API-02) → [초대장 완성하기]에서 이벤트 만들기(API-01)에 체크리스트와 리마인드를 함께 보냄

만든 뒤의 리마인드 설정과 수정은 API-14

### API-19 초대장 사진 올리기

- `POST /api/v1/images`
- 화면: 피그마 3-2
- 권한: **공개** / CSRF 토큰 불필요
- 문서 상태: 미정 (올리는 방식은 프론트엔드와 합의함. 요청·응답 모양은 백엔드가 정함, 프론트엔드 합의 전) / 검토 제안: 보류
- 에러: `VALIDATION_FAILED`, `FILE_TOO_LARGE`, `UNSUPPORTED_FILE_TYPE`, `TOO_MANY_ATTEMPTS`

**요청** 파일은 보내지 않음

| 필드          | 타입   | 필수     | 설명                                            |
| ------------- | ------ | -------- | ----------------------------------------------- |
| `contentType` | string | **필수** | `image/jpeg`, `image/png`, `image/webp` 중 하나 |
| `size`        | number | **필수** | 파일 크기(바이트). 5MB 이하                     |

```json
{
  "contentType": "image/jpeg",
  "size": 348211
}
```

**응답 201**

| 필드        | 타입   | 설명                                       |
| ----------- | ------ | ------------------------------------------ |
| `uploadUrl` | string | 파일을 올릴 S3 주소. 5분 동안만 쓸 수 있음 |
| `photoKey`  | string | 이벤트 만들기(API-01)에 보낼 값            |
| `photoUrl`  | string | 올린 뒤 사진이 보이는 주소                 |

```json
{
  "uploadUrl": "https://(S3에 올릴 주소)",
  "photoKey": "(서버가 만든 값)",
  "photoUrl": "https://(사진 주소)"
}
```

**이어서 S3에 올리기** 화면이 직접 보냄. 서버를 거치지 않음

- `PUT {uploadUrl}`, 본문은 파일 그대로
- `Content-Type` 헤더는 위에서 보낸 `contentType`과 같게
- S3가 거절하면 이 문서의 에러 형식(JSON)이 아닌 응답이 옴
- S3 PUT 성공 후 API-01·05에 `photoKey`를 보내면 서버가 파일을 확인합니다.
- `uploadUrl`은 5분 동안만 쓸 수 있음. 받은 뒤 바로 올림
- 미연결 사진 자동 정리는 현재 서버 main에서 구현이 확인되지 않았습니다. 업로드 URL의 5분 유효 기간과 사진 보관 기간은 별개입니다.
- HEIC는 받지 않음. 화면이 파일 선택의 `accept`로 JPEG로 올리게 하고, `.heic` 원본은 화면이 막음
- 같은 IP에서 최근 10분 동안 20번까지 받음. 넘으면 429 `TOO_MANY_ATTEMPTS` (최신 Notion 명세, 2026-12-15 확인)
- 입력 오류나 발급 실패로 끝난 요청도 횟수에 넣음. 429로 거절된 요청은 넣지 않아 기다리는 시간이 늘지 않음
- 횟수는 서버 메모리에 두어 서버가 다시 켜지면 초기화됨
- 운영 프록시 IP 식별은 확인 필요합니다. 원문: https://app.notion.com/p/7ff7d37692d6831694b201cc954d4293
- 화면은 사진 크기를 줄이지 않고 원본을 올림. 5MB를 넘으면 요청하기 전에 막고 토스트로 안내 (2026-12-08 확정)

### API-02 AI 체크리스트 생성·재생성

- `POST /api/v1/checklist/generate`
- 화면: 피그마 7-1
- 권한: **회원** / CSRF 토큰 필요
- 문서 상태: 제안 / 검토 제안: 보류
- 에러: `AI_GENERATION_FAILED`, `VALIDATION_FAILED`, `UNAUTHENTICATED`, `TOO_MANY_ATTEMPTS`

**요청**

| 필드              | 타입     | 필수     | 설명                                  |
| ----------------- | -------- | -------- | ------------------------------------- |
| `eventType`       | string   | **필수** | 모임 유형. 값은 API-01과 같음         |
| `customEventType` | string   | 조건부   | 유형이 `CUSTOM`일 때 사용자가 쓴 글자 |
| `title`           | string   | **필수** | 제목                                  |
| `eventAt`         | datetime | 선택     | 날짜와 시작 시각                      |
| `place`           | string   | 선택     | 장소                                  |

```json
{
  "eventType": "BIRTHDAY",
  "customEventType": null,
  "title": "지우 생일 파티",
  "eventAt": "2027-01-16T18:30:00+09:00",
  "place": "성수동 루프탑"
}
```

**응답 200**

| 필드              | 타입   | 설명                |
| ----------------- | ------ | ------------------- |
| `items`           | array  | 만든 항목 목록. 8개 |
| `items[].content` | string | 항목명              |

```json
{
  "items": [
    { "content": "케이크 주문" },
    { "content": "풍선 장식" },
    { "content": "생일 초 준비" },
    { "content": "선물 준비" },
    { "content": "장소 예약 확인" },
    { "content": "음료·간식 준비" },
    { "content": "포토존 꾸미기" },
    { "content": "참석 인원 확인" }
  ]
}
```

- 서버에 저장하지 않음. 저장은 이벤트 만들기(API-01)에서 함
- 이벤트를 만들기 전의 추가·수정·삭제는 화면이 들고 있는 목록에서 처리
- 항목은 항상 8개. 항목명은 22자 이하
- 10초 안에 만들지 못하거나 8개를 채우지 못하면 `AI_GENERATION_FAILED`. 서버는 다시 시도하지 않음
- OpenAI 오류·타임아웃·OpenAI 한도 소진(429)도 모두 502 `AI_GENERATION_FAILED`로 통일해 줌. 429 `TOO_MANY_ATTEMPTS`는 서비스 자체 제한(API-02·22 합산 회원당 10분 10회 초과)일 때만 (2026-12-15 API-02·22 명세 확인)
- 한 회원의 API-02·22 실제 AI 호출 합계가 10분 10회를 넘으면 429 `TOO_MANY_ATTEMPTS`. 재생성 총 횟수는 따로 제한하지 않음
- 구현 전
- 보류 이유: 위 호출 순서가 프론트엔드 합의 전

### API-01 이벤트 만들기

- `POST /api/v1/events`
- 화면: 피그마 3-4의 「초대장 완성하기」. 보내는 값은 3-1, 3-2, 7-1~7-3, 2-3에서 입력한 것
- 권한: **공개** 또는 **회원** / CSRF 토큰 필요
- 기준: Notion API 명세서 최종본 V2 (1), API-01 (2026-12-15 확인)
- 에러: `VALIDATION_FAILED`, `UNAUTHENTICATED`, `USER_NOT_FOUND`, `FILE_TOO_LARGE`, `UNSUPPORTED_FILE_TYPE`

**요청**

| 필드                           | 타입     | 필수     | 설명                                                                                                           |
| ------------------------------ | -------- | -------- | -------------------------------------------------------------------------------------------------------------- |
| `eventType`                    | string   | **필수** | 모임 유형                                                                                                      |
| `customEventType`              | string   | 조건부   | 유형이 `CUSTOM`일 때 사용자가 쓴 글자                                                                          |
| `title`                        | string   | **필수** | 제목                                                                                                           |
| `eventAt`                      | datetime | **필수** | 날짜와 시작 시각                                                                                               |
| `place`                        | string   | **필수** | 장소                                                                                                           |
| `rsvpDeadline`                 | date     | 선택     | 응답 마감일. 오늘부터 고를 수 있음. 없으면 행사 당일까지 응답                                                  |
| `settlementInfo`               | string   | 선택     | 정산 정보                                                                                                      |
| `fee`                          | number   | 선택     | 참가비(원). 1~9,999,999의 정수                                                                                 |
| `photoKey`                     | string   | 선택     | S3 업로드를 완료한 API-19의 사진 키                                                                            |
| `checklistItems`               | array    | 선택     | 체크리스트. 회원만. 50개까지                                                                                   |
| `checklistItems[].content`     | string   | **필수** | 항목명                                                                                                         |
| `checklistItems[].memo`        | string   | 선택     | 메모                                                                                                           |
| `checklistItems[].purchaseUrl` | string   | 선택     | 구매링크. `http://` 또는 `https://`로 시작, 2,000자 이하                                                       |
| `checklistItems[].isDone`      | boolean  | 선택     | 완료 여부. 없으면 false                                                                                        |
| `reminder`                     | object   | 선택     | 리마인드. 라이트 호스트도 보냄. 없으면 리마인드를 만들지 않음                                                  |
| `reminder.reminderAt`          | datetime | **필수** | 보낼 시각. 화면이 「언제」 칩과 시·분으로 계산. 지금보다 뒤이고 행사 시작보다 앞                               |
| `reminder.title`               | string   | **필수** | 메일 제목                                                                                                      |
| `reminder.message`             | string   | **필수** | 메일 본문                                                                                                      |
| `settlementReminder`           | object   | 선택     | 정산 리마인드. `reminder`와 같은 `reminderAt`·`title`·`message`. 참가비나 정산 정보가 있어야 함. 비회원도 가능 |

```json
{
  "eventType": "BIRTHDAY",
  "customEventType": null,
  "title": "지우 생일 파티",
  "eventAt": "2027-01-16T18:30:00+09:00",
  "place": "성수동 루프탑",
  "rsvpDeadline": "2027-01-10",
  "settlementInfo": "회비는 당일 현금으로",
  "fee": 15000,
  "photoKey": "(API-19가 준 값)",
  "checklistItems": [
    {
      "content": "케이크 주문",
      "memo": "초 3개",
      "purchaseUrl": "https://example.com/cake",
      "isDone": false
    }
  ],
  "reminder": {
    "reminderAt": "2027-01-15T10:00:00+09:00",
    "title": "내일 지우 생일 파티가 있어요",
    "message": "내일 저녁 6시 30분, 성수동 루프탑에서 만나요"
  }
}
```

**응답 201**

| 필드        | 타입   | 설명                                               |
| ----------- | ------ | -------------------------------------------------- |
| `eventId`   | number | 이벤트 id                                          |
| `shareCode` | string | 초대장 링크에 쓰는 값                              |
| `hostCode`  | string | 관리 코드. 라이트 호스트일 때만 있고 회원이면 null |

```json
{
  "eventId": 12,
  "shareCode": "(초대장 링크에 쓰는 값)",
  "hostCode": "(라이트 호스트일 때만)"
}
```

- 로그인한 요청이면 회원 호스트의 이벤트, 로그인하지 않은 요청이면 라이트 호스트의 이벤트가 됨
- `hostCode`는 라이트 호스트일 때만, 이 응답에서 한 번만 줌. 다시 받을 수 없으므로 화면이 이때 보여 줘야 함
- 이벤트, 체크리스트, 리마인드를 한 번에 저장함. `reminder`·`settlementReminder` 값이 잘못되면 이벤트도 만들어지지 않고 `VALIDATION_FAILED`
- S3 업로드 완료 후 API-19의 `photoKey`를 보냅니다. 없거나 잘못됐거나 재사용한 키는 `VALIDATION_FAILED`(`errors[].field`: `photoKey`)입니다.
- `eventType` 값: `BIRTHDAY` 생일, `HOUSE_PARTY` 홈파티·집들이, `GRADUATION` 졸업전시회·졸업식, `BRIDAL_SHOWER` 브라이덜 샤워, `CLUB` 동호회, `FAREWELL_WELCOME` 송별회·환영회, `FIRST_BIRTHDAY` 돌잔치, `STUDY_SEMINAR` 스터디·세미나, `RECITAL` 발표회, `YEAR_END_PARTY` 연말파티, `CHRISTMAS_PARTY` 크리스마스 파티, `CUSTOM` 직접 입력
- `eventAt`은 지금보다 뒤여야 함. 화면이 시작 시간을 `HH:mm` 또는 시간 선택기로 검증한 뒤 날짜와 합쳐 `+09:00`을 포함한 ISO-8601로 바꿔 보냄 (2026-12-08 확정)
- 무효 세션 또는 비회원의 비어 있지 않은 체크리스트는 401 `UNAUTHENTICATED`입니다. 회원 세션 만료를 라이트 호스트 생성으로 자동 재전송하지 않습니다.
- `fee`가 0, 음수, 소수, 천만 이상이면 `VALIDATION_FAILED`
- 라이트 호스트도 CSRF 토큰을 실음
- XSRF 쿠키는 첫 요청부터 헤더에 전달합니다. 토큰 없는 첫 요청이 `CSRF_TOKEN_INVALID`이고 응답 후 쿠키가 발급됐다면 같은 요청을 한 번 재시도합니다.
- 원문: https://app.notion.com/p/8607d37692d682a3bb3281a8feed4303

### API-14 리마인드 설정 (PUT)

- `PUT /api/v1/events/{eventId}/reminder` (회원)
- `PUT /api/v1/host/reminder` (라이트 호스트. 관리 코드를 `X-Host-Code` 헤더로 실음)
- 화면: 피그마 2-3. 들어오는 곳은 4-2(만든 뒤)
- 권한: **회원 + 본인 이벤트**, 또는 **관리 코드** / CSRF 토큰은 회원 경로만 필요
- 2026-12-16 최신 API 명세서 V2의 회원·라이트 GET·PUT 계약 기준으로 FE 연동
- 에러: `VALIDATION_FAILED`, `EVENT_NOT_FOUND`, `FORBIDDEN`, `HOST_CODE_INVALID`, `TOO_MANY_ATTEMPTS`, `REMINDER_CLOSED`, `REMINDER_ALREADY_SENT`, `REMINDER_DISPATCH_STARTED`, `UNAUTHENTICATED`, `CSRF_TOKEN_INVALID` (뒤의 두 코드는 회원 경로)

**요청**

| 필드         | 타입     | 필수     | 설명                                           |
| ------------ | -------- | -------- | ---------------------------------------------- |
| `reminderAt` | datetime | **필수** | 보낼 시각. 화면이 「언제」 칩과 시·분으로 계산 |
| `title`      | string   | **필수** | 메일 제목                                      |
| `message`    | string   | **필수** | 메일 본문                                      |

```json
{
  "reminderAt": "2027-01-15T10:00:00+09:00",
  "title": "내일 지우 생일 파티가 있어요",
  "message": "내일 저녁 6시 30분, 성수동 루프탑에서 만나요"
}
```

**응답 200** 저장된 값

| 필드         | 타입     | 설명      |
| ------------ | -------- | --------- |
| `reminderAt` | datetime | 보낼 시각 |
| `title`      | string   | 메일 제목 |
| `message`    | string   | 메일 본문 |

```json
{
  "reminderAt": "2027-01-15T10:00:00+09:00",
  "title": "내일 지우 생일 파티가 있어요",
  "message": "내일 저녁 6시 30분, 성수동 루프탑에서 만나요"
}
```

- `reminderAt`은 지금보다 뒤이고 행사 시작보다 앞. 아니면 `VALIDATION_FAILED`
- 행사 시작 뒤에는 409 `REMINDER_CLOSED`. 발송 처리가 끝난 뒤(`SENT`)에는 `REMINDER_ALREADY_SENT`, 보내는 중이면 `REMINDER_DISPATCH_STARTED`
- 문구 칸은 빈칸으로 시작함
- 이벤트를 만든 뒤에 처음 설정하거나 바꿀 때 씀. 만들 때 정한 값은 API-01의 `reminder`로 보냄
- 호스트가 설정하지 않으면 리마인드를 보내지 않음
- 참석(`ATTENDING`)으로 응답하고 이메일을 넣은 게스트에게만 보냄. 불참 응답은 이메일을 넣었어도 보내지 않음. 보낼 시각 뒤에 들어온 응답에도 보내지 않음
- 회원 경로는 세션 인증, 라이트 경로는 관리 코드 헤더 인증. GET은 모두 CSRF 불필요, PUT은 회원만 필요

### API-14 리마인드 조회 (GET)

- `GET /api/v1/events/{eventId}/reminder` (회원)
- `GET /api/v1/host/reminder` (라이트 호스트. 관리 코드를 `X-Host-Code` 헤더로 실음)
- 화면: 피그마 2-3. 4-2에서 고치러 들어올 때
- 권한: **회원 + 본인 이벤트**, 또는 **관리 코드**
- 2026-12-16 최신 API 명세서 V2의 회원·라이트 GET·PUT 계약 기준으로 FE 연동
- 에러: `EVENT_NOT_FOUND`, `FORBIDDEN`, `HOST_CODE_INVALID`, `TOO_MANY_ATTEMPTS`, `REMINDER_CLOSED`, `UNAUTHENTICATED` (회원 경로)

**요청** 본문 없음

**응답 200**

| 필드         | 타입     | 설명      |
| ------------ | -------- | --------- |
| `reminderAt` | datetime | 보낼 시각 |
| `title`      | string   | 메일 제목 |
| `message`    | string   | 메일 본문 |

```json
{
  "reminderAt": "2027-01-15T10:00:00+09:00",
  "title": "내일 지우 생일 파티가 있어요",
  "message": "내일 저녁 6시 30분, 성수동 루프탑에서 만나요"
}
```

**응답 204** 설정한 적이 없을 때. 본문 없음. 행사 시작 뒤에는 409 `REMINDER_CLOSED`

- 회원 경로는 세션 인증, 라이트 경로는 관리 코드 헤더 인증. GET은 모두 CSRF 불필요, PUT은 회원만 필요

### 정산 리마인드 설정·조회 (PUT, GET)

- `PUT /api/v1/events/{eventId}/settlement-reminder`
- `GET /api/v1/events/{eventId}/settlement-reminder`
- 화면: 피그마 2-3(정산). 1-3에서 들어올 때
- 권한: **회원 + 본인 이벤트** / PUT은 CSRF 토큰 필요. 라이트 호스트 경로는 없음
- 문서 상태: 2026-12-28 서버 Swagger 기준. API 번호는 아직 없음
- PUT 에러: `VALIDATION_FAILED`, `EVENT_NOT_FOUND`, `FORBIDDEN`, `REMINDER_CLOSED`, `REMINDER_ALREADY_SENT`, `REMINDER_DISPATCH_STARTED`, `UNAUTHENTICATED`, `CSRF_TOKEN_INVALID`
- GET 에러: `EVENT_NOT_FOUND`, `FORBIDDEN`, `REMINDER_CLOSED`, `UNAUTHENTICATED`

**요청·응답 200** API-14와 같은 `reminderAt`·`title`(28자)·`message`(81자)

**응답 204** 조회에서 설정한 적이 없을 때. 본문 없음

- 새로 예약하려면 참가비나 정산 정보가 하나 이상 있어야 함. 아직 보내지 않은 기존 예약은 둘 다 지운 상태에서도 수정할 수 있음 (서버 Swagger 기준)
- `reminderAt`은 행사 시작 후 당일 또는 다음 날이고, 지금보다 뒤이며 행사 시작 +48시간보다 앞. 아니면 `VALIDATION_FAILED`
- 행사 시작 +48시간부터 409 `REMINDER_CLOSED`
- 이벤트를 만들 때 정한 값은 API-01의 `settlementReminder`로 보냄
- 이 조회·설정 API는 회원 전용. 생성 중(API-01 `settlementReminder`)에는 비회원도 설정할 수 있음 (2026-12-29 BE 확인)

## 게스트

### API-06 초대장 조회

- `GET /api/v1/invitations/{shareCode}`
- 화면: 피그마 2-1
- 권한: **공개**
- 문서 상태: 미정 (백엔드가 정함, 프론트엔드 합의 전) / 검토 제안: 픽스 후보
- 에러: `INVITATION_NOT_FOUND`, `EVENT_EXPIRED`

**요청** 본문 없음

**응답 200**

| 필드              | 타입     | 설명                                                         |
| ----------------- | -------- | ------------------------------------------------------------ |
| `eventType`       | string   | 모임 유형                                                    |
| `customEventType` | string   | 직접 입력한 유형. 유형이 `CUSTOM`이 아니면 null              |
| `title`           | string   | 제목                                                         |
| `eventAt`         | datetime | 날짜와 시작 시각                                             |
| `place`           | string   | 장소                                                         |
| `photoUrl`        | string   | 사진 주소. 없으면 null                                       |
| `fee`             | number   | 참가비(원). 없으면 null                                      |
| `settlementInfo`  | string   | 정산 정보. 없으면 null                                       |
| `rsvpDeadline`    | date     | 응답 마감일. 없으면 null                                     |
| `rsvpOpen`        | boolean  | 지금 응답할 수 있는지. 화면은 마감 규칙을 따로 계산하지 않음 |
| `edited`          | boolean  | 호스트가 수정한 적이 있는지. 「수정됨」 표시에 씀            |

```json
{
  "eventType": "BIRTHDAY",
  "customEventType": null,
  "title": "지우 생일 파티",
  "eventAt": "2027-01-16T18:30:00+09:00",
  "place": "성수동 루프탑",
  "photoUrl": "https://(사진 주소)",
  "fee": 15000,
  "settlementInfo": "회비는 당일 현금으로",
  "rsvpDeadline": "2027-01-10",
  "rsvpOpen": true,
  "edited": false
}
```

- `fee`와 `settlementInfo`는 각각 따로 줌. 값이 있는 것만 보여 주고 null이면 숨김
- 응답은 응답 마감일과 행사일 중 빠른 날까지 받음. 마감일이 없으면 행사 당일까지
- 게스트 이메일은 주지 않음
- 행사 시작 +48시간부터 410 `EVENT_EXPIRED`. 응답이 마감돼도 그 전까지는 조회됨

### API-07 참석 응답

- `POST /api/v1/invitations/{shareCode}/rsvps`
- 화면: 피그마 2-1
- 권한: **공개** / CSRF 토큰 불필요
- 문서 상태: 제안 / 검토 제안: 픽스 후보
- 에러: `VALIDATION_FAILED`, `INVITATION_NOT_FOUND`, `RSVP_CLOSED`

**요청**

| 필드         | 타입   | 필수     | 설명                        |
| ------------ | ------ | -------- | --------------------------- |
| `name`       | string | **필수** | 게스트 이름                 |
| `attendance` | string | **필수** | `ATTENDING` 또는 `DECLINED` |
| `email`      | string | 선택     | 리마인드 메일을 받을 주소   |

```json
{
  "name": "하늘",
  "attendance": "ATTENDING",
  "email": "haneul@example.com"
}
```

**응답 201** 본문 없음

- 같은 이름으로 다시 제출해도 막지 않고 새 응답으로 쌓임
- 응답을 고치는 기능은 없음. 같은 브라우저에서 이미 응답했으면 입력칸을 숨기는 것은 화면 쪽 처리

## 호스트

### API-09 내 모임 목록 (GET)

- `GET /api/v1/events`
- 화면: 피그마 5-1(홈), 5-2(내 모임)
- 권한: **회원**
- 문서 상태: 미정 (백엔드가 정함, 프론트엔드 합의 전) / 검토 제안: 픽스 후보
- 에러: `VALIDATION_FAILED`, `UNAUTHENTICATED`

**요청** 쿼리. 본문 없음

| 필드     | 타입   | 필수 | 설명                               |
| -------- | ------ | ---- | ---------------------------------- |
| `status` | string | 선택 | `IN_PROGRESS` 또는 `DONE`          |
| `page`   | number | 선택 | 페이지 번호. 0부터. 없으면 0       |
| `size`   | number | 선택 | 한 번에 받을 개수. 1~50. 없으면 10 |

**응답 200**

| 필드                               | 타입     | 설명                                                                         |
| ---------------------------------- | -------- | ---------------------------------------------------------------------------- |
| `items`                            | array    | 카드 목록                                                                    |
| `items[].eventId`                  | number   | 이벤트 id                                                                    |
| `items[].eventType`                | string   | 모임 유형                                                                    |
| `items[].customEventType`          | string   | 직접 입력한 유형. 유형이 `CUSTOM`이 아니면 null                              |
| `items[].title`                    | string   | 제목                                                                         |
| `items[].eventAt`                  | datetime | 날짜와 시작 시각                                                             |
| `items[].status`                   | string   | `IN_PROGRESS` 또는 `DONE`                                                    |
| `items[].settlementReminderStatus` | string   | 정산 리마인드. `NONE` 설정 안 함, `PENDING` 보내기 전, `SENT` 발송 처리 끝남 |
| `hasNext`                          | boolean  | 다음 페이지가 있는지                                                         |

```json
{
  "items": [
    {
      "eventId": 12,
      "eventType": "BIRTHDAY",
      "customEventType": null,
      "title": "지우 생일 파티",
      "eventAt": "2027-01-16T18:30:00+09:00",
      "status": "IN_PROGRESS",
      "settlementReminderStatus": "NONE"
    }
  ],
  "hasNext": false
}
```

- 주최한 이벤트만 나옴
- 화면 5-2의 「참여자」 뱃지에 줄 값이 없음
- 1년이 지난 이벤트는 나오지 않음
- 홈(5-1)도 이 목록을 `size`로 줄여 씀
- 전체 개수와 전체 페이지 수는 주지 않음
- 정렬: `IN_PROGRESS`는 가까운 행사부터, `DONE`은 최근 행사부터. `status`가 없으면 전체를 최근 행사부터
- 행사 다음 날 00:00(KST)부터 `DONE`
- 빈 목록이나 범위를 넘은 페이지는 `items: []`, `hasNext: false`
- `page`·`size`·`status` 값이 잘못되면 `VALIDATION_FAILED`

### API-09 내 모임 상세 (GET)

- `GET /api/v1/events/{eventId}`
- 화면: 피그마 6-1(나의 초대장), 1-3(완료된 이벤트)
- 권한: **회원 + 본인 이벤트**
- 문서 상태: 제안 / 검토 제안: 픽스 후보
- 에러: `EVENT_NOT_FOUND`, `FORBIDDEN`

**요청** 본문 없음

**응답 200**

| 필드                       | 타입     | 설명                                                                         |
| -------------------------- | -------- | ---------------------------------------------------------------------------- |
| `eventId`                  | number   | 이벤트 id                                                                    |
| `shareCode`                | string   | 초대장 링크에 쓰는 값                                                        |
| `eventType`                | string   | 모임 유형                                                                    |
| `customEventType`          | string   | 직접 입력한 유형. 유형이 `CUSTOM`이 아니면 null                              |
| `title`                    | string   | 제목                                                                         |
| `eventAt`                  | datetime | 날짜와 시작 시각                                                             |
| `place`                    | string   | 장소                                                                         |
| `rsvpDeadline`             | date     | 응답 마감일. 없으면 null                                                     |
| `photoUrl`                 | string   | 사진 주소. 없으면 null                                                       |
| `photoKey`                 | string   | 사진의 키. 초대장 수정(API-05)에서 사진을 그대로 둘 때 돌려보냄. 없으면 null |
| `fee`                      | number   | 참가비(원). 없으면 null. 행사 시작 +48시간부터 null                          |
| `settlementInfo`           | string   | 정산 정보. 없으면 null. 행사 시작 +48시간부터 null                           |
| `status`                   | string   | `IN_PROGRESS` 또는 `DONE`                                                    |
| `edited`                   | boolean  | 호스트가 수정한 적이 있는지                                                  |
| `attendingCount`           | number   | 참석 인원 수. 진행 중이면 null, 완료면 참석 응답 수                          |
| `settlementReminderStatus` | string   | 정산 리마인드. `NONE` 설정 안 함, `PENDING` 보내기 전, `SENT` 발송 처리 끝남 |

```json
{
  "eventId": 12,
  "shareCode": "(초대장 링크에 쓰는 값)",
  "eventType": "BIRTHDAY",
  "customEventType": null,
  "title": "지우 생일 파티",
  "eventAt": "2027-01-16T18:30:00+09:00",
  "place": "성수동 루프탑",
  "rsvpDeadline": "2027-01-10",
  "photoUrl": "https://(사진 주소)",
  "photoKey": "(사진의 키)",
  "fee": 15000,
  "settlementInfo": "회비는 당일 현금으로",
  "status": "DONE",
  "edited": false,
  "attendingCount": 8,
  "settlementReminderStatus": "NONE"
}
```

- 행사 시작 +1년부터 404 `EVENT_NOT_FOUND`
- `attendingCount`는 완료된 이벤트의 「총 N명이 함께했어요」에 씀
- 행사 시작 +48시간 뒤에도 200으로 조회됨. 참가비와 정산 정보만 null
- 행사 다음 날 00:00 ~ +48시간에는 완료(`DONE`) 이벤트여도 `fee`·`settlementInfo`가 아직 내려옴. 1-3 완료된 이벤트 화면은 이 두 값을 그리지 않고, 정산 리마인드 버튼을 보여 줄지 판단할 때만 씀

### API-05 초대장 수정

- `PUT /api/v1/events/{eventId}`
- 화면: 피그마 6-1의 「수정하기」
- 권한: **회원 + 본인 이벤트** / CSRF 토큰 필요
- 문서 상태: 제안 / 검토 제안: 보류
- 에러: `VALIDATION_FAILED`, `EVENT_NOT_FOUND`, `FORBIDDEN`, `EVENT_ENDED`, `FILE_TOO_LARGE`, `UNSUPPORTED_FILE_TYPE`

**요청** 값을 항상 함께 보냄

| 필드             | 타입     | 필수     | 설명                                                                                                            |
| ---------------- | -------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| `title`          | string   | **필수** | 제목                                                                                                            |
| `eventAt`        | datetime | **필수** | 날짜와 시작 시각                                                                                                |
| `place`          | string   | **필수** | 장소                                                                                                            |
| `rsvpDeadline`   | date     | 선택     | 응답 마감일. 없으면 지워짐                                                                                      |
| `settlementInfo` | string   | 선택     | 정산 정보. 없으면 지워짐                                                                                        |
| `fee`            | number   | 선택     | 참가비(원). 1~9,999,999의 정수. 없으면 지워짐                                                                   |
| `photoKey`       | string   | 선택     | 그대로 두려면 상세 조회(API-09)가 준 값을 그대로, 바꾸려면 사진 올리기(API-19)가 준 새 값. 없으면 사진이 지워짐 |

```json
{
  "title": "지우 생일 파티",
  "eventAt": "2027-01-16T18:30:00+09:00",
  "place": "성수동 2층 라운지",
  "rsvpDeadline": "2027-01-10",
  "settlementInfo": "회비는 당일 현금으로",
  "fee": 15000,
  "photoKey": "(상세 조회가 준 값)"
}
```

**응답 200** 바뀐 이벤트. 내 모임 상세(API-09)와 같은 모양

| 필드              | 타입     | 설명                                                                         |
| ----------------- | -------- | ---------------------------------------------------------------------------- |
| `eventId`         | number   | 이벤트 id                                                                    |
| `shareCode`       | string   | 초대장 링크에 쓰는 값. 바뀌지 않음                                           |
| `eventType`       | string   | 모임 유형                                                                    |
| `customEventType` | string   | 직접 입력한 유형. 유형이 `CUSTOM`이 아니면 null                              |
| `title`           | string   | 제목                                                                         |
| `eventAt`         | datetime | 날짜와 시작 시각                                                             |
| `place`           | string   | 장소                                                                         |
| `rsvpDeadline`    | date     | 응답 마감일. 없으면 null                                                     |
| `photoUrl`        | string   | 사진 주소. 없으면 null                                                       |
| `photoKey`        | string   | 사진의 키. 초대장 수정(API-05)에서 사진을 그대로 둘 때 돌려보냄. 없으면 null |
| `fee`             | number   | 참가비(원). 없으면 null                                                      |
| `settlementInfo`  | string   | 정산 정보. 없으면 null                                                       |
| `status`          | string   | `IN_PROGRESS` 또는 `DONE`                                                    |
| `edited`          | boolean  | 수정한 적이 있는지. 수정에 성공하면 true                                     |
| `attendingCount`  | number   | 참석 인원 수. 수정할 수 있는 동안에는 늘 null                                |

```json
{
  "eventId": 12,
  "shareCode": "(초대장 링크에 쓰는 값)",
  "eventType": "BIRTHDAY",
  "customEventType": null,
  "title": "지우 생일 파티",
  "eventAt": "2027-01-16T18:30:00+09:00",
  "place": "성수동 2층 라운지",
  "rsvpDeadline": "2027-01-10",
  "photoUrl": "https://(사진 주소)",
  "photoKey": "(사진의 키)",
  "fee": 15000,
  "settlementInfo": "회비는 당일 현금으로",
  "status": "IN_PROGRESS",
  "edited": true,
  "attendingCount": null
}
```

- 행사 다음 날 00:00(KST)부터 `EVENT_ENDED`로 막음
- `eventAt`과 `rsvpDeadline`은 값을 바꿀 때만 검사함(일시는 지금보다 뒤, 마감일은 오늘부터). 바꾸지 않은 지난 값은 그대로 보내도 됨
- 리마인드는 여기서 바꾸지 않음. API-14를 씀
- 선택 값(응답 마감일, 정산 정보, 참가비, 사진)은 보내지 않으면 지워짐. 사진을 그대로 두려면 상세 조회(API-09)가 준 `photoKey`를 그대로 보냄
- `photoKey`를 바꾸면 API-01처럼 서버가 S3의 파일을 확인하고 같은 에러로 답함. 저장된 것과 같은 값이면 확인하지 않음
- 유형은 수정할 수 없음. 체크리스트도 여기서 바꾸지 않음 (받는 값의 목록은 AI 초안)
- `eventAt`을 바꾸면 발송 시작 전인 게스트 리마인드와 정산 리마인드가 모두 취소됨. 다시 보내려면 각각 새로 설정. 발송이 시작됐거나 끝난 리마인드는 그대로 (정산 리마인드는 2026-12-28 BE 확인)
- 참가비와 정산 정보를 모두 지워도 정산 리마인드 예약은 유지되고, 발송 조건이 되면 메일이 발송됨 (2026-12-28 BE 확인)
- `eventAt`을 바꿨을 때 응답 마감일이 새 행사일보다 늦으면 마감일이 지워짐
- 위 두 가지가 일어났는지는 응답에 따로 표시하지 않음
- 구현 전

### API-08 참석현황 (회원 호스트)

- `GET /api/v1/events/{eventId}/rsvps`
- 화면: 피그마 4-2
- 권한: **회원 + 본인 이벤트**
- 문서 상태: 미정 (PM 요청과 백엔드 결정, 프론트엔드 합의 전) / 검토 제안: 픽스 후보
- 에러: `EVENT_NOT_FOUND`, `FORBIDDEN`, `EVENT_EXPIRED`

**요청** 본문 없음

**응답 200**

| 필드                  | 타입     | 설명                                                          |
| --------------------- | -------- | ------------------------------------------------------------- |
| `title`               | string   | 제목                                                          |
| `eventAt`             | datetime | 날짜와 시작 시각                                              |
| `reminderStatus`      | string   | `NONE` 설정 안 함, `PENDING` 보내기 전, `SENT` 발송 처리 끝남 |
| `attendingCount`      | number   | 참석 인원 수                                                  |
| `declinedCount`       | number   | 불참 인원 수                                                  |
| `rsvps`               | array    | 응답 목록                                                     |
| `rsvps[].rsvpId`      | number   | 응답 ID (int64). 목록 key용 (2026-12-15 BE OpenAPI 반영 확인) |
| `rsvps[].name`        | string   | 게스트 이름                                                   |
| `rsvps[].email`       | string   | 이메일. 넣지 않았으면 null                                    |
| `rsvps[].attendance`  | string   | `ATTENDING` 또는 `DECLINED`                                   |
| `rsvps[].respondedAt` | datetime | 응답 시각                                                     |

```json
{
  "title": "지우 생일 파티",
  "eventAt": "2027-01-16T18:30:00+09:00",
  "reminderStatus": "PENDING",
  "attendingCount": 1,
  "declinedCount": 1,
  "rsvps": [
    {
      "name": "하늘",
      "email": "haneul@example.com",
      "attendance": "ATTENDING",
      "respondedAt": "2027-01-03T10:12:00+09:00"
    },
    {
      "name": "바다",
      "email": null,
      "attendance": "DECLINED",
      "respondedAt": "2027-01-04T21:40:00+09:00"
    }
  ]
}
```

- 최근 응답부터 정렬. 나누지 않고 전부 줌
- 응답이 없으면 인원은 0, `rsvps`는 `[]`. 같은 이름의 응답도 각각 셈
- `reminderStatus`로 리마인드 버튼을 나눔. 행사가 시작했는지는 `eventAt`으로 판단
- `SENT`는 발송 처리가 끝났다는 뜻이고 모두에게 보내졌다는 뜻이 아님. 받을 사람이 없었거나, 일부 또는 전부 실패했거나, 행사가 먼저 시작돼 보내지 않았어도 `SENT`
- 행사 시작 +48시간부터 410 `EVENT_EXPIRED`, +1년부터 404 `EVENT_NOT_FOUND`

### API-10 참석현황 (라이트 호스트)

- `GET /api/v1/host/rsvps`
- 화면: 피그마 1-1(랜딩의 코드 입력 칸), 4-2
- 권한: **관리 코드** / CSRF 토큰 불필요
- 문서 상태: 제안 / 검토 제안: 픽스 후보
- 에러: `HOST_CODE_INVALID`, `TOO_MANY_ATTEMPTS`, `EVENT_EXPIRED`

**요청** 본문 없음. 관리 코드는 헤더로 보냄

| 헤더          | 필수     | 설명                            |
| ------------- | -------- | ------------------------------- |
| `X-Host-Code` | **필수** | 이벤트를 만들 때 받은 관리 코드 |

```json
X-Host-Code: (이벤트를 만들 때 받은 코드)
```

**응답 200**

| 필드                  | 타입     | 설명                                                          |
| --------------------- | -------- | ------------------------------------------------------------- |
| `title`               | string   | 제목                                                          |
| `eventAt`             | datetime | 날짜와 시작 시각                                              |
| `reminderStatus`      | string   | `NONE` 설정 안 함, `PENDING` 보내기 전, `SENT` 발송 처리 끝남 |
| `attendingCount`      | number   | 참석 인원 수                                                  |
| `declinedCount`       | number   | 불참 인원 수                                                  |
| `rsvps`               | array    | 응답 목록                                                     |
| `rsvps[].rsvpId`      | number   | 응답 ID (int64). 목록 key용 (2026-12-15 BE OpenAPI 반영 확인) |
| `rsvps[].name`        | string   | 게스트 이름                                                   |
| `rsvps[].email`       | string   | 이메일. 넣지 않았으면 null                                    |
| `rsvps[].attendance`  | string   | `ATTENDING` 또는 `DECLINED`                                   |
| `rsvps[].respondedAt` | datetime | 응답 시각                                                     |

```json
{
  "title": "지우 생일 파티",
  "eventAt": "2027-01-16T18:30:00+09:00",
  "reminderStatus": "PENDING",
  "attendingCount": 1,
  "declinedCount": 1,
  "rsvps": [
    {
      "name": "하늘",
      "email": "haneul@example.com",
      "attendance": "ATTENDING",
      "respondedAt": "2027-01-03T10:12:00+09:00"
    },
    {
      "name": "바다",
      "email": null,
      "attendance": "DECLINED",
      "respondedAt": "2027-01-04T21:40:00+09:00"
    }
  ]
}
```

- 응답 모양과 정렬, 48시간 뒤 차단, `SENT`의 뜻은 회원 참석현황(API-08)과 같음
- 행사 시작 +1년이 지나도 410 `EVENT_EXPIRED`. 정리 작업이 이벤트를 지운 뒤에는 코드로 찾을 수 없어 401 `HOST_CODE_INVALID`
- 헤더가 없거나 코드가 틀리면 401 `HOST_CODE_INVALID`, 여러 번 틀리면 429 `TOO_MANY_ATTEMPTS`
- 구현 전

## 준비보드

이벤트를 만든 뒤에 쓰는 것. 나의 초대장(6-1)의 「준비물 체크리스트」 버튼으로 들어옴. 완료된 모임에는 버튼을 두지 않음

행사 다음 날 00:00(KST)부터 항목 추가·수정·완료 체크·삭제는 409 `EVENT_ENDED`. 조회(API-03)는 계속 됨. 없는 항목이나 다른 이벤트의 항목은 404 `CHECKLIST_ITEM_NOT_FOUND`

### API-03 준비보드 조회

- `GET /api/v1/events/{eventId}/checklist`
- 화면: 피그마 7-1
- 권한: **회원 + 본인 이벤트**
- 문서 상태: 미정 (백엔드가 정함, 프론트엔드 합의 전) / 검토 제안: 보류
- 에러: `EVENT_NOT_FOUND`, `FORBIDDEN`

**요청** 본문 없음

**응답 200**

| 필드                  | 타입    | 설명                  |
| --------------------- | ------- | --------------------- |
| `items`               | array   | 항목 목록             |
| `items[].itemId`      | number  | 항목 id               |
| `items[].content`     | string  | 항목명                |
| `items[].memo`        | string  | 메모. 없으면 null     |
| `items[].purchaseUrl` | string  | 구매링크. 없으면 null |
| `items[].isDone`      | boolean | 완료 여부             |

```json
{
  "items": [
    {
      "itemId": 31,
      "content": "케이크 주문",
      "memo": "초 3개",
      "purchaseUrl": "https://example.com/cake",
      "isDone": false
    }
  ]
}
```

- 저장된 항목 전부를 만든 순서대로 줌. 완료 여부로 순서를 바꾸지 않음
- 항목이 없으면 `items: []`
- 조회는 AI를 부르지 않음. `items`가 비어 있을 때만 API-22를 부름. 최신 API-22는 생성 이력이 있으면 빈 목록을 반환하며, FE는 재생성을 반복하지 않음 (2026-12-15 API-22 원문 기준; API-03의 재생성 설명과 상충)
- 행사가 끝난 뒤에도 조회됨. 행사 시작 +1년부터 404 `EVENT_NOT_FOUND`

### API-04 항목 추가 (POST)

- `POST /api/v1/events/{eventId}/checklist/items`
- 화면: 피그마 7-2, 7-3 (이벤트를 만든 뒤)
- 권한: **회원 + 본인 이벤트** / CSRF 토큰 필요
- 문서 상태: 미정 (백엔드가 정함, 프론트엔드 합의 전) / 검토 제안: 보류
- 에러: `VALIDATION_FAILED`, `EVENT_NOT_FOUND`, `FORBIDDEN`, `EVENT_ENDED`

**요청**

| 필드          | 타입   | 필수     | 설명                                                     |
| ------------- | ------ | -------- | -------------------------------------------------------- |
| `content`     | string | **필수** | 항목명                                                   |
| `memo`        | string | 선택     | 메모                                                     |
| `purchaseUrl` | string | 선택     | 구매링크. `http://` 또는 `https://`로 시작, 2,000자 이하 |

```json
{
  "content": "케이크 주문",
  "memo": "초 3개",
  "purchaseUrl": "https://example.com/cake"
}
```

**응답 201** 만들어진 항목

| 필드          | 타입    | 설명                      |
| ------------- | ------- | ------------------------- |
| `itemId`      | number  | 항목 id                   |
| `content`     | string  | 항목명                    |
| `memo`        | string  | 메모. 없으면 null         |
| `purchaseUrl` | string  | 구매링크. 없으면 null     |
| `isDone`      | boolean | 완료 여부. 처음에는 false |

```json
{
  "itemId": 32,
  "content": "케이크 주문",
  "memo": "초 3개",
  "purchaseUrl": "https://example.com/cake",
  "isDone": false
}
```

- 값의 앞뒤 공백은 떼고 저장함. 빈 메모와 빈 구매링크는 null로 저장하고, 빈 항목명은 `VALIDATION_FAILED`. 항목 수정(PUT)도 같음
- 이벤트당 체크리스트는 최대 50개 (API-01과 같은 상한, 2026-12-08 확정). 넘었을 때의 에러 코드는 명세 v2에서 확인

### API-04 항목 수정 (PUT)

- `PUT /api/v1/events/{eventId}/checklist/items/{itemId}`
- 화면: 피그마 7-2, 7-3 (이벤트를 만든 뒤)
- 권한: **회원 + 본인 이벤트** / CSRF 토큰 필요
- 문서 상태: 미정 (백엔드가 정함, 프론트엔드 합의 전) / 검토 제안: 보류
- 에러: `VALIDATION_FAILED`, `EVENT_NOT_FOUND`, `FORBIDDEN`, `EVENT_ENDED`, `CHECKLIST_ITEM_NOT_FOUND`

**요청** 세 값을 항상 함께 보냄

| 필드          | 타입   | 필수     | 설명                                                                    |
| ------------- | ------ | -------- | ----------------------------------------------------------------------- |
| `content`     | string | **필수** | 항목명                                                                  |
| `memo`        | string | 선택     | 메모. 없으면 지워짐                                                     |
| `purchaseUrl` | string | 선택     | 구매링크. `http://` 또는 `https://`로 시작, 2,000자 이하. 없으면 지워짐 |

```json
{
  "content": "케이크 주문",
  "memo": "초 5개",
  "purchaseUrl": "https://example.com/cake"
}
```

**응답 200** 바뀐 항목

| 필드          | 타입    | 설명                  |
| ------------- | ------- | --------------------- |
| `itemId`      | number  | 항목 id               |
| `content`     | string  | 항목명                |
| `memo`        | string  | 메모. 없으면 null     |
| `purchaseUrl` | string  | 구매링크. 없으면 null |
| `isDone`      | boolean | 완료 여부             |

```json
{
  "itemId": 31,
  "content": "케이크 주문",
  "memo": "초 5개",
  "purchaseUrl": "https://example.com/cake",
  "isDone": false
}
```

- 완료 여부는 여기서 바꾸지 않음. 아래 완료 체크를 씀

### API-04 완료 체크 (PATCH)

- `PATCH /api/v1/events/{eventId}/checklist/items/{itemId}`
- 화면: 피그마 7-1 (이벤트를 만든 뒤)
- 권한: **회원 + 본인 이벤트** / CSRF 토큰 필요
- 문서 상태: 미정 (백엔드가 정함, 프론트엔드 합의 전) / 검토 제안: 보류
- 에러: `VALIDATION_FAILED`, `EVENT_NOT_FOUND`, `FORBIDDEN`, `EVENT_ENDED`, `CHECKLIST_ITEM_NOT_FOUND`

**요청**

| 필드     | 타입    | 필수     | 설명      |
| -------- | ------- | -------- | --------- |
| `isDone` | boolean | **필수** | 완료 여부 |

```json
{
  "isDone": true
}
```

**응답 200** 바뀐 항목

| 필드          | 타입    | 설명                  |
| ------------- | ------- | --------------------- |
| `itemId`      | number  | 항목 id               |
| `content`     | string  | 항목명                |
| `memo`        | string  | 메모. 없으면 null     |
| `purchaseUrl` | string  | 구매링크. 없으면 null |
| `isDone`      | boolean | 완료 여부             |

```json
{
  "itemId": 31,
  "content": "케이크 주문",
  "memo": "초 5개",
  "purchaseUrl": "https://example.com/cake",
  "isDone": true
}
```

- 같은 값을 다시 보내도 뒤집히지 않음

### API-04 항목 삭제 (DELETE)

- `DELETE /api/v1/events/{eventId}/checklist/items/{itemId}`
- 화면: 피그마 7-2, 7-3 (이벤트를 만든 뒤)
- 권한: **회원 + 본인 이벤트** / CSRF 토큰 필요
- 문서 상태: 미정 (백엔드가 정함, 프론트엔드 합의 전) / 검토 제안: 보류
- 에러: `EVENT_NOT_FOUND`, `FORBIDDEN`, `EVENT_ENDED`, `CHECKLIST_ITEM_NOT_FOUND`

**요청** 본문 없음

**응답 204** 본문 없음

### API-22 AI 체크리스트 생성·저장

- `POST /api/v1/events/{eventId}/checklist/generate`
- 화면: 피그마 6-1 → 7-1. 「초대장만」으로 만든 회원이 준비보드에 처음 들어올 때
- 권한: **회원 + 본인 이벤트** / CSRF 토큰 필요
- 문서 상태: 제안 / 검토 제안: 보류
- 에러: `AI_GENERATION_FAILED`, `EVENT_NOT_FOUND`, `FORBIDDEN`, `EVENT_ENDED`, `UNAUTHENTICATED`, `TOO_MANY_ATTEMPTS`

**요청** 본문 없음

**응답 201** 최초 생성·저장한 항목 8개. 기존 목록이 있으면 **200**과 그 목록. API-01 저장도 생성 이력으로 처리하며, 생성 후 전체 삭제한 경우 **200** `items: []`를 반환하고 다시 생성하지 않음. 모양은 준비보드 조회(API-03)와 같음

| 필드                  | 타입    | 설명                  |
| --------------------- | ------- | --------------------- |
| `items`               | array   | 항목 목록             |
| `items[].itemId`      | number  | 항목 id               |
| `items[].content`     | string  | 항목명                |
| `items[].memo`        | string  | 메모. 없으면 null     |
| `items[].purchaseUrl` | string  | 구매링크. 없으면 null |
| `items[].isDone`      | boolean | 완료 여부             |

```json
{
  "items": [
    {
      "itemId": 41,
      "content": "케이크 주문",
      "memo": null,
      "purchaseUrl": null,
      "isDone": false
    },
    {
      "itemId": 42,
      "content": "풍선 장식",
      "memo": null,
      "purchaseUrl": null,
      "isDone": false
    },
    {
      "itemId": 43,
      "content": "생일 초 준비",
      "memo": null,
      "purchaseUrl": null,
      "isDone": false
    },
    {
      "itemId": 44,
      "content": "선물 준비",
      "memo": null,
      "purchaseUrl": null,
      "isDone": false
    },
    {
      "itemId": 45,
      "content": "장소 예약 확인",
      "memo": null,
      "purchaseUrl": null,
      "isDone": false
    },
    {
      "itemId": 46,
      "content": "음료·간식 준비",
      "memo": null,
      "purchaseUrl": null,
      "isDone": false
    },
    {
      "itemId": 47,
      "content": "포토존 꾸미기",
      "memo": null,
      "purchaseUrl": null,
      "isDone": false
    },
    {
      "itemId": 48,
      "content": "참석 인원 확인",
      "memo": null,
      "purchaseUrl": null,
      "isDone": false
    }
  ]
}
```

- 서버가 AI로 8개를 만들고 한 번에 저장해 돌려줌
- 준비보드 조회(API-03)의 `items`가 비어 있을 때 부름 (AI 초안). 항목이 있을 때 불러도 저장된 목록을 그대로 줌
- 항목을 모두 지우고 다시 들어와도 새로 8개가 생김
- 저장된 항목이 이미 있으면 AI를 부르지 않고 200으로 그 목록을 줌
- 10초 안에 만들지 못하거나 8개를 채우지 못하면 `AI_GENERATION_FAILED`
- OpenAI 오류·타임아웃·OpenAI 한도 소진(429)도 모두 502 `AI_GENERATION_FAILED`. 429 `TOO_MANY_ATTEMPTS`는 서비스 자체 제한(API-02·22 합산 회원당 10분 10회 초과)일 때만 (2026-12-15 API-02·22 명세 확인)
- 한 회원의 API-02·22 실제 AI 호출 합계가 10분 10회를 넘으면 429 `TOO_MANY_ATTEMPTS`
- 구현 전

## 입력 규칙

### 정해진 것

- 구매링크(`purchaseUrl`): 값이 있을 때 `http://` 또는 `https://`로 시작하고 2,000자 이하
- 리마인드의 제목과 본문: 비어 있으면 받지 않음
- 시작 시간: 화면이 `HH:mm`(또는 시간 선택기)으로 검증해 `eventAt`(ISO-8601, `+09:00`)으로 보냄
- 사진: 5MB 이하, jpg·png·webp. 화면에서 줄이지 않고 원본을 올림
- 참가비: 1~9,999,999의 정수
- 이벤트를 만들 때: 일시는 지금보다 뒤, 응답 마감일은 오늘부터, 체크리스트는 50개까지 (만든 뒤 항목 추가(API-04)도 같은 상한)
- 글자 수: 게스트 이름 1~20자, 게스트 이메일 80자, 제목 16자, 장소 30자, 직접 입력한 유형 30자, 정산 정보 40자, 체크리스트 항목명과 메모 22자, 리마인드 제목 28자와 본문 81자
- 내 정보: 이름 1~30자, 이메일 80자 이하, 정산정보 40자 이하
- 입력값은 서버도 검사하고, 걸린 필드는 `VALIDATION_FAILED`의 `errors`로 알림

### 후보 (기능명세 시트와 PRD에 적힌 값)

- 리마인드용 이메일은 형식 검사

## API를 두지 않는 것

화면에서 처리하는 안 (프론트엔드 확인 전)

- 네이버 쇼핑 검색(피그마 7-2): 화면이 항목 이름으로 검색 주소를 만들어 새 창을 띄움
- 「저장링크 바로가기」(피그마 7-2): 화면이 저장된 구매링크를 엶
- 카카오톡 공유와 링크 복사(피그마 4-1)

서버가 알아서 하는 것

- 호스트가 정한 시각에 리마인드 메일 발송
- 행사 시작 +48시간부터 만료: 게스트 이메일과 정산 정보를 지움. 응답자 이름과 참석 여부는 남음
- 1년이 지난 이벤트 삭제
- 어느 이벤트에도 쓰이지 않은 사진 삭제: 올리기만 한 사진, 수정에서 바꾸거나 지운 예전 사진. 하루 한 번, 올린 지 하루가 지난 것만

### 명세에 없어 AI 초안으로 채운 것

2026-12-07 팀 회의에서 아래 두 가지를 현행 그대로 수용하기로 했습니다.

- API-22를 부르는 순서
- API-05가 받는 값의 목록 (`title`, `eventAt`, `place`, `rsvpDeadline`, `settlementInfo`, `fee`, `photoKey`. 유형·체크리스트는 수정하지 않음)

# 서버 연동·인증 가이드

서버 API와 통신하는 방식, 로그인(회원/비회원) 상태를 다루는 방식, API 연동 전 퍼블리싱 단계에서 쓰는 목업을 정리한 문서입니다. API 필드와 에러 코드의 원문은 팀 노션의 **API 명세서**(백엔드 기준 문서)를 따르며, 이 문서는 프론트엔드가 지킬 규칙과 코드 위치를 다룹니다.

## 현재 단계

| 단계                   | 상태    | 내용                                                                                                    |
| ---------------------- | ------- | ------------------------------------------------------------------------------------------------------- |
| Phase 1 퍼블리싱       | 진행 중 | 서버 API가 아직 없습니다. 로그인 상태는 목업으로 바꿔 가며 회원·비회원 화면을 모두 만듭니다.            |
| Phase 2 API 연동       | 예정    | 화면 코드는 그대로 두고 요청 함수와 `getMe` 내부만 실제 요청으로 바꿉니다.                              |
| 서버 쪽 접근 제어 검토 | 보류    | 새로고침 시 화면 깜빡임이 문제가 되면 `proxy.ts` 도입을 검토합니다. (아래 [미정 사항](#미정-사항) 참고) |

## 인증 방식

- 백엔드는 **서버 세션 + 세션 쿠키**를 사용합니다. 카카오 로그인에 성공하면 서버가 세션 쿠키를 발급하고, 로그인은 14일 유지됩니다. 배포 시 풀릴 수 있습니다.
- 세션 쿠키는 HttpOnly라 프론트에서 읽을 수 없습니다. 프론트가 토큰을 저장하거나 `Authorization` 헤더를 붙이는 코드는 만들지 않습니다.
- **로그인 여부는 API-12(내 정보 조회)의 응답으로만 판단합니다.** 200이면 회원, 401이면 비회원입니다. 쿠키가 있는지로 판단하지 않습니다. 쿠키가 남아 있어도 세션이 만료됐거나 탈퇴한 회원(`USER_NOT_FOUND`)일 수 있기 때문입니다.
- 리프레시 토큰은 없습니다. 401을 받으면 재발급·재시도하지 않고 비회원으로 처리합니다.

### 권한 3종

| 권한          | 로그인 | 서버가 확인하는 방법                              |
| ------------- | ------ | ------------------------------------------------- |
| 게스트        | X      | 공개 API (확인 없음)                              |
| 라이트 호스트 | X      | 이벤트를 만들 때 받은 관리 코드(`hostCode`)       |
| 회원 호스트   | 카카오 | 세션 쿠키. 본인 이벤트 여부는 서버가 403으로 막음 |

라이트 호스트는 로그인하지 않은 사용자이므로 프론트의 인증 상태로는 `guest`입니다. 관리 코드는 인증 상태와 별개로 아래 규칙으로 다룹니다.

### 라이트 호스트 관리 코드

관리 코드는 URL에 넣지 않습니다. 주소가 히스토리나 공유로 퍼지면 코드가 함께 새기 때문입니다.

| 화면                    | 처리                                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4-1 링크 공유           | API-01 응답에서 한 번만 받는 `hostCode`를 sessionStorage에 잠시 보관해 새로고침해도 사라지지 않게 합니다. [완료] 클릭·화면 이탈 시 바로 지웁니다. |
| 1-1 → 4-2 참석 현황     | 입력한 코드를 sessionStorage에 저장하고 `/host/rsvps`로 이동해 API-10을 부릅니다.                                                                 |
| `/host/rsvps` 직접 진입 | sessionStorage에 코드가 없으면 1-1(`/`)로 보냅니다. 만료(`행사 시작 + 48시간`)면 오류 안내 후 1-1로 보냅니다.                                     |
| 4-2 → 2-3 리마인드      | `(member)` 가드에 막히지 않도록 public 라우트 `/host/reminder`를 씁니다. API-14에 코드를 싣는 방법은 [미정](#미정-사항)입니다.                    |

## 프론트 인증 구조

| 위치                                 | 내용                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| `entities/user/model/useAuth.ts`     | 로그인 상태 훅. 화면은 이 훅으로만 로그인 여부를 판단합니다.                   |
| `entities/user/api/getMe.ts`         | API-12 요청 함수와 query key(`meQueryKey`). 지금은 목업 값을 반환합니다.       |
| `entities/user/model/getHomePath.ts` | 권한별 홈 경로 (회원 5-1, 비회원 1-1)                                          |
| `entities/user/model/mockAuth.ts`    | 퍼블리싱 단계 목업. API-12 연동 시 삭제합니다.                                 |
| `features/auth/ui/MemberGuard.tsx`   | 회원 전용 화면 가드                                                            |
| `app/(member)/layout.tsx`            | 회원 전용 route group. 이 안의 화면은 모두 `MemberGuard`를 거칩니다.           |
| `shared/config/routes.ts`            | 여러 레이어에서 이동 목적지로 쓰는 경로 상수 ([화면 맵과 라우트](./routes.md)) |

### `useAuth()`

```tsx
const { status, user } = useAuth();
```

| `status`  | 의미                                          | `user`  |
| --------- | --------------------------------------------- | ------- |
| `loading` | 서버 응답 전. 로그인 여부를 아직 모릅니다.    | `null`  |
| `member`  | 카카오 로그인한 회원                          | 내 정보 |
| `guest`   | 로그인하지 않은 사용자 (게스트·라이트 호스트) | `null`  |
| `error`   | 네트워크 오류·5xx 등으로 확인하지 못함        | `null`  |

- `isLogin` 같은 boolean을 쓰지 않습니다. `loading`을 따로 두지 않으면 서버 응답 전에 비회원 UI가 잠깐 보였다가 바뀝니다.
- `loading`일 때는 회원·비회원 어느 쪽 UI도 확정해서 그리지 않습니다. 분기 영역을 비워 두거나 자리만 잡아 둡니다.
- `error`는 비회원으로 처리하지 않습니다. 401만 비회원(`guest`)이고, 그 밖의 실패로 비회원 처리하면 회원이 네트워크 오류만으로 로그인 화면에 보내집니다. 화면에서는 오류 안내·재시도를 보여 줍니다.
- TanStack Query의 `['users', 'me']` 캐시 하나를 모든 화면이 공유합니다. 여러 컴포넌트에서 호출해도 요청은 한 번입니다.

### 화면에서 분기하는 방법

화면을 회원용·비회원용 두 벌로 만들지 않습니다. 분기는 아래 세 가지로 나눕니다.

| 분기 유형                    | 처리 방법                                                        | 예시                                                |
| ---------------------------- | ---------------------------------------------------------------- | --------------------------------------------------- |
| 공개 화면에서 일부만 다름    | 한 컴포넌트 안에서 `status`로 조건부 렌더링                      | 로고·[완료] 이동, 4-1 관리 코드 영역, 3-3 다음 이동 |
| 회원만 들어올 수 있는 화면   | `app/(member)/` 안에 route를 둡니다. 가드는 layout이 처리합니다. | 5-1, 5-2, 5-3, 6-1, 1-3, 7-x, 초대장 수정           |
| UI는 같고 데이터 출처만 다름 | 화면 UI 하나에 데이터 훅만 두 개                                 | 4-2 (회원 API-08 / 라이트 호스트 API-10), 2-3       |

4-2와 2-3처럼 라이트 호스트도 쓰는 화면은 회원 route(`/events/[eventId]/...`)와 public route(`/host/...`)를 따로 두고, 같은 `views` 화면에 데이터 훅만 다르게 연결합니다.

```tsx
const { status } = useAuth();

// 권한별 홈 이동
<Header variant='logo-user' onLogoClick={() => router.push(getHomePath(status))} />;

// 비회원에게만 보이는 영역
{
  status === 'guest' ? <HostCodeNotice hostCode={hostCode} /> : null;
}
```

공용 `Header`는 인증 상태를 직접 알지 않습니다. 화면(`views`)에서 `useAuth()`로 목적지를 계산해 `onLogoClick`으로 넘깁니다.

### 회원 전용 가드 (`MemberGuard`)

- `loading`·`error`: 화면을 그리지 않습니다. `error`일 때 로그인 화면으로 보내지 않습니다.
- `guest`: 로그인 화면(`ROUTES.login`)으로 `replace`합니다.
- `member`: 화면을 그립니다.

가드는 화면 노출을 막는 역할이고, 실제 접근 제어는 서버가 401·403으로 합니다. 회원 전용 화면에서 API가 401을 주면(세션 만료) me 캐시를 비워 가드가 다시 동작하게 합니다. (Phase 2)

#### 회원 전용 `page.tsx`에는 `instant = false`를 붙입니다

```tsx
// src/app/(member)/home/page.tsx
export const instant = false;

export default function HomePage() {
  return <HomeView />;
}
```

- 이 프로젝트는 Cache Components를 켜 두어서, 개발 모드에서 모든 page가 서버에서 바로 그려지는지(instant navigation) 검사합니다.
- 회원 전용 화면은 가드가 브라우저에서 로그인 여부를 확인할 때까지 그리지 않으므로, 이 검사에서 "Could not validate that a segment in your UI has instant navigation" 오류가 납니다.
- layout에 `instant = false`를 붙여도 그 아래 page는 따로 검사되므로, **page마다** 붙여야 합니다. 빠뜨리면 개발 모드 오버레이에 오류가 뜨고, 빌드는 실패하지 않습니다.
- 서버에서 세션을 확인하는 방식(`proxy.ts` 등)을 도입하면 이 설정을 다시 검토합니다.

## 퍼블리싱 단계 목업

서버 API가 없는 동안 `getMe()`는 목업 값을 돌려줍니다. 회원·비회원 전환은 **개발 환경(`pnpm dev`)에서만** 동작하고, 배포 환경에서는 항상 비회원(`guest`)입니다. 개발 환경에서 로그인 상태는 아래 순서로 정해집니다.

1. 주소의 `?auth=member` / `?auth=guest` 쿼리 → 같은 탭의 sessionStorage에 저장되어 페이지를 이동해도 유지됩니다.
2. 같은 탭에 저장된 값
3. 환경변수 `NEXT_PUBLIC_MOCK_AUTH` (`member` | `guest`)
4. 기본값 `guest`

```text
http://localhost:3000/?auth=member   # 회원으로 보기
http://localhost:3000/?auth=guest    # 비회원으로 보기
```

- 목업 회원 정보는 `entities/user/model/mockAuth.ts`의 `MOCK_USER`입니다.
- 목업도 실제처럼 첫 렌더링은 `loading`이고, 브라우저에서 확인한 뒤 `member`·`guest`로 바뀝니다. 화면을 만들 때 `loading` 상태도 함께 처리합니다.
- 화면마다 회원·비회원 두 상태를 모두 확인합니다.

## 공통 요청 규칙 (API 명세 요약)

| 항목      | 규칙                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------------------ |
| 주소      | `/api/v1/...` 아래 복수형 명사. 화면은 자기 주소의 `/api/...`를 부르고 Vercel rewrites로 백엔드에 넘김 |
| 형식      | 요청·응답 JSON, 필드는 camelCase. 성공 응답은 감싸지 않고 데이터를 그대로 줌                           |
| 빈 값     | 값이 없는 필드는 `null`                                                                                |
| 날짜      | datetime은 ISO 8601 + 시간대 (`2027-01-01T18:00:00+09:00`), date는 `2027-01-01`                        |
| 목록      | `page`(0부터)·`size` 쿼리, 응답은 `{ items, hasNext }`. 전체 개수는 주지 않음                          |
| CSRF      | POST·PUT·PATCH·DELETE에 `XSRF-TOKEN` 쿠키 값을 `X-XSRF-TOKEN` 헤더로 실음. 요청할 때마다 쿠키에서 읽음 |
| CSRF 실패 | 403 `CSRF_TOKEN_INVALID`이면 한 번 더 시도                                                             |
| 에러      | `{ code, message, errors? }`. 화면 문구는 `code`를 보고 프론트가 정함                                  |

### 에러 코드별 화면 처리

| 코드                                    | HTTP     | 프론트 처리                                       |
| --------------------------------------- | -------- | ------------------------------------------------- |
| `VALIDATION_FAILED`                     | 400      | `errors[].field` 기준으로 입력칸에 안내           |
| `UNAUTHENTICATED`                       | 401      | me 캐시를 비우고 로그인 안내                      |
| `USER_NOT_FOUND`                        | 401      | me 캐시를 비우고 로그인 안내 (탈퇴한 회원의 세션) |
| `HOST_CODE_INVALID`                     | 401      | 관리 코드 확인 안내 (로그인 상태와 무관)          |
| `FORBIDDEN`                             | 403      | 접근을 막음. **로그아웃 처리하지 않음**           |
| `CSRF_TOKEN_INVALID`                    | 403      | 한 번 재시도                                      |
| `INVITATION_NOT_FOUND`, `EVENT_EXPIRED` | 404, 410 | 2-1 오류 화면                                     |
| `RSVP_CLOSED`                           | 409      | 입력칸을 숨기고 응답 마감 안내                    |
| `TOO_MANY_ATTEMPTS`                     | 429      | 잠시 뒤 다시 시도 안내                            |
| `AI_GENERATION_FAILED`                  | 502      | 오류 안내와 재시도 버튼                           |

같은 401·403이라도 코드마다 처리가 다르므로 HTTP 상태만 보고 일괄 처리하지 않습니다.

### `/api` + rewrites를 쓰는 이유 (확정)

브라우저가 백엔드 도메인을 직접 부르면 세션 쿠키가 서드파티 쿠키가 되어, 아이폰 Safari(ITP)에서 막히고 로그인이 풀립니다. 그래서 화면은 항상 자기 주소의 `/api/...`를 부르고, Vercel rewrites가 백엔드로 넘깁니다. 같은 출처가 되므로 세션 쿠키와 `XSRF-TOKEN` 쿠키가 그대로 오갑니다.

- 지금 `shared/api/axiosInstance.ts`는 `NEXT_PUBLIC_API_BASE_URL`(백엔드 절대 주소)을 씁니다. Phase 2 첫 작업으로 `baseURL`을 `/api`로 바꿉니다.
- rewrites의 목적지인 백엔드 주소는 브라우저에 노출할 필요가 없으므로 서버 전용 환경변수로 둡니다. 이름은 연동 작업 때 정합니다.

## 카카오 로그인 흐름

로그인은 요청이 아니라 **브라우저 이동**입니다.

1. 로그인 버튼을 누르면 진입 위치(`login_entry_point`: 1-1·4-2·3-3)를 sessionStorage에 저장하고 `window.location.href = '/api/v1/auth/login/kakao'`로 이동합니다.
2. 서버가 카카오 로그인으로 보내고, 카카오가 서버 콜백으로 돌려보냅니다. (프론트는 관여하지 않음)
3. 성공하면 프론트의 `/login/callback`으로 돌아옵니다. 콜백에서 me 캐시를 무효화해 API-12로 다시 확인하고, GA4 `complete_login`을 보낸 뒤 `login_entry_point`를 지웁니다. 그다음 이동합니다.
   - 생성 중이던 초대장(3-3 [준비까지 한 번에])이 sessionStorage에 있으면 7-1로
   - 없으면 회원 홈(5-1)으로
4. **실패·취소하면 별도 실패 화면 없이 `/login?error=...`로 돌아옵니다. (확정)** 1-5 화면이 `error` 쿼리를 보고 「로그인에 실패했어요. 다시 시도해 주세요.」 토스트를 띄웁니다.

- 처음 로그인하면 서버가 가입까지 처리하며 `isNewUser` 같은 값은 주지 않습니다. 그래서 GA4 `is_new_user`는 MVP에서 보내지 않습니다.
- 3-3 → 1-5로 가는 비회원은 3-1·3-2 입력값을 sessionStorage에 보관합니다. 대표 사진은 API-19로 S3에 먼저 올리고, `photoKey`·`photoUrl`만 보관합니다. (파일 자체는 보관하지 않음)

## Phase 2 연동 체크리스트

- [ ] `next.config.ts`에 `/api/:path*` → 백엔드 rewrites 추가 (목적지는 서버 전용 환경변수)
- [ ] `shared/api/axiosInstance.ts`의 `baseURL`을 `/api`로 바꾸고 `xsrfCookieName`·`xsrfHeaderName` 설정, `.env.example`의 `NEXT_PUBLIC_API_BASE_URL` 정리
- [ ] 응답 인터셉터: `CSRF_TOKEN_INVALID` 1회 재시도, 에러를 `{ code, message, errors }` 형태로 정규화
- [ ] `getMe()` 내부를 API-12 요청으로 교체 (401 → `null`), `mockAuth.ts` 삭제, `.env.example`의 `NEXT_PUBLIC_MOCK_AUTH` 삭제
- [ ] 로그아웃(API-21)·탈퇴(API-16) 성공, `UNAUTHENTICATED`·`USER_NOT_FOUND` 수신 시 `queryClient.setQueryData(meQueryKey, null)`
- [ ] `/login/callback` 화면 구현, 1-5에서 `/login?error=...` 토스트 처리
- [ ] 관리 코드 sessionStorage 규칙(4-1 보관·삭제, `/host/rsvps` 직접 진입 시 1-1) 적용
- [ ] 실제 배포 주소에서 쿠키 전달과 아이폰 Safari·카카오톡 인앱 브라우저 로그인 유지 확인

## GA4

PM의 「GA4 맞춤 이벤트 추적 명세표」(총 10종)를 따릅니다.

| 구분      | 이벤트                                                                |
| --------- | --------------------------------------------------------------------- |
| 생성      | `click_create_event`, `select_prep_option`, `complete_event_creation` |
| 로그인    | `complete_login`                                                      |
| 공유·관리 | `share_invitation`, `copy_host_code`                                  |
| 게스트    | `view_invitation`, `submit_rsvp`                                      |
| 생성 후   | `interact_checklist`, `save_reminder`                                 |

- **개인정보를 보내지 않습니다.** 게스트 이름·이메일·계좌번호·모임 제목 대신 `has_email` 같은 true/false만 보냅니다. (Google 정책 위반 시 계정 정지 위험)
- 측정 ID는 운영(prod) 환경에서만 켜지도록 환경변수로 나눕니다. 로컬·개발 서버 데이터가 섞이지 않게 하기 위해서입니다.
- `complete_event_creation`, `submit_rsvp`는 버튼 클릭이 아니라 **API 저장 성공 후**에 보냅니다.
- 생성 단계가 URL로 나뉘어 있어(`/create/type` 등) 단계별 이탈률은 기본 page_view로 수집됩니다.

## 미정 사항

| 항목                        | 영향                                                                                                                        |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 서버 컴포넌트용 백엔드 주소 | 서버 컴포넌트에서 공개 API(예: 2-1 초대장 조회)를 부를 때는 rewrites를 탈 수 없어 백엔드 절대 주소가 필요합니다.            |
| 세션 쿠키 이름·도메인       | `proxy.ts`에서 쿠키 유무로 1차 차단할지 판단할 때 필요합니다. 확정 전에는 클라이언트 가드만 씁니다.                         |
| 라이트 호스트 리마인드 인증 | API-14에 관리 코드를 싣는 방법(헤더 `X-Host-Code` vs 바디)과 경로가 미정입니다.                                             |
| 비회원 요청의 CSRF 토큰     | 비회원이 부르는 API-01·14에서 `XSRF-TOKEN` 쿠키를 면제할지, 미리 발급할지 백엔드 확인이 필요합니다.                         |
| 회원 탈퇴 방식              | API-16을 카카오 재로그인(브라우저 이동) 대신 백엔드 Admin Key로 연결 끊기(`DELETE` 1회)로 단순화할 수 있는지 확인 중입니다. |

## 확정된 결정

- axios는 `/api` + Vercel rewrites로 전환 (아이폰 Safari 세션 쿠키 유지)
- 로그인 실패는 별도 화면 없이 `/login?error=...` + 1-5 토스트
- 관리 코드는 URL에 넣지 않고 sessionStorage 사용, `/host/rsvps` 직접 진입 시 1-1로
- 라이트 호스트 리마인드용 public 라우트 `/host/reminder` 추가
- API-19는 비회원도 허용, S3 선업로드. 로그인 복원 시 `photoKey`·`photoUrl`만 sessionStorage 보관
- 화면별 라우트 확정 ([화면 맵과 라우트](./routes.md)), 7-1 생성 중 체크리스트는 `(member)`에 배치
- 2-1 기응답은 회원·비회원 모두 `localStorage`로만 판별

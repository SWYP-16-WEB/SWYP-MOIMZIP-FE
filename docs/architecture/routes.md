# 화면 맵과 라우트

기능명세와 UI 흐름 확정에 따라 정한 화면별 라우트입니다. 경로는 `src/shared/config/routes.ts`의 `ROUTES` 상수로 코드에 들어가 있으므로, 경로를 바꿀 때는 이 표와 그 파일을 함께 고칩니다.

## 라우트 표

| 화면                           | 라우트                                      | route group                      |
| ------------------------------ | ------------------------------------------- | -------------------------------- |
| 1-1 메인 랜딩                  | `/`                                         | public (로그인 상태면 `/home`로) |
| 1-5 카카오 로그인              | `/login`, `/login/callback`                 | public                           |
| 2-1 초대장 조회·응답           | `/invitations/[shareCode]`                  | public                           |
| 2-2 응답 완료                  | `/invitations/[shareCode]/done`             | public                           |
| 3-1 유형 선택                  | `/create/type`                              | create (회원·비회원 공통)        |
| 3-2A 필수 정보                 | `/create/info`                              | create                           |
| 3-2B 선택 정보                 | `/create/fee`                               | create                           |
| 3-3 준비 옵션                  | `/create/option`                            | create                           |
| 7-1 AI 체크리스트 (생성 중)    | `/create/checklist`                         | member                           |
| 3-4 완성 전 확인               | `/create/preview`                           | create                           |
| 2-3 리마인드 (생성 중)         | `/create/reminder`                          | create                           |
| 2-3 정산 리마인드 (생성 중)    | `/create/settlement-reminder`               | create                           |
| 4-1 링크 공유                  | `/create/share`                             | create                           |
| 4-2 참석 현황 (라이트 호스트)  | `/host/rsvps`                               | public (관리 코드)               |
| 2-3 리마인드 (라이트, 생성 후) | `/host/reminder`                            | public (관리 코드)               |
| 5-1 홈                         | `/home`                                     | member                           |
| 5-2 내 모임                    | `/my-events`                                | member                           |
| 5-3 마이페이지                 | `/mypage`, `/mypage/edit`                   | member                           |
| 6-1 / 1-3 이벤트 상세          | `/events/[eventId]` (status로 6-1·1-3 분기) | member                           |
| 3-2 수정 모드                  | `/events/[eventId]/edit` (2단계 `?step=2`)  | member                           |
| 4-2 참석 현황 (회원)           | `/events/[eventId]/rsvps`                   | member                           |
| 2-3 리마인드 (생성 후)         | `/events/[eventId]/reminder`                | member                           |
| 2-3 정산 리마인드 (완료 후)    | `/events/[eventId]/settlement-reminder`     | member                           |
| 7-1 체크리스트 (재진입)        | `/events/[eventId]/checklist`               | member                           |

- 로그인 실패·취소는 별도 화면 없이 `/login?error=...`로 돌아와 1-5에서 토스트를 띄웁니다. ([카카오 로그인 흐름](./server-integration.md#카카오-로그인-흐름))
- 라이트 호스트의 관리 코드는 URL에 넣지 않고 sessionStorage로 전달합니다. `/host/rsvps`에 코드 없이 직접 들어오면 `/`로 보냅니다. ([라이트 호스트 관리 코드](./server-integration.md#라이트-호스트-관리-코드))

## route group과 파일 위치

route group은 괄호로 감싼 폴더로, URL에는 나타나지 않고 같은 layout을 공유하는 화면을 묶습니다.

| route group | 폴더                                           | 역할                                                                                          |
| ----------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------- |
| public      | `src/app/` 바로 아래 (`/`만 `src/app/(home)/`) | 누구나 들어올 수 있는 화면                                                                    |
| create      | `src/app/(create)/`                            | 생성 플로우(3-1 ~ 4-1). 회원·비회원 모두 들어오며, 생성 플로우 공통 layout이 필요하면 둡니다. |
| member      | `src/app/(member)/`                            | 회원 전용. `layout.tsx`의 `MemberGuard`가 비회원을 로그인 화면으로 보냅니다.                  |

- 7-1 생성 중 체크리스트(`/create/checklist`)는 회원만 들어오므로 `src/app/(member)/create/checklist/`에 둡니다. URL은 다른 생성 단계와 같이 `/create/...`이지만, 생성 플로우 공통 layout으로는 감싸지지 않습니다.
- 같은 URL이 두 group에 동시에 있으면 빌드 오류가 납니다. `/create/checklist`는 `(member)`에만 둡니다.
- `(member)` 안의 `page.tsx`에는 `export const instant = false;`를 붙입니다. ([회원 전용 가드](./server-integration.md#회원-전용-가드-memberguard))
- 4-2·2-3처럼 라이트 호스트도 쓰는 화면은 회원 route(`/events/[eventId]/...`)와 public route(`/host/...`)를 따로 두고, 같은 `views` 화면에 데이터 훅만 다르게 연결합니다.
- 3-2 기본 정보는 생성(`/create/info`, `/create/fee`)과 수정(`/events/[eventId]/edit`)에서 같은 `views` 슬라이스에 `mode`를 다르게 넘깁니다. 선택 정보(3-2B)의 주소는 생성은 `/create/fee`, 수정은 `?step=2`입니다. 생성만 경로를 나눈 것은 GA4에서 단계별 이탈률을 집계하기 위해서입니다. 필수 정보 없이 `/create/fee`로 바로 들어오면 3-2A로 보내고, 3-3의 뒤로가기와 선택 정보의 저장 오류는 3-2B로 돌아옵니다.
- 없는 주소와 `notFound()` 호출은 `src/app/not-found.tsx`가 받아 2-1 초대장 오류 화면(`views/invitation`의 `InvitationErrorView`)을 공통 404로 보여 줍니다. ([완료]는 권한별 홈)

## 경로 사용 방법

화면 이동 주소는 문자열로 직접 쓰지 않고 `ROUTES`를 사용합니다. 동적 경로는 값을 받아 주소를 만드는 함수입니다.

```tsx
import { ROUTES } from '@/shared/config/routes';

router.push(ROUTES.createInfo);
router.push(ROUTES.event(eventId));
```

모든 route에는 화면 이름만 보여 주는 자리표시 `page.tsx`가 만들어져 있습니다. 화면을 구현할 때 `page.tsx`가 `views` 슬라이스를 불러오도록 바꿉니다.

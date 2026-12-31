# Feature-Sliced Design 구조

이 프로젝트는 Next.js App Router 위에 FSD의 **app + views + features + entities + shared** 레이어를 적용합니다. `widgets`는 여러 기능을 조합한 큰 UI 블록이 반복될 때 팀 논의 후 추가합니다.

```text
src/
├── app/                         # Next.js 라우트, 레이아웃, 전역 프로바이더
├── views/                       # FSD pages 레이어: 화면 단위 코드
├── features/                    # 사용자 행동 단위 코드 (공유, 응답, 리마인드 설정, 로그인 등)
├── entities/                    # 도메인 데이터와 표시 UI (이벤트, 참석 응답, 사용자)
└── shared/                      # 도메인과 무관한 재사용 코드
    ├── api/                     # 공통 HTTP 클라이언트 및 API 설정
    ├── assets/                  # 정적 자원
    │   ├── images/              # 코드에서 import해 쓰는 이미지 (기본 프로필 등)
    │   ├── fonts/               # 폰트 파일과 라이선스 (루트 레이아웃에서 next/font/local로 로드)
    │   ├── svg/                 # 원본 SVG (직접 추가)
    │   ├── icons/               # SVGR 생성 아이콘 컴포넌트 (자동 생성)
    │   └── index.ts             # 아이콘 barrel (자동 생성)
    ├── config/                  # 환경·상수 설정
    ├── layout/                  # 공통 레이아웃 컴포넌트 (barrel 자동 생성, 현재 없음: 필요할 때 추가)
    ├── ui/                      # 공통 UI 컴포넌트 (barrel 자동 생성)
    └── utils/                   # 공통 유틸리티
```

## `views`를 사용하는 이유

FSD의 pages 레이어는 이 프로젝트에서 `src/views`로 표기합니다. Next.js가 `src/pages`를 Pages Router의 예약 디렉터리로 인식하므로, App Router와의 충돌을 막기 위한 결정입니다.

```text
src/app   → Next.js App Router의 라우팅 레이어
src/views → FSD pages 레이어
```

## 의존성 규칙

```text
app → views → features → entities → shared
```

- 상위 레이어는 하위 레이어만 import합니다. 하위 레이어는 상위 레이어를 import하지 않습니다.
- 같은 레이어의 서로 다른 슬라이스는 직접 import하지 않습니다. (`views/home` → `views/my-events` 금지, `features/share-invitation` → `features/auth` 금지) 공통으로 필요한 코드는 하위 레이어로 옮깁니다.
- `app`과 `shared`는 슬라이스 없이 세그먼트(`api`, `ui` 등)로 나누며, 내부 참조에 슬라이스 규칙을 적용하지 않습니다.
- 슬라이스 외부에 공개할 코드는 `index.ts`로 노출하고, 다른 슬라이스는 `index.ts`를 통해서만 import합니다.
- `app/**/page.tsx`는 라우팅만 담당하며, 화면 구현은 `views`의 public API를 사용합니다.
- 파비콘·공유(OG) 이미지는 `public/images/`에 두고, 루트 `app/layout.tsx`의 `metadata`(`icons`, `openGraph`, `twitter`)에서 경로를 연결합니다. 이미지를 바꾸면 `metadata`의 크기 값도 함께 확인합니다.
- 레이어 방향 위반은 ESLint `no-restricted-imports`로 검사합니다. 같은 레이어의 슬라이스 간 참조는 리뷰에서 확인합니다.

## 레이어별 책임

| 레이어     | 책임                                                                    | 판단 기준                                                              |
| ---------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `views`    | 화면 하나의 구성과 화면 전용 컴포넌트·훅                                | 한 화면에서만 쓰이면 해당 화면 슬라이스 안에 둡니다.                   |
| `features` | 사용자가 하는 행동과 그 상태·검증·mutation                              | 두 개 이상의 화면에서 같은 행동을 하거나, 행동 로직이 화면과 분리될 때 |
| `entities` | 도메인 타입, API 요청 함수, query key, 도메인 판단 로직, 데이터 표시 UI | 여러 화면·기능이 같은 도메인 데이터를 읽거나 보여줄 때                 |
| `shared`   | 도메인을 모르는 UI·유틸·설정·통신 기반                                  | 이벤트·초대장 같은 도메인 용어가 들어가면 `shared`에 두지 않습니다.    |

슬라이스 내부는 필요한 세그먼트만 만듭니다.

```text
entities/event/
├── api/        # 요청 함수, query key, query/mutation 훅
├── model/      # 타입, 도메인 판단 로직 (상태·권한·마감 여부)
├── ui/         # 데이터 표시 컴포넌트
└── index.ts    # public API
```

## 슬라이스 배치 기준

기능명세(화면 번호 기준)와 현재 디자인 시안을 바탕으로 정한 잠정 배치입니다. 디자인과 명세가 확정되면 이 표를 갱신합니다. 빈 슬라이스 폴더는 미리 만들지 않고, 해당 화면·기능을 구현할 때 이 표를 기준으로 생성합니다.

| 레이어     | 슬라이스(예정)     | 담당                                                                                                                                                                                                                                                                                                                 | 사용 화면                                   |
| ---------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `views`    | `create-event`     | 유형 선택(`EventTypeView`)·준비 옵션(`CreateOptionView`) 화면과 내부 카드                                                                                                                                                                                                                                            | 3-1, 3-3                                    |
| `views`    | `checklist`        | 생성·기존 이벤트의 체크리스트 화면과 항목 편집 시트. 생성 중에는 draft, 생성 후에는 이벤트 API·목록 캐시를 갱신                                                                                                                                                                                                      | 7-1 ~ 7-3                                   |
| `views`    | `event-form`       | 생성·수정 공용 기본 정보 폼(`EventForm`), 생성 draft 연결(`CreateEventInfo`)·기존 이벤트 수정(`EditEventInfo`), 날짜·시간·사진 입력 UI                                                                                                                                                                               | 3-2                                         |
| `views`    | `reminder`         | 리마인드 공용 폼·일시 검증. 생성 중 draft 저장, 생성 후 회원·라이트 호스트 API-14 조회·저장. 정산 리마인드(3-2B·1-3 진입)도 같은 폼을 쓰고 차이는 `reminderKind`에 둠                                                                                                                                                | 2-3                                         |
| `views`    | `event-form`       | 생성·수정 공용 기본 정보 폼(`EventForm`), 생성 draft 연결(`CreateEventInfo`), 날짜·사진 입력 UI                                                                                                                                                                                                                      | 3-2                                         |
| `views`    | `event-detail`     | `/events/[eventId]` 상세. API-09 상세를 불러와 `status`로 6-1 나의 초대장(`InProgressEventView`: 작은 봉투, 링크 복사·공유, 수정·참석 현황·체크리스트 이동)과 1-3 완료된 이벤트(`PastEventView`: 큰 봉투 + `InvitationCard variant='past'`, 참석 인원 `attendingCount`)를 나눔. 로딩·다시 불러오기·404/403 이동 처리 | 6-1, 1-3                                    |
| `views`    | `landing`          | 1-1 메인 랜딩 화면과 비회원 관리 코드 입력 폼(`HostCodeForm`)                                                                                                                                                                                                                                                        | 1-1                                         |
| `views`    | `login`            | 1-5 카카오 로그인 화면. `?error` 실패 토스트, 회원이면 5-1로 이동, [개인정보 처리 안내] 새 탭 링크                                                                                                                                                                                                                   | 1-5                                         |
| `views`    | `login-callback`   | 로그인 콜백 화면(`useLoginCallback`). me를 다시 확인한 뒤 진입 위치로 이동: 3-3은 draft 복원 후 7-1, 그 외는 5-1. 비회원이면 `/login?error`                                                                                                                                                                          | 1-5                                         |
| `views`    | `invitation-done`  | 2-2 응답 완료 화면 (`ResultMessage` + 체크 애니메이션, [완료]는 권한별 홈)                                                                                                                                                                                                                                           | 2-2                                         |
| `views`    | `rsvp-dashboard`   | 4-2 참석자 대시보드. 회원(`EventRsvpsView`, API-08)·라이트 호스트(`HostRsvpsView`, API-10) 두 route가 같은 화면 UI(`RsvpDashboard`)를 씁니다. 연동 시 각 view에 데이터 훅을 연결합니다.                                                                                                                              | 4-2                                         |
| `views`    | `create-share`     | 4-1 링크 공유. 생성 결과·초안과 공용 봉투·카드를 조합하고 관리 코드 노출·결과 정리·권한별 완료 이동을 담당                                                                                                                                                                                                           | 4-1                                         |
| `views`    | `create-preview`   | 3-4 초대장 최종 미리보기, 리마인드 진입, API-01 생성·실패 처리·성공 결과 저장 및 공유 화면 이동                                                                                                                                                                                                                      | 3-4                                         |
| `views`    | `mypage`           | 5-3 마이페이지. 프로필 조회(`MyPageView`)·수정(`MyPageEditView`), 수정 폼 검증(이름 1~30자, 이메일 형식·80자, 정산정보 40자). 로그아웃(`features/auth`의 `useLogout`)·탈퇴(`useWithdraw`) 확인 팝업, 수정 중 뒤로가기 이탈 확인 팝업                                                                                 | 5-3                                         |
| `entities` | `event`            | 이벤트 타입·API, 진행/완료·호스트 여부·응답 마감 판단, 모임 유형별 이름·아이콘 매핑, 초대장 카드(`InvitationCard`), 목록 아이템(`EventCard`), 라이트 호스트 관리 코드 형식 검사·sessionStorage 저장(`hostCode`)                                                                                                      | 1-3, 2-1, 3-1, 3-4, 4-1, 5-1, 5-2, 6-1, 7-1 |
| `entities` | `response`         | 참석현황 요청 함수·query key(API-08·10)와 응답 타입, 조회 실패 처리 기준(`useRsvpsRedirect`), 참석 상태 표시값(`ATTENDANCE_META`), 리마인드 버튼 분기(`getReminderAction`), 참석 상태 뱃지(`AttendanceBadge`), 응답자 카드(`RsvpCard`), 집계 카드(`RsvpCountCard`)                                                   | 2-1, 4-2                                    |
| `entities` | `user`             | 로그인 상태 훅 `useAuth`(구현), 내 정보 조회(API-12)·수정(API-20)·탈퇴(API-16)·로그아웃(API-21) 요청, 권한별 홈 경로 `getHomePath`(구현), 로그인 진입 위치(GA4 `entry_point`) 저장·조회·삭제                                                                                                                         | 1-1, 3-3, 4-1, 5-x                          |
| `features` | `auth`             | 카카오 로그인(버튼 `KakaoLoginButton`, 브라우저 이동 `startKakaoLogin` 구현), 회원 전용 가드 `MemberGuard`(구현), 로그아웃 `useLogout`(API-21), 로그아웃·탈퇴 후 비회원 처리 `useEndSession`, 로그인 결과 처리                                                                                                       | 1-5, 3-3, 5-3                               |
| `features` | `create-event`     | 생성 플로우 임시 데이터 (유형 → 기본 정보 → 체크리스트 → 미리보기 → 리마인드)                                                                                                                                                                                                                                        | 3-1 ~ 3-4, 7-1, 2-3                         |
| `features` | `share-invitation` | 공개 초대장 링크·관리 코드 복사, 카카오톡 SDK 피드 공유, 중복 실행 방지·결과 토스트, GA4 `share_invitation`                                                                                                                                                                                                          | 4-1, 6-1                                    |

- 진행 중인 이벤트 상세(1-4)와 초대장 수정(6-1)은 디자인 시안에서 하나의 화면으로 통합되었습니다. 접속자 권한(주최자/참여자)에 따라 하단 버튼을 분기하는 `views` 슬라이스 하나로 구현합니다. 완료된 이벤트(1-3)도 같은 route(`/events/[eventId]`)와 같은 상세(API-09)를 쓰므로 같은 슬라이스(`views/event-detail`)에 둡니다. 브라우저에서 상세를 불러온 뒤 `status`로 화면을 고르며, views 슬라이스끼리는 서로 import할 수 없어 분기를 한 슬라이스 안에 둡니다. (2026-12-15 FE)
- 기본 정보 폼(3-2)은 생성·수정 경로가 같은 `views` 슬라이스에 `mode`를 다르게 넘겨 재사용합니다.
- 3-2는 생성·수정 모두 두 단계로 나눕니다. 1단계(3-2A)는 제목·일시·시간·장소(필수), 2단계(3-2B)는 게스트 응답마감일·참가비·정산정보(선택)입니다. 단계는 주소로 구분하고(생성 `/create/info`·`/create/fee`, 수정 `?step=2`, `useEventFormStep`), 단계별 입력칸과 오류 단계 판단은 `eventFormSteps`의 순수 함수로 둡니다. 1단계 값에 오류가 있으면 2단계 [다음]에서 1단계로 돌아갑니다. 장소 검색 시트(`PlaceSearchSheet`)는 카카오맵 SDK(`shared/sdk/kakaoMap`)를 시트에서 처음 검색할 때만 불러오고, 고른 장소명을 장소 입력칸에 30자까지 넣습니다.
- GA4는 `shared/analytics`의 타입·전송 함수를 사용하고, 각 화면의 행동 발생 지점에서 호출합니다. 생성 성공용 `trackCreateEventSuccess`는 `features/create-event`에 두며 실제 API-01 성공 전에는 호출하지 않습니다. 체크리스트는 공통 화면·편집 훅에서 진입 경로를 전달해 집계합니다. 리마인드 저장 집계는 `views/reminder`의 공통 폼 훅에서 저장 완료 후 처리하고, 관리 코드 복사 집계는 `features/share-invitation`의 실행 잠금 안에서 처리합니다.
- 3-2 수정 모드는 API-09·05 형태의 목업 조회·저장을 분리하고 생성 draft·사진 상태와 독립적으로 관리합니다. 변경하지 않은 지난 시각·마감일은 유지하고 KST 다음 날부터 수정을 차단합니다. 실제 API-19 사진 업로드는 후속 연동입니다.
- 리마인드(2-3)는 `views/reminder`에서 생성·생성 후 경로를 조합합니다. 각 view가 레이아웃·폼을 조합하고, 폼은 일자·시간·문구 필드로 나눕니다. draft 저장과 실제 API-14 연결은 각 view가 담당하며 분 단위 시계는 `shared/hooks/useMinuteClock`을 재사용합니다. 게스트·정산 리마인드의 제목·발송일 칩·안내 문구·마감 시각은 `REMINDER_KIND_META`와 `reminderKind`의 함수로 나눕니다. 1-3 버튼 조건은 `entities/event`의 `getSettlementReminderAction`에 둡니다. 별도 `features/set-reminder`는 만들지 않습니다.
- 한 화면에서만 쓰이는 UI는 `views` 슬라이스 내부에 둡니다. (`views/create-event/ui`의 `CategoryCard`(3-1)·`FeatureCard`(3-3), 체크리스트 항목·항목 바텀시트(7-1 ~ 7-3))
- 참석/불참 응답 제출(기기별 응답 기록, 중복 제출 방지 포함)은 2-1에서만 쓰이므로 `views` 슬라이스 내부에 둡니다. 다른 화면에서 응답 기능이 필요해지면 `features`로 옮깁니다.
- 헤더와 하단 영역(버튼·탭바)은 layout이 아니라 각 화면(`views`)에서 `Header`·`Footer`로 붙입니다. 예외로 회원 탭 화면(5-1, 5-2)은 `app/(member)/(tabs)/layout.tsx`가 `views/member-tabs`의 `MemberTabsLayout`으로 헤더와 하단 탭바(`MEMBER_NAV_ITEMS`, `shared/config/navigation.tsx`)를 함께 그립니다. 탭을 오갈 때 헤더·탭바가 다시 그려지지 않아야 탭바 선택 배경이 미끄러지듯 움직이기 때문입니다. 탭 전환 시 각 화면의 제목(`PageIntro`)은 그대로 두고, 그 아래 영역만 `fade-in`으로 나타납니다.

- 모임 유형 메타는 `entities/event/model`에 둡니다. `@/entities/event`의 `EVENT_TYPES`·`EventType`·`EVENT_TYPE_META`로 12종의 코드·라벨·PNG 이미지(`image`)를 공유합니다. 3D 이미지는 `next/image`로 표시하며, `EVENT_TYPES`는 3-1 화면의 표시 순서를 따릅니다. 시즌이 끝난 `CHRISTMAS_PARTY`·`YEAR_END_PARTY`는 기존 이벤트 표시를 위해 목록에 두고, 3-1(`EventTypeView`의 `HIDDEN_EVENT_TYPES`)에서만 숨겨 10종을 보여 줍니다. `CUSTOM`의 라벨은 선택 화면용이며, 직접 입력 유형의 이름은 3-2에서 입력한 제목을 사용하며, 생성 draft의 `customEventType`에 동일한 값으로 저장합니다.

3-3의 옵션 값은 화면 내부에서만 관리하고 API·draft에 넣지 않습니다. 비회원의 준비 옵션 선택 시 draft 소유 atom에서 저장된 초안과 대기 중 변경분을 복원·병합한 뒤 draft와 진입 위치 `entry_point='prep_3_3'`를 sessionStorage에 저장합니다. 읽기 실패가 지속되면 로그인으로 이동하지 않습니다. 로그인 콜백은 me를 다시 확인해 회원이면 초안 복원 후 체크리스트로 복귀합니다. 진입 위치 저장은 `entities/user`의 `saveLoginEntryPoint`를 씁니다. 3-1·3-2·3-3 재진입, 초안 편집·초기화 시 준비 옵션 진입점만 정리하며 다른 로그인 흐름은 보존합니다. 콜백에서 저장소 복원이 실패하면 안내와 복원 재시도를 제공하고, 복귀 버튼은 3-3에서 들어온 경우에만 옵션 화면(3-3)으로, 그 외(1-1·4-2·진입 위치를 읽지 못한 경우)는 5-1로 보냅니다.

### 초대장 조회·응답 (2-1)

- 화면은 `views/invitation`입니다. 카드·봉투는 `entities/event`의 `InvitationCard`와 공용 `Envelope`(small)를 쓰고, API-06 응답 타입은 `entities/event`의 `GuestInvitation`(카드 정보 + `rsvpDeadline`·`rsvpOpen`)입니다. 오류 화면 `InvitationErrorView`는 앱 공통 404(`app/not-found.tsx`)에서도 씁니다.
- 상태 우선순위: 조회 중·조회 실패(네트워크 오류·5xx, 다시 불러오기) → 오류·만료(404·410, `InvitationErrorView`) → 응답 마감(`rsvpOpen === false`) → 이미 응답함 → 응답 가능(`RsvpForm`). 마감·기응답은 초대장은 그대로 두고 폼 자리에 안내와 [완료](권한별 홈)를 보여 줍니다.
- 기응답은 `views/invitation/model/rsvpRecord.ts`가 `localStorage`(`moimzip:rsvp:{shareCode}`)에 남긴 기록으로만 판별합니다. 서버 렌더링 중에는 기록을 알 수 없어 하단 영역을 비워 두고 브라우저에서 확인한 뒤 그립니다.
- 「수정됨」은 카드 안이 아니라 제목 바로 아래에 회색으로 표시하므로, 카드에는 `edited: false`로 넘깁니다.
- 초대장(API-06)은 page가 아니라 브라우저에서 `views/invitation/model/useInvitation.ts`로 조회합니다. 요청 함수와 query key는 `entities/event`의 `getInvitation`·`invitationQueryKey`입니다.
- 공유 카드(OG)는 page의 `generateMetadata`가 `views/invitation/model/getInvitationMetadata.ts`를 불러 모임 제목·대표 사진으로 만듭니다. 사진이 없으면 기본 이미지를, 없는 초대장·만료·조회 실패(3초 초과 포함)면 `shared/config/siteMetadata.ts`의 사이트 공통 OG를 씁니다. 카카오톡 수집기가 OG를 `<head>`에서 읽도록 `next.config.ts`의 `htmlLimitedBots`에 `kakaotalk-scrap`을 추가합니다.
- 참석 응답(API-07)은 `entities/response`의 `submitRsvp`를 `useRsvpForm`의 mutation으로 보냅니다. 409 `RSVP_CLOSED`면 초대장 캐시의 `rsvpOpen`을 `false`로 바꿔 마감 안내로, 404 `INVITATION_NOT_FOUND`면 초대장을 다시 불러와 오류 화면으로, 400 `VALIDATION_FAILED`면 `errors[].field`(`name`·`email`) 입력칸에 에러를 표시합니다. 그 외는 실패 토스트입니다.

### 회원 홈·내 모임 (5-1, 5-2)

- 화면은 `views/member-home`(5-1)과 `views/my-events`(5-2)이고, 헤더·탭바는 공통 틀 `views/member-tabs`가 그립니다. 목록 카드는 두 화면이 함께 쓰므로 `entities/event`의 `EventCard`(공용 `ListCard`에 유형 아이콘·`yyyy.MM.dd` 날짜·상태 뱃지를 넘김)로 둡니다.
- 상태 뱃지와 5-2 상단 범례 칩은 `EVENT_STATUS_META`(`IN_PROGRESS` 진행중·lime, `DONE` 완료·secondary)를 함께 씁니다. 범례 칩은 필터가 아니라 `ListCardBadge`를 그대로 보여 주는 안내입니다.
- 목록은 API-09(`entities/event`의 `getMyEvents`)로 조회합니다. 5-1은 `myEventsQueryOptions({ size: 3 })`, 5-2는 `views/my-events/model/useMyEventsQuery`가 `myEventsInfiniteQueryOptions()`로 `hasNext` 기준 무한 스크롤을 합니다.
- 홈에서 로고를 누르면 이동 대신 공통 스크롤 영역(`data-app-scroll`)을 맨 위로 올립니다. (`features/auth`의 `HomeLogo`)

### `shared/ui` 후보

디자인 시안에서 여러 화면에 반복되고 도메인 용어가 없는 UI입니다. 실제로 사용하는 화면을 구현할 때 함께 추가합니다.

| 분류     | 컴포넌트                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 버튼     | `ButtonBase` 기반 `Button`(Large·Small), `TextButton`(Secondary·Lime), `LinkButton`, `IconButton`, `SelectionIndicator` (구현 완료)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 입력     | `InputBase` 기반 `FilledInput`·`InfoField`·`InfoFieldInput`·`LineInput`·`SearchInput`, `textarea` 기반 `TextFieldInput` (구현 완료), 라벨·필수 표시·에러 문구·글자 수 카운터를 묶은 입력 필드                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 목록     | 이미지·제목·설명·상태 뱃지를 보여주는 목록 카드(`ListCard`, 구현 완료)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 선택     | 체크박스(`Checkbox`, 구현됨), 날짜 선택(`DatePicker`, 구현됨), 시간·분 선택(`Dropdown`, 구현 완료: 선택지는 props로 전달), 세그먼트 컨트롤(필터 칩), 이미지 업로드, 이미지 박스(`ImageBox`, 구현됨: 프로필·대표 사진 등 모서리가 둥근 이미지, 기본 이미지 지정 가능)                                                                                                                                                                                                                                                                                                                                                  |
| 오버레이 | 바텀시트, 토스트(구현 완료)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 레이아웃 | 헤더(`Header`, 구현 완료: `left`·`center`·`right` 3등분 slot, 부품 `HeaderBackButton`·`HeaderLogo`·`HeaderMyPageButton`), 화면 제목(`PageTitle`, 구현 완료: 작업 화면의 가운데 28px 제목), 화면 소개(`PageIntro`, 구현 완료: 홈·목록 화면의 왼쪽 24px 제목+설명), 하단 영역(`Footer`, 구현 완료: 버튼 1개 `FooterButton`·버튼 2개 `FooterButtonGroup`+`FooterGroupButton`·탭 내비게이션 `FooterNav`), 봉투 틀(`Envelope`, 구현 완료: `size` large·small), 안내 화면 가운데 묶음(`ResultMessage`, 구현 완료: 아이콘·제목·설명, 2-1 오류·만료, 2-2 응답 완료, 404)                                                      |
| 분류     | 컴포넌트                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 버튼     | `ButtonBase` 기반 `Button`(Large·Small), `TextButton`(Secondary·Lime), `LinkButton`, `IconButton`, `SelectionIndicator` (구현 완료)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 입력     | `InputBase` 기반 `FilledInput`·`InfoField`·`InfoFieldInput`·`LineInput`·`SearchInput`, `textarea` 기반 `TextFieldInput` (구현 완료), 라벨·필수 표시·에러 문구·글자 수 카운터를 묶은 입력 필드                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 목록     | 이미지·제목·설명·상태 뱃지를 보여주는 목록 카드(`ListCard`, 구현 완료), 카드 밖에서도 같은 모양으로 쓰는 상태 뱃지(`ListCardBadge`, 구현 완료: 4-2 색상 안내 칩)                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 선택     | 체크박스(`Checkbox`, 구현됨), 날짜 선택(`DatePicker`, 구현됨), 시간·분 선택(`Dropdown`, 구현 완료: 선택지는 props로 전달), 세그먼트 컨트롤(필터 칩), 이미지 업로드, 이미지 박스(`ImageBox`, 구현됨: 프로필·대표 사진 등 모서리가 둥근 이미지, 기본 이미지 지정 가능)                                                                                                                                                                                                                                                                                                                                                  |
| 오버레이 | 바텀시트, 토스트(구현 완료)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 레이아웃 | 헤더(`Header`, 구현 완료: `left`·`center`·`right` 3등분 slot, 부품 `HeaderBackButton`·`HeaderLogo`·`HeaderMyPageButton`), 화면 제목(`PageTitle`, 구현 완료: 작업 화면의 가운데 28px 제목), 화면 소개(`PageIntro`, 구현 완료: 홈·목록 화면의 왼쪽 24px 제목+설명), 하단 영역(`Footer`, 구현 완료: 버튼 1개 `FooterButton`·버튼 2개 `FooterButtonGroup`+`FooterGroupButton`·탭 내비게이션 `FooterNav`), 봉투 틀(`Envelope`, 구현 완료: `size` large·small), 큰 봉투 화면 레이아웃(`EnvelopeLayout`, 구현 완료), 로고·아이콘·제목·설명·하단 버튼 안내 화면(`ResultScreen`, 구현 완료: 2-1 오류·만료, 2-2 응답 완료, 404) |

- Header 아래 제목은 두 컴포넌트로 나눕니다. Figma에서도 서로 다른 컴포넌트라 한쪽 시안이 바뀌어도 영향이 섞이지 않도록 합니다.
  |       | `PageTitle`                               | `PageIntro`                                                         |
  | ----- | ----------------------------------------- | ------------------------------------------------------------------- |
  | Figma | `Input_Line/Header_1`                     | `Header_2` + `Caption`                                              |
  | 모양  | 가운데 28px, Header 바로 아래 5rem 줄     | 왼쪽 24px, Header 아래 2rem에 5rem 줄 + 선택 설명(0.5rem 아래 12px) |
  | 화면  | 작업 화면: 3-2·2-3·7-1, 2-1·2-2 안내 화면 | 홈·목록 화면: 1-1·5-1·5-2·4-2                                       |
- 두 컴포넌트는 제목만 그립니다. 화면 뼈대는 아래 [화면 뼈대](#화면-뼈대) 규칙대로 각 화면(`views`)이 직접 가집니다.

### 화면 뼈대

화면 뼈대(`Header` → `<main>` → `Footer`)는 공용 레이아웃 컴포넌트로 묶지 않고 각 화면(`views`)이 직접 배치합니다.

- **이유**: 화면마다 제목 아래 내용이 전부 다릅니다(1-1 봉투+폼, 5-1 대시보드, 4-2 참석 목록, 3-2 큰 봉투 폼). 뼈대를 레이아웃이 쥐면 slot에 맞추느라 화면 구조를 비틀게 되고, 레이아웃 이름보다 역할이 커집니다. 그래서 `TitleLayout`(제목+설명+하단 버튼)과 `EnvelopeLayout`(헤더+제목+큰 봉투+하단 버튼)을 없앴습니다.
- **위치는 부품이 스스로 잡습니다**: `Header`는 화면 맨 위에 붙고(`sticky top-0`), `Footer`는 세로 flex 부모의 맨 아래로 내려가며(`mt-auto`) 아래 여백 2rem을 두며, 화면이 스크롤되면 하단에 붙어 있습니다(`sticky bottom-0`). 그래서 화면은 순서대로 놓기만 하면 됩니다.
- **안내 화면도 같은 뼈대**: 2-1 오류·만료, 2-2 응답 완료, 404도 Header·`<main>`·`Footer`는 화면이 직접 두고, 가운데 아이콘·제목·설명 묶음만 `ResultMessage`로 씁니다.

기본 모양:

```tsx
export const SomeView = () => (
  <>
    <Header left={…} center={<HomeLogo />} right={…} />
    <main className='flex flex-1 flex-col'>
      {/* 제목: 작업 화면은 PageTitle, 홈·목록 화면은 PageIntro */}
      <PageIntro title='…' description='…' />

      {/* 본문: 의미 단위로 section + aria-label (스크린리더에서 영역 단위로 이동) */}
      <section aria-label='…' className='flex-1'>
        …
      </section>

      {/* 하단 영역: 버튼 1개·2개·탭바 중 선택 */}
      <Footer>
        <FooterButton onClick={…}>다음</FooterButton>
      </Footer>
    </main>
  </>
);
```

- `Header`는 `<main>` 밖, 제목·본문·`Footer`는 `<main>` 안에 둡니다. `<main>`은 `flex flex-1 flex-col`로 남은 높이를 채워 `Footer`가 화면 아래로 내려가게 합니다.
- 제목은 위 표대로 고릅니다. 작업 화면은 `<Header left={<HeaderBackButton onClick={() => router.back()} />} />` + `PageTitle`, 홈·목록 화면은 `<Header center={<HomeLogo />} right={<HeaderMyPageButton onClick={…} />} />` + `PageIntro`입니다.
- 하단 영역은 `Footer` 안에 부품 하나를 넣습니다: 버튼 1개 `FooterButton`, 버튼 2개 `FooterButtonGroup`(한 선택지 묶음이면 `role='group'`·`aria-label`) + `FooterGroupButton` 두 개, 탭바 `FooterNav`. 폼 밖의 하단 버튼으로 제출할 때는 `type='submit'`과 `form`(폼 `id`)을 넘기고, 입력 상태는 화면의 `model` 훅으로 빼서 폼과 버튼이 함께 씁니다. (예: 1-1 `useHostCodeForm`)

#### 큰 봉투 화면 (3-2·3-4·1-3)

큰 봉투 화면도 같은 뼈대에 `Envelope`를 놓아 만듭니다. 아래 예시는 기본 뼈대이며, 3-2·3-4·1-3은 봉투가 화면 바닥까지 닿아 여백 값이 다릅니다(표 아래 설명 참고). Figma 기준 봉투는 **화면 바닥에서 66.22px(6.622rem) 위에서 끝나고**, 하단 CTA 버튼은 봉투 앞면 위에 **겹치는 것이 정상**입니다.

```tsx
<>
  <Header left={<HeaderBackButton onClick={() => router.back()} />} />
  <main className='flex flex-1 flex-col'>
    <PageTitle>초대장을 작성해주세요</PageTitle>

    {/* 봉투는 화면 바닥에서 6.622rem 위에서 끝나고, 하단 영역(7.2rem)과 0.578rem 겹칩니다. */}
    <section aria-label='초대장 정보' className='mt-[1.3rem] -mb-[0.578rem] flex flex-1 flex-col'>
      <Envelope icon={…} scrollable className='flex-1 basis-0'>
        …
      </Envelope>
    </section>

    {/* Footer는 기본으로 봉투 앞면 위(z-40)에 그려집니다. */}
    <Footer>
      <FooterButton>다음</FooterButton>
    </Footer>
  </main>
</>
```

| 값                   | 의미                                                                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `mt-[1.3rem]`        | 봉투 아이콘이 제목 아래 1.3rem에서 시작 (Figma)                                                                                                                                |
| `-mb-[0.578rem]`     | `Footer` 높이 7.2rem(버튼 5.2rem + 아래 여백 2rem) − 봉투 하단 여백 6.622rem = 0.578rem 만큼 봉투를 하단 영역 쪽으로 내려 겹칩니다.                                            |
| `flex-1 basis-0`     | `scrollable` 봉투가 남는 높이를 채웁니다. 화면이 길면 내지가 위로 늘어나고, 짧으면 내지가 줄어 내지 안에서 스크롤하며, 최소 높이까지 줄어도 부족하면 화면 전체가 스크롤됩니다. |
| `Footer` 기본 `z-40` | 봉투 앞면(`z-20`)·아이콘(`z-30`)보다 위에 버튼을 그립니다. (`Header`와 같은 단계)                                                                                              |

- `Footer`는 다른 화면과 똑같이 `<main>` 안 맨 아래에 그대로 둡니다. 절대 위치로 띄우지 않으므로 화면 전체가 스크롤될 때도 하단 영역 높이가 스크롤 높이에 포함됩니다.
- 겹침 값(0.578rem)은 하단 영역이 버튼 한 줄(`FooterButton` 또는 `FooterButtonGroup`, 둘 다 높이 5.2rem)일 때 기준입니다. 버튼 위에 안내 칩 등을 추가해 하단 영역이 높아지면 겹침 값도 다시 계산합니다.
- 화면 시안은 840px 이하 화면에서 스크롤이 생기지 않도록 740px 기준으로 맞춥니다. 화면 높이에 따라 시안을 나누지 않습니다.
- 3-2도 3-4처럼 봉투와 `Footer`를 grid의 같은 칸에 겹칩니다(내지 410px). 입력칸이 내지 안에서 스크롤되면 쓰기 불편하므로 `growable`로 두고, 340×660 화면까지 스크롤 없이 들어가도록 아이콘(`--icon`)과 내지 최소 높이를 남는 화면 높이에 맞춰 줄입니다. 오류 문구로 내용이 길어질 때만 페이지가 스크롤됩니다.
- 3-4는 봉투가 화면 바닥까지 닿고 하단 영역이 그 위에 놓이므로(내지 400px), 봉투와 `Footer`를 grid의 같은 칸에 겹칩니다. 내용이 길면 1-3처럼 내지 안에서만 스크롤하고(`scrollable`), 내지 끝 빈 공간은 `coveredSpaceClassName`으로 3-4 값에 맞춥니다.
- 1-3은 봉투가 화면 바닥까지 닿고 고정 `Footer`가 그 위에 놓이며, 내용이 길면 내지 안에서만 스크롤합니다(`scrollable`). 내지 하단부터 봉투 하단까지의 여백을 1-3 시안 값(`stageClassName`)으로 바꾸므로, 내지 끝 빈 공간(앞면에 가려지는 높이)도 `coveredSpaceClassName`으로 함께 맞춥니다.
- 작은 봉투 화면(4-1·6-1)은 `Envelope size='small'`을 본문 안에 그대로 둡니다. (화면 높이를 채우거나 하단 영역과 겹치지 않음) 화면이 짧으면(4-1 740px, 6-1 약 670px 미만) 봉투를 뺀 나머지 높이를 빼고 남는 높이에 맞춰 봉투 폭을 줄입니다. (6-1 26rem, 4-1 관리 코드 있음 31.4rem·회원 23.6rem, 두 화면 모두 최소 27rem까지만 줄이고 더 짧으면 화면 전체 스크롤) 편지지 높이는 고정이라 내용이 넘치면 편지지 안에서 스크롤합니다(`scrollable`, 2-1·4-1·6-1).

- 봉투 틀은 상단 아이콘(`icon`)과 내부 콘텐츠(`children`)를 slot으로 받는 장식 컴포넌트로 `shared/ui/envelope`에 두고, 그 안에 들어가는 초대장 내용은 `entities/event`의 `InvitationCard`가 담당합니다. 기본 정보 폼(3-2)처럼 초대장 대신 폼이 들어가는 화면도 같은 틀을 사용합니다.
  - `Envelope`는 봉투 뒷면·내지(배경·크기·둥글기·그림자)·앞면과 상단 아이콘 배치만 담당합니다. `large`(1-3·3-2, 시안 기준 내지 304×440)는 편지지가 봉투에 깊이 들어간 1-3 시안 위치를 따르고, `small`(4-1·6-1, 시안 기준 내지 204×244)은 봉투가 -7.21° 기울어집니다.
  - 큰 봉투가 화면을 차지하는 화면(3-2·3-4·1-3)은 레이아웃 컴포넌트 없이 화면이 `Envelope`(3-4·1-3은 `scrollable`, 3-2는 `growable`)와 `Footer`를 직접 배치합니다. 배치 값은 [큰 봉투 화면](#큰-봉투-화면-3-23-41-3)을 따릅니다. 작은 봉투 화면(4-1·6-1)은 `Envelope`를 그대로 사용합니다.
  - 크기·위치는 시안 폭(390px) 대비 비율(`cqw`)로 계산해 모든 폰에서 같은 비율로 보이며, 봉투는 공통 레이아웃의 좌우 여백을 넘어 화면 양끝까지 채웁니다.
  - 초대장 내용은 `entities/event`의 `InvitationCard`(구현 완료)를 `Envelope` 안에 넣어 씁니다. 데이터는 `Invitation` 타입(API-06·09 응답 기준)으로 받고, `size`(large·small)와 `variant='past'`(1-3 과거형, `attendeeCount`로 참석 인원)를 지정합니다. 일시·참가비·조사(으로/로) 문구는 `model/formatInvitation.ts`에서 만듭니다.
  - 내지 안쪽 여백은 내용(대표 사진·참가비 유무)에 따라 달라지므로 `InvitationCard`에서 정합니다. Figma '초대장 패딩값' 기준 값(시안 폭 390px 기준 px)은 아래와 같으며, `Envelope`와 같은 비율로 줄어들도록 `cqw`로 옮깁니다.

    | 크기  | 대표 사진 있음                  | 대표 사진 없음                                                             |
    | ----- | ------------------------------- | -------------------------------------------------------------------------- |
    | large | 상단 45, 좌우 35 (사진 234×138) | 상단 75(참가비 있음)·105(참가비 없음), 좌우 30 (시안 90·120에서 15씩 줄임) |
    | small | 상단 20, 좌우 30 (사진 144×88)  | 상단 45(참가비 있음)·55(참가비 없음), 좌우 20 (시안 55·65에서 10씩 줄임)   |

- `ListCard`는 표시 틀만 담당합니다. 모임 유형 아이콘·진행/완료 판단(`entities/event`의 `EventCard`)과 참석 상태 문구(`entities/response`의 `RsvpCard`)는 각 도메인에서 `ListCard`에 값을 넘겨 만듭니다. 오른쪽 위 뱃지는 `ListCardBadge`로 따로 내보내, 4-2의 [참석]/[불참석] 색상 안내 칩처럼 카드 밖에서도 같은 모양(`tone`: `lime`·`secondary`)으로 씁니다.
- 카카오 로그인 버튼은 인증 기능의 진입점으로 `features/auth`에 배치하며, 실제 로그인 연동은 API 연동 단계에서 구현합니다.
- 버튼 컴포넌트는 `shared/ui/button`에 구현되어 있으며 `@/shared/ui`에서 가져옵니다. 생성 화면 전용 카드는 `views/create-event/ui`에 두고, 이미지와 문구·선택 상태를 props로 전달합니다. 사용 방법은 [버튼 컴포넌트 문서](../design/buttons.md)를 참고합니다.
- 입력 컴포넌트는 `shared/ui/input`에 구현되어 있으며 `@/shared/ui`에서 가져옵니다. 공통 기반인 `InputBase`는 폴더 내부에서만 사용합니다. 사용 방법은 [입력 컴포넌트 문서](../design/inputs.md)를 참고합니다.

- `DatePicker`와 `DatePickerSheet`는 도메인과 무관한 날짜 선택 UI로 `shared/ui/date-picker`에 둡니다. 날짜 계산·키보드 이동은 재사용하고, 시트는 공용 `BottomSheet` 안에서 임시 선택 후 [선택 완료] 시에만 값을 전달합니다. 생성·수정 화면의 날짜 제한과 저장 처리는 상위 화면에서 관리합니다.

- `TimePicker`와 `TimePickerSheet`는 `shared/ui/time-picker`의 시간 선택 UI입니다. `TimePicker`는 오전·오후 버튼과 시(1 ~ 12시)·분(10분 단위) `Dropdown` 묶음으로 2-3 발송 시각과 3-2가 함께 쓰고, `TimePickerSheet`는 `BottomSheet` 안에서 임시 선택 후 [선택 완료] 시에만 24시간제 `HH:mm`을 전달합니다. 선택값과 `HH:mm` 변환은 `timePickerUtils`에 둡니다.

- `Toast`는 `shared/ui/toast`에 두며 문구는 호출부에서 전달합니다. Jotai 상태와 자동 닫힘은 공용 UI에서 관리하고, `app/layout.tsx`에서 `JotaiProvider` 안에 전역 표시 영역을 연결합니다. 표시·닫힘에 0.3초 페이드를 적용하며, 표시 시점의 포커스가 있는 모달에 연결하고, 닫힘·제거 시 남은 모달이나 본문으로 옮깁니다. 접근성 안내는 시각 표시와 분리해 빈 영역을 먼저 렌더링합니다.

- `BottomSheet`는 `shared/ui/bottom-sheet`의 공용 모달입니다. `open`·`onClose`로 제어하고 본문(`children`)·하단 버튼(`footer`)을 조합하며, 상태와 API 요청은 상위 화면에서 관리합니다. 높이는 기본적으로 내용에 맞추고 `size='large'`로 기존 높이를 선택합니다. `title`은 접근 가능한 이름이며, 초기 포커스는 `initialFocusRef`로 전달한 요소에 모달이 열린 뒤 적용합니다.

- `Popup`은 `shared/ui/popup`의 화면 가운데 확인 팝업입니다. `open`·`onClose`로 제어하고 `title`·`description`(선택)·하단 버튼(`actions`)을 받습니다. 버튼은 같은 폴더의 `PopupButton`(2등분)을 넣고, 되돌릴 수 없는 동작은 `tone='danger'`로 표시합니다. 모달 열기·배경 클릭 닫기·스크롤 잠금은 `bottom-sheet` 폴더의 훅(`useModalDialog`·`useBackdropDismiss`·`useScrollLock`)을 같이 씁니다. 로그아웃·탈퇴처럼 문구와 요청이 정해진 팝업은 사용하는 화면·기능 슬라이스에서 조합합니다.

- `ActionMenu`는 `shared/ui/action-menu`의 버튼 아래 동작 메뉴입니다. `open`·`onClose`·메뉴를 연 버튼(`anchorRef`)·항목(`items`: 문구·아이콘·`onSelect`)을 받습니다. 위치는 호출부가 `relative` 부모 안에서 `className`으로 정합니다. 열고 닫을 때 0.2초 동안 투명도·크기·위치가 바뀌고(동작 줄이기 설정 시 생략), 항목을 고르면 알아서 닫힙니다. 바깥 클릭·Tab·ESC로도 닫히고, 항목은 위아래 방향키로 옮깁니다(Tab으로는 들어가지 않음). 항목 선택·Tab·ESC로 닫으면 연 버튼으로 포커스를 돌려줍니다. (3-2 대표 사진 변경·삭제)

- `CircularProgress`는 `shared/ui/circular-progress`의 원형 진행률입니다. `value`(0 ~ 100)를 5% 단위로 반올림해 그리고(스크린리더에는 실제 값을 전달), ring 그림은 폴더 내부의 `CircularProgressRing`이 담당하며, 가운데 아이콘은 `children`으로 받습니다. 진행률 계산은 상위 화면에서 합니다. (7-1 체크리스트)

- `Header`는 `shared/ui/header`의 배치 전용 컴포넌트입니다. `left`·`center`·`right` 세 칸만 받고, 칸에는 같은 폴더의 부품(`HeaderBackButton`·`HeaderLogo`·`HeaderMyPageButton`)을 넣습니다. 부품의 모양·접근 가능한 이름은 고정하고 누를 때의 동작만 화면에서 넘깁니다(버튼은 `onClick`, 로고는 이동할 주소 `href`). 여러 화면이 같은 조합을 쓰면 그 조합을 `views`·`features`에 작은 헤더 컴포넌트로 만들어 씁니다. Header 아래 화면 제목은 `PageTitle`로 둡니다.

- `Footer`는 `shared/ui/footer`의 하단 영역 틀입니다. `fixed`를 지정하면 하단에 고정하고 실제 푸터 높이만큼 본문 공간을 확보합니다. 세로 flex 부모의 맨 아래로 내려가고(`mt-auto`) 버튼·탭바 아래 여백 2rem(안전 영역이 더 크면 안전 영역)을 둡니다. 내용이 길어 화면이 스크롤되면 `sticky bottom-0 z-40`으로 하단에 붙어 있어 CTA 버튼이 항상 보입니다. CTA가 아닌 하단 안내처럼 고정하지 않을 영역은 `className='static'`을 넘깁니다(예: 로그인 안내). 안에는 부품을 넣습니다: 버튼 1개 `FooterButton`(전체 너비 큰 버튼), 버튼 2개 `FooterButtonGroup` 안에 `FooterGroupButton` 두 개(2등분·간격 1.6rem), 탭 내비게이션 `FooterNav`(가운데). 부품은 버튼 속성을 그대로 받아, 폼 밖에서 제출할 때는 `type='submit'`과 `form`을 넘깁니다. 화면은 `Footer`를 `<main>` 맨 아래에 직접 둡니다. 큰 봉투 화면처럼 하단 영역이 본문 위에 겹쳐도 기본 `z-40`으로 버튼이 위에 그려지므로 `relative`를 넘기지 않습니다(`sticky`가 풀립니다). 서버 컴포넌트에서도 쓸 수 있도록 `Footer.Button` 같은 점 표기 대신 이름을 따로 내보냅니다. (`BottomSheet`의 `footer`는 시트 안 버튼 자리로 이 `Footer`와 별개입니다)

- `ResultMessage`는 `shared/ui/result-message`의 안내 화면 가운데 묶음(아이콘 + 제목 + 설명)입니다. 남는 높이를 채우고 그 가운데에 둡니다. Header·`<main>`·`Footer`는 화면이 직접 두며, 문구와 [완료] 이동(`getHomePath`)도 화면에서 정합니다. (2-1 오류·만료, 2-2 응답 완료, 404)

## 인증

백엔드는 서버 세션 + 세션 쿠키 방식을 사용합니다. 로그인 여부는 API-12(내 정보 조회) 응답으로만 판단하며, 프론트는 토큰을 저장하거나 인증 헤더를 붙이지 않습니다. 인증 흐름, 목업 사용법, 연동 체크리스트는 [서버 연동·인증 가이드](./server-integration.md)를 참고합니다.

| 위치                      | 책임                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------ |
| `entities/user`           | 로그인 상태 훅 `useAuth()`(`loading`·`member`·`guest`·`error`), API-12 요청 함수, 권한별 홈 경로 |
| `features/auth`           | 카카오 로그인 버튼, 회원 전용 가드 `MemberGuard`, 로그인 결과 처리·로그아웃(연동 시)             |
| `app/(member)/layout.tsx` | 회원 전용 route group. 이 안의 화면은 `MemberGuard`를 거칩니다.                                  |
| `shared/config/routes.ts` | 여러 레이어에서 이동 목적지로 쓰는 경로 상수 ([화면 맵과 라우트](./routes.md))                   |
| `shared/api`              | 공통 HTTP 클라이언트. `/api` + rewrites, CSRF 헤더, `ApiError` 에러 정규화를 담당합니다.         |

공용 `Header`·`HeaderLogo`는 인증 상태와 목적지를 직접 판단하지 않습니다. 로고를 누르면 **모든 화면에서** 권한별 홈(회원 5-1, 비회원 1-1)으로 이동하며(PM 확정), 이 동작은 `features/auth`의 `HomeLogo`가 `useAuth()`·`getHomePath()`로 처리합니다. 화면은 `<Header center={<HomeLogo />} />`처럼 넣고, 프로필 수정 모드에서는 `disabled`를 전달합니다. 로고는 `href`가 있는 링크라 새 탭 열기·주소 복사가 됩니다. 로그인 확인 전(loading)·확인 실패(error)에는 목적지를 몰라 누를 수 없는 로고 그림으로 그립니다.
`useAuth()`는 API-12 응답으로 로그인 상태를 정합니다. 로컬에서 회원 화면을 확인하는 방법은 [서버 연동 가이드](./server-integration.md#로그인-상태-확인-api-12)를 따릅니다.

## 레이어 추가 기준

아래와 같은 필요가 생기면 **팀 논의 후** 해당 레이어를 추가하고, 이 문서의 구조와 의존성 규칙, ESLint 설정을 함께 갱신합니다.

| 레이어    | 추가 시점                                                                                          |
| --------- | -------------------------------------------------------------------------------------------------- |
| `widgets` | 여러 기능과 도메인을 조합한 큰 UI 블록(예: 초대장 카드 + 공유 버튼 묶음)이 여러 화면에서 반복될 때 |

레이어를 모두 추가하면 의존 방향은 `app → views → widgets → features → entities → shared`가 됩니다.

### 생성 후 링크 공유 (4-1)

- `/create/share`의 화면은 `views/create-share`에 둡니다. 헤더·로고 없이 공용 `PageTitle`, 작은 `Envelope`·`InvitationCard`, 하단 버튼을 조합합니다. 비회원 관리 코드 영역은 이 화면 전용 조합 UI입니다.
- 생성 결과의 `eventId`·`shareCode`·`hostCode`와 sessionStorage 저장·조회·삭제·구독은 `features/create-event`가 소유합니다. `useCreateEventResult`가 대기·정상·결과 없음·손상·저장소 접근 실패를 구분하며 화면은 JSON을 직접 변환하지 않습니다. 저장소 접근 실패는 재시도할 수 있습니다. API-01 요청 함수와 요청·응답 타입은 `entities/event`에 두며, 생성 초안 변환과 결과 보관은 `features/create-event`가 담당합니다. `shareCode`는 명세에 없는 20자 제한을 두지 않고 URL 경로 안전성만 검사합니다. 공유 URL에는 `shareCode`만 사용합니다. 관리 코드 표시 여부는 생성 응답의 `hostCode` 유무로 판단합니다.
- 저장소 읽기에 실패하면 마지막 정상 생성 결과와 정리 대상을 화면 메모리에 유지합니다. 이때 공유·관리 코드 복사를 유지하고 다시 불러오기·초대장 확인 화면 복귀를 제공합니다. 삭제·손상·결과 교체를 실제로 읽거나 목업 모드로 전환하면 보관값을 갱신합니다.
- [완료]에서 정리가 실패하면 현재 화면과 코드를 유지하고 재시도를 안내합니다. 다른 화면으로 이미 이탈한 뒤의 정리 실패는 공용 토스트로 알립니다. 이 경우 저장소의 결과는 남으므로 공유 화면 재진입 후 정리를 다시 시도할 수 있습니다. 이탈 이후의 정리는 이동을 차단하지 않습니다.
- 새로고침은 생성 결과를 유지합니다. [완료] 또는 앱 안의 화면 이탈 시 해당 생성 결과와 사용한 초안·생성 시도 표시를 함께 정리합니다. Strict Mode의 효과 재실행이나 목업 모드 전환은 이탈로 취급하지 않습니다. 이탈 정리는 화면이 읽은 결과와 현재 저장값이 같을 때만 수행해 이후 생성 결과를 지우지 않습니다. [완료]는 기존 `useAuth()`가 확인한 회원은 5-1, 비회원은 1-1로 보냅니다. 인증 확인 실패를 비회원으로 처리하지 않습니다.
- 일반 진입에 생성 결과가 없으면 임의의 결과를 만들지 않고 초대장 확인 화면으로 돌아가는 안내를 제공합니다. 결과는 있지만 초안이 없으면 미리보기 대신 안내를 표시하고, 한 번만 받은 관리 코드의 복사와 [공유하기]는 쓸 수 있게 유지합니다. 사진은 초안의 원격 `photoUrl`을 사용합니다.
- 개발 환경에서 `/create/share?preview=1`로 명시적 목업을 확인합니다. 회원·비회원 안내는 현재 로그인 상태(API-12)를 따릅니다. `photo=1`을 더하면 Figma 사진 시안이 표시됩니다. 이 미리보기에서는 생성 결과 스토어 조회·구독·정리를 비활성화하며 저장된 실제 생성 결과를 표시하거나 삭제하지 않습니다. 배포 환경에서는 미리보기 쿼리가 동작하지 않습니다.
- 복사·공유는 `features/share-invitation`에서 처리합니다. 공통 `shared/utils/copyText`는 Clipboard API 실패·미지원 시 선택 영역 복사를 시도하고, 실패를 성공 토스트로 알리지 않습니다. [공유하기]는 4-1·6-1 모두 OS 기본 공유 화면(`navigator.share`)을 열고, 지원하지 않는 브라우저이거나 호출이 거부되면 링크를 복사합니다. 사용자가 공유 화면을 닫으면 토스트를 띄우지 않습니다. 4-1에는 회원·비회원 모두 링크 칸을 두지 않고(BUG-027), 6-1에서도 링크 칸을 뺐습니다. 카카오 SDK 피드 공유(`shareTarget='kakao'`, 현재 쓰는 화면 없음)에는 제목·대표 사진·공개 링크만 전달하고 사진이 없으면 기존 OG 이미지를 사용합니다. SDK 로딩·초기화·호출 실패는 기존 실패 토스트로 알리며 자동 복사하지 않습니다. SDK 호출 완료를 전송 완료로 안내하지 않습니다. 화면 이탈 후 끝난 작업은 늦은 토스트나 상태 갱신을 만들지 않습니다. GA4 `share_invitation`은 두 화면의 복사·공유 클릭 시 공통 훅에서 전송하며(OS 공유 화면을 열 수 있으면 `share_method: 'web_share'`, 지원하지 않아 링크 복사로 넘어가면 `'copy_link'`) `copy_host_code`는 후속 연결합니다.

### 생성 중 최종 미리보기

- `views/create-preview`는 기존 `InvitationCard`와 `Envelope`를 조합하고 `features/create-event` draft를 표시 데이터로 변환합니다. `/create/preview?from=checklist`는 체크리스트 복귀, 그 외는 준비 옵션 복귀입니다. 리마인드 화면은 생성 draft를 갱신한 뒤 이전 preview URL로 돌아오며 `from=checklist` 진입 정보를 유지합니다.
- 대표 사진은 3-2 생성·수정 공용 `useEventPhoto`가 검증·API-19 주소 발급·S3 원본 PUT·토스트·업로드 상태(`idle`·`uploading`·`error`)를 함께 관리하고, `EventPhotoAction`은 이 값만 그립니다. 업로드 성공 후 원격 `photoKey`·`photoUrl`만 초안이나 수정 상태에 반영하며, 3-4·수정 저장에서는 사진을 다시 올리지 않습니다. 업로드 중에는 사진 버튼과 다음 이동을 막고, 화면 이탈 시 요청을 취소합니다.
- 3-2 생성은 `useCreateEvent`, 수정은 `useEditEvent`가 폼 값·변경·제출·이탈·사진 동작과 제출 가능 여부(`canSubmit`)를 맡고 `CreateEventInfo`·`EditEventInfo`는 공용 `EventForm`을 그립니다. 생성 초안과 폼 값 변환은 `createEventForm`의 순수 함수로 둡니다.
- 3-4는 API-01 성공 응답을 `moimzip:create-event-result`에 보관하고 4-1로 이동합니다. 사진은 3-2에서 업로드한 `photoKey`만 전송하고, GA4와 캐시 무효화는 성공 콜백에서 실행합니다. 성공 응답은 루트 Jotai atom에도 보관해 화면 재진입 시 새 생성 대신 기존 결과를 사용합니다. POST 전에 관리 코드를 포함하지 않는 sessionStorage 시도 표시를 기록하며, 저장 불가·새로고침 후 응답 유실 시에는 재생성을 막습니다. 서버의 명시적 거절만 다시 제출할 수 있습니다. 오류 분기는 `getCreateEventFailure`가 정하며, `VALIDATION_FAILED`의 `photoKey` 오류는 초안 사진을 비우고 3-2로, 다른 3-2 입력 필드는 3-2로, `reminder` 필드는 리마인드 화면으로 보내며 서버 필드 메시지를 토스트로 표시합니다. 서버 멱등성 계약이 없어 응답 유실 시 hostCode 자체를 복원할 수는 없습니다. 4-1 미리보기는 초안을 사용하므로 생성 직후 초안을 지우지 않습니다. 공유 결과는 완료·이탈 시 정리합니다.

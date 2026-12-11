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

| 레이어     | 슬라이스(예정)     | 담당                                                                                                                                                                                                                                        | 사용 화면                                   |
| ---------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `views`    | `create-event`     | 생성 화면 전용 유형 카드(`CategoryCard`)와 준비 옵션 카드(`FeatureCard`)                                                                                                                                                                    | 3-1, 3-3                                    |
| `views`    | `checklist`        | 7-1 생성·기존 이벤트의 공용 화면, 체크리스트 목록·상태 UI, draft 저장과 완료 상태 변경. 항목 편집 시트는 7-2·7-3에서 연결                                                                                                                   | 7-1                                         |
| `views`    | `event-form`       | 생성·수정 공용 기본 정보 폼(`EventForm`), 생성 draft 연결(`CreateEventInfo`), 날짜·사진 입력 UI                                                                                                                                             | 3-2                                         |
| `views`    | `landing`          | 1-1 메인 랜딩 화면과 비회원 관리 코드 입력 폼(`HostCodeForm`)                                                                                                                                                                               | 1-1                                         |
| `views`    | `invitation-done`  | 2-2 응답 완료 화면 (`ResultMessage` + 체크 애니메이션, [완료]는 권한별 홈)                                                                                                                                                                  | 2-2                                         |
| `entities` | `event`            | 이벤트 타입·API, 진행/완료·호스트 여부·응답 마감 판단, 모임 유형별 이름·아이콘 매핑, 초대장 카드(`InvitationCard`), 목록 아이템(`EventCard`), 라이트 호스트 관리 코드 형식 검사·sessionStorage 저장(`hostCode`)                             | 1-3, 2-1, 3-1, 3-4, 4-1, 5-1, 5-2, 6-1, 7-1 |
| `entities` | `response`         | 참석 응답 타입·API, 참석/불참 집계, 참석 상태 뱃지, 집계 카드                                                                                                                                                                               | 2-1, 4-2                                    |
| `entities` | `user`             | 로그인 상태 훅 `useAuth`(구현), 내 정보 조회(API-12, 현재 목업), 권한별 홈 경로 `getHomePath`(구현)                                                                                                                                         | 1-1, 3-3, 4-1, 5-x                          |
| `features` | `auth`             | 카카오 로그인(버튼 `KakaoLoginButton` 구현), 회원 전용 가드 `MemberGuard`(구현), 로그아웃, 로그인 결과 처리                                                                                                                                 | 1-5, 3-3, 5-3                               |
| `features` | `create-event`     | 생성 플로우 임시 데이터 (유형 → 기본 정보 → 체크리스트 → 미리보기 → 리마인드)                                                                                                                                                               | 3-1 ~ 3-4, 7-1, 2-3                         |
| `features` | `set-reminder`     | 리마인드 폼과 검증 (저장 방식은 상위 `views`에서 `onSubmit`으로 연결)                                                                                                                                                                       | 2-3 (3-4, 4-2에서 진입)                     |
| `features` | `share-invitation` | 공유 URL 복사, 카카오톡 공유                                                                                                                                                                                                                | 4-1, 6-1                                    |
| 레이어     | 슬라이스(예정)     | 담당                                                                                                                                                                                                                                        | 사용 화면                                   |
| ---------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `views`    | `create-event`     | 생성 화면 전용 유형 카드(`CategoryCard`)와 준비 옵션 카드(`FeatureCard`)                                                                                                                                                                    | 3-1, 3-3                                    |
| `views`    | `landing`          | 1-1 메인 랜딩 화면과 비회원 관리 코드 입력 폼(`HostCodeForm`)                                                                                                                                                                               | 1-1                                         |
| `views`    | `rsvp-dashboard`   | 4-2 참석자 대시보드. 회원(`EventRsvpsView`, API-08)·라이트 호스트(`HostRsvpsView`, API-10) 두 route가 같은 화면 UI(`RsvpDashboard`)를 씁니다. 연동 시 각 view에 데이터 훅을 연결합니다.                                                     | 4-2                                         |
| `entities` | `event`            | 이벤트 타입·API, 진행/완료·호스트 여부·응답 마감 판단, 모임 유형별 이름·아이콘 매핑, 초대장 카드(`InvitationCard`), 목록 아이템(`EventCard`), 라이트 호스트 관리 코드 형식 검사·sessionStorage 저장(`hostCode`)                             | 1-3, 2-1, 3-1, 3-4, 4-1, 5-1, 5-2, 6-1, 7-1 |
| `entities` | `response`         | 참석 응답 타입(API-08·10 응답 기준, 현재 목데이터 `MOCK_EVENT_RSVPS`), 참석 상태 표시값(`ATTENDANCE_META`), 리마인드 버튼 분기(`getReminderAction`), 참석 상태 뱃지(`AttendanceBadge`), 응답자 카드(`RsvpCard`), 집계 카드(`RsvpCountCard`) | 2-1, 4-2                                    |
| `entities` | `user`             | 로그인 상태 훅 `useAuth`(구현), 내 정보 조회(API-12, 현재 목업), 권한별 홈 경로 `getHomePath`(구현)                                                                                                                                         | 1-1, 3-3, 4-1, 5-x                          |
| `features` | `auth`             | 카카오 로그인(버튼 `KakaoLoginButton` 구현), 회원 전용 가드 `MemberGuard`(구현), 로그아웃, 로그인 결과 처리                                                                                                                                 | 1-5, 3-3, 5-3                               |
| `features` | `create-event`     | 생성 플로우 임시 데이터 (유형 → 기본 정보 → 체크리스트 → 미리보기 → 리마인드)                                                                                                                                                               | 3-1 ~ 3-4, 7-1, 2-3                         |
| `features` | `set-reminder`     | 리마인드 폼과 검증 (저장 방식은 상위 `views`에서 `onSubmit`으로 연결)                                                                                                                                                                       | 2-3 (3-4, 4-2에서 진입)                     |
| `features` | `share-invitation` | 공유 URL 복사, 카카오톡 공유                                                                                                                                                                                                                | 4-1, 6-1                                    |

- 진행 중인 이벤트 상세(1-4)와 초대장 수정(6-1)은 디자인 시안에서 하나의 화면으로 통합되었습니다. 접속자 권한(주최자/참여자)에 따라 하단 버튼을 분기하는 `views` 슬라이스 하나로 구현합니다. 완료된 이벤트(1-3)는 별도 슬라이스로 둡니다.
- 기본 정보 폼(3-2)은 생성·수정 경로가 같은 `views` 슬라이스에 `mode`를 다르게 넘겨 재사용합니다.
- 한 화면에서만 쓰이는 UI는 `views` 슬라이스 내부에 둡니다. (`views/create-event/ui`의 `CategoryCard`(3-1)·`FeatureCard`(3-3), 체크리스트 항목·항목 바텀시트(7-1 ~ 7-3))
- 참석/불참 응답 제출(기기별 응답 기록, 중복 제출 방지 포함)은 2-1에서만 쓰이므로 `views` 슬라이스 내부에 둡니다. 다른 화면에서 응답 기능이 필요해지면 `features`로 옮깁니다.
- 헤더와 하단 영역(버튼·탭바)은 layout이 아니라 각 화면(`views`)에서 `Header`·`Footer`로 붙입니다. 회원 화면(5-1, 5-2)의 하단 탭바도 화면에서 `<Footer><FooterNav items={…} /></Footer>`로 둡니다.

- 모임 유형 메타는 `entities/event/model`에 둡니다. `@/entities/event`의 `EVENT_TYPES`·`EventType`·`EVENT_TYPE_META`로 12종의 코드·라벨·PNG 이미지(`image`)를 공유합니다. 3D 이미지는 `next/image`로 표시하며, `EVENT_TYPES`는 3-1 화면의 표시 순서를 따릅니다. `CUSTOM`의 라벨은 선택 화면용이며, 직접 입력 유형의 이름은 3-2에서 입력한 제목을 사용하며, 생성 draft의 `customEventType`에 동일한 값으로 저장합니다.

### 7-1 체크리스트 화면

- `CreateChecklistView`는 생성 draft를 복원한 뒤 API-02 모양의 추천 목업을 읽고 임시 항목 `id`를 부여합니다. 체크 상태는 `features/create-event`의 `updateDraft`로 저장합니다.
- `EventChecklistView`는 API-03 → 빈 목록일 때만 API-22 흐름을 사용합니다. API-22가 돌려준 빈 배열은 그대로 표시하고 자동 재생성하지 않습니다. 완료 상태 변경은 API-04의 `itemId`·`isDone`을 씁니다.
- 7-1 전용 `ChecklistSurface`는 피그마의 단색 배경을 사용합니다. 다른 화면의 공통 그라디언트 배경은 바꾸지 않습니다.
- `ChecklistScreen`·`ChecklistList`·`ChecklistStatus`가 화면을 구성합니다. 생성 경로는 모임 유형을 draft에서 읽고, 기존 이벤트는 API-09 연결 전 생일 이미지 목업을 사용합니다.
- `checklistController`는 이벤트 목록 캐시에 연결된 항목별 저장 큐·종료 상태·재조회 버전만 담당합니다. `useChecklistToggle`은 해당 컨트롤러의 구독과 토스트를 React에 연결합니다. 화면 이탈 뒤에도 저장은 끝내고 안내 구독만 해제합니다.
- 생성 추천 결과는 요청 당시 모임 정보가 여전히 같고 현재 목록이 비어 있을 때만 draft에 병합합니다. 복원된 항목·새 체크·변경한 모임 정보를 덮어쓰지 않습니다. 생성 문맥이 바뀌면 해당 훅 인스턴스를 다시 시작합니다.
- 로딩·오류·재시도는 `useChecklistLoad`가 제공하고 AI 실패의 연속 횟수만 계산합니다. 요청 제한과 조회 실패를 AI 실패 횟수에 포함하지 않습니다. 저장소 복원 오류에서는 draft 소유 훅의 `restoreDraft`로 다시 불러올 수 있습니다.
- API-02·03·04·22의 타입과 목업 함수는 `entities/event`에 둡니다. 실제 HTTP·CSRF·캐시 무효화 정책은 후속 API 연동 범위입니다. 현재 체크 즉시 목록 캐시와 진행률을 갱신하고, 실패하면 마지막으로 확인한 값으로 복구합니다. 같은 항목의 요청은 순서대로 저장하며 대기 중 반복 클릭은 마지막 값으로 합칩니다.
- 생성 실패 후 한 번 재시도할 수 있고 두 번 실패하면 직접 추가·계속 진행 안내를 표시합니다. 실패·빈 목록에서도 완료 이동을 허용합니다. 전체 완료하기는 항목을 일괄 체크하는 기능이 아니라 작성 단계 완료입니다.
- 7-2·7-3 시트는 포함하지 않습니다. 항목 텍스트와 추가 버튼은 편집 동작 연결만 남겨 두고 임시 토스트는 표시하지 않습니다. 추가·수정·삭제는 후속 작업입니다.

### 리마인드 저장 방식 연결 (feature 간 의존 방지)

리마인드 폼(`features/set-reminder`)은 진입 경로에 따라 저장 방식이 다릅니다. 생성 중(3-4에서 진입)에는 이벤트가 아직 DB에 없어 `features/create-event`의 임시 데이터를 갱신하고, 생성 후(4-2에서 진입)에는 API로 바로 저장합니다.

이때 `set-reminder`가 `create-event`를 직접 import하면 같은 레이어의 슬라이스 간 참조가 되어 의존성 규칙을 위반합니다. 그래서 `set-reminder`는 폼 UI·검증만 담당하고 저장 동작은 `onSubmit`으로 받으며, 두 feature를 함께 import할 수 있는 상위 `views`에서 `onSubmit`을 연결합니다.

| 진입 경로     | `onSubmit`에 연결하는 동작                      | 연결 위치 |
| ------------- | ----------------------------------------------- | --------- |
| 생성 중 (3-4) | `features/create-event`의 임시 데이터 갱신      | `views`   |
| 생성 후 (4-2) | `entities/event`(또는 리마인드 API)의 저장 요청 | `views`   |

```tsx
// views 슬라이스에서 두 feature를 조합 (예시, 실제 이름은 구현 시 확정)
import { useCreateEventDraft } from '@/features/create-event';
import { ReminderForm } from '@/features/set-reminder';

const { setReminder } = useCreateEventDraft();

<ReminderForm onSubmit={setReminder} />;
```

- `features/set-reminder` 내부에서 `@/features/create-event`를 import하지 않습니다.
- 같은 방식으로, 여러 feature를 함께 써야 하는 동작은 feature끼리 참조하지 않고 상위 `views`에서 조합합니다.

### `shared/ui` 후보

디자인 시안에서 여러 화면에 반복되고 도메인 용어가 없는 UI입니다. 실제로 사용하는 화면을 구현할 때 함께 추가합니다.

| 분류     | 컴포넌트                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 버튼     | `ButtonBase` 기반 `Button`(Large·Small), `TextButton`(Secondary·Lime), `LinkButton`, `IconButton`, `SelectionIndicator` (구현 완료)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 입력     | `InputBase` 기반 `FilledInput`·`InfoField`·`InfoFieldInput`·`LineInput`, `textarea` 기반 `TextFieldInput` (구현 완료), 라벨·필수 표시·에러 문구·글자 수 카운터를 묶은 입력 필드                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 목록     | 이미지·제목·설명·상태 뱃지를 보여주는 목록 카드(`ListCard`, 구현 완료)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 선택     | 체크박스(`Checkbox`, 구현됨), 날짜 선택(`DatePicker`, 구현됨), 시간·분 선택(`Dropdown`, 구현 완료: 선택지는 props로 전달), 세그먼트 컨트롤(필터 칩), 이미지 업로드, 이미지 박스(`ImageBox`, 구현됨: 프로필·대표 사진 등 모서리가 둥근 이미지, 기본 이미지 지정 가능)                                                                                                                                                                                                                                                                                                                                                  |
| 오버레이 | 바텀시트, 토스트(구현 완료)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 레이아웃 | 헤더(`Header`, 구현 완료: `left`·`center`·`right` 3등분 slot, 부품 `HeaderBackButton`·`HeaderLogo`·`HeaderMyPageButton`), 화면 제목(`PageTitle`, 구현 완료: 작업 화면의 가운데 28px 제목), 화면 소개(`PageIntro`, 구현 완료: 홈·목록 화면의 왼쪽 24px 제목+설명), 하단 영역(`Footer`, 구현 완료: 버튼 1개 `FooterButton`·버튼 2개 `FooterButtonGroup`+`FooterGroupButton`·탭 내비게이션 `FooterNav`), 봉투 틀(`Envelope`, 구현 완료: `size` large·small), 안내 화면 가운데 묶음(`ResultMessage`, 구현 완료: 아이콘·제목·설명, 2-1 오류·만료, 2-2 응답 완료, 404)                                                      |
| 분류     | 컴포넌트                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 버튼     | `ButtonBase` 기반 `Button`(Large·Small), `TextButton`(Secondary·Lime), `LinkButton`, `IconButton`, `SelectionIndicator` (구현 완료)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 입력     | `InputBase` 기반 `FilledInput`·`InfoField`·`InfoFieldInput`·`LineInput`, `textarea` 기반 `TextFieldInput` (구현 완료), 라벨·필수 표시·에러 문구·글자 수 카운터를 묶은 입력 필드                                                                                                                                                                                                                                                                                                                                                                                                                                       |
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
- **위치는 부품이 스스로 잡습니다**: `Header`는 화면 맨 위에 붙고(`sticky top-0`), `Footer`는 세로 flex 부모의 맨 아래로 내려가며(`mt-auto`) 아래 여백 3.5rem을 둡니다. 그래서 화면은 순서대로 놓기만 하면 됩니다.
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

큰 봉투 화면도 같은 뼈대에 `Envelope`를 놓아 만듭니다. Figma 기준 봉투는 **화면 바닥에서 66.22px(6.622rem) 위에서 끝나고**, 하단 CTA 버튼은 봉투 앞면 위에 **겹치는 것이 정상**입니다.

```tsx
<>
  <Header left={<HeaderBackButton onClick={() => router.back()} />} />
  <main className='flex flex-1 flex-col'>
    <PageTitle>초대장을 작성해주세요</PageTitle>

    {/* 봉투는 화면 바닥에서 6.622rem 위에서 끝나고, 하단 영역(8.7rem)과 2.078rem 겹칩니다. */}
    <section aria-label='초대장 정보' className='mt-[1.3rem] -mb-[2.078rem] flex flex-1 flex-col'>
      <Envelope icon={…} scrollable className='flex-1 basis-0'>
        …
      </Envelope>
    </section>

    {/* 봉투 앞면 위에 버튼이 올라오도록 쌓임 순서를 올립니다. */}
    <Footer className='relative z-40'>
      <FooterButton>다음</FooterButton>
    </Footer>
  </main>
</>
```

| 값                       | 의미                                                                                                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `mt-[1.3rem]`            | 봉투 아이콘이 제목 아래 1.3rem에서 시작 (Figma)                                                                                                                                |
| `-mb-[2.078rem]`         | `Footer` 높이 8.7rem(버튼 5.2rem + 아래 여백 3.5rem, Figma 하단 87px 영역) − 봉투 하단 여백 6.622rem = 2.078rem 만큼 봉투를 하단 영역 쪽으로 내려 겹칩니다.                    |
| `flex-1 basis-0`         | `scrollable` 봉투가 남는 높이를 채웁니다. 화면이 길면 내지가 위로 늘어나고, 짧으면 내지가 줄어 내지 안에서 스크롤하며, 최소 높이까지 줄어도 부족하면 화면 전체가 스크롤됩니다. |
| `Footer` `relative z-40` | 봉투 앞면(`z-20`)·아이콘(`z-30`)보다 위에 버튼을 그립니다. (`Header`와 같은 단계)                                                                                              |

- `Footer`는 다른 화면과 똑같이 `<main>` 안 맨 아래에 그대로 둡니다. 절대 위치로 띄우지 않으므로 화면 전체가 스크롤될 때도 하단 영역 높이가 스크롤 높이에 포함됩니다.
- 겹침 값(2.078rem)은 하단 영역이 버튼 한 줄(`FooterButton` 또는 `FooterButtonGroup`, 둘 다 높이 5.2rem)일 때 기준입니다. 버튼 위에 안내 칩 등을 추가해 하단 영역이 높아지면 겹침 값도 다시 계산합니다.
- 작은 봉투 화면(4-1·6-1)은 `Envelope size='small'`을 본문 안에 그대로 둡니다. (화면 높이를 채우거나 하단 영역과 겹치지 않음)

- 봉투 틀은 상단 아이콘(`icon`)과 내부 콘텐츠(`children`)를 slot으로 받는 장식 컴포넌트로 `shared/ui/envelope`에 두고, 그 안에 들어가는 초대장 내용은 `entities/event`의 `InvitationCard`가 담당합니다. 기본 정보 폼(3-2)처럼 초대장 대신 폼이 들어가는 화면도 같은 틀을 사용합니다.
  - `Envelope`는 봉투 뒷면·내지(배경·크기·둥글기·그림자)·앞면과 상단 아이콘 배치만 담당합니다. `large`(1-3·3-2, 시안 기준 내지 304×440)는 편지지가 봉투에 깊이 들어간 1-3 시안 위치를 따르고, `small`(4-1·6-1, 시안 기준 내지 204×244)은 봉투가 -7.21° 기울어집니다.
  - 큰 봉투가 화면을 차지하는 화면(3-2·3-4·1-3)은 레이아웃 컴포넌트 없이 화면이 `Envelope`(`scrollable`)와 `Footer`를 직접 배치합니다. 배치 값은 [큰 봉투 화면](#큰-봉투-화면-3-23-41-3)을 따릅니다. 작은 봉투 화면(4-1·6-1)은 `Envelope`를 그대로 사용합니다.
  - 크기·위치는 시안 폭(390px) 대비 비율(`cqw`)로 계산해 모든 폰에서 같은 비율로 보이며, 봉투는 공통 레이아웃의 좌우 여백을 넘어 화면 양끝까지 채웁니다.
  - 초대장 내용은 `entities/event`의 `InvitationCard`(구현 완료)를 `Envelope` 안에 넣어 씁니다. 데이터는 `Invitation` 타입(API-06·09 응답 기준)으로 받고, `size`(large·small)와 `variant='past'`(1-3 과거형, `attendeeCount`로 참석 인원)를 지정합니다. 일시·참가비·조사(으로/로) 문구는 `model/formatInvitation.ts`에서 만듭니다.
  - 내지 안쪽 여백은 내용(대표 사진·참가비 유무)에 따라 달라지므로 `InvitationCard`에서 정합니다. Figma '초대장 패딩값' 기준 값(시안 폭 390px 기준 px)은 아래와 같으며, `Envelope`와 같은 비율로 줄어들도록 `cqw`로 옮깁니다.

    | 크기  | 대표 사진 있음                  | 대표 사진 없음                                 |
    | ----- | ------------------------------- | ---------------------------------------------- |
    | large | 상단 45, 좌우 35 (사진 234×138) | 상단 90(참가비 있음)·120(참가비 없음), 좌우 30 |
    | small | 상단 20, 좌우 30 (사진 144×88)  | 상단 55(참가비 있음)·65(참가비 없음), 좌우 20  |

- `ListCard`는 표시 틀만 담당합니다. 모임 유형 아이콘·진행/완료 판단(`entities/event`의 `EventCard`)과 참석 상태 문구(`entities/response`의 `RsvpCard`)는 각 도메인에서 `ListCard`에 값을 넘겨 만듭니다. 오른쪽 위 뱃지는 `ListCardBadge`로 따로 내보내, 4-2의 [참석]/[불참석] 색상 안내 칩처럼 카드 밖에서도 같은 모양(`tone`: `lime`·`secondary`)으로 씁니다.
- 카카오 로그인 버튼은 인증 기능의 진입점으로 `features/auth`에 배치하며, 실제 로그인 연동은 API 연동 단계에서 구현합니다.
- 버튼 컴포넌트는 `shared/ui/button`에 구현되어 있으며 `@/shared/ui`에서 가져옵니다. 생성 화면 전용 카드는 `views/create-event/ui`에 두고, 이미지와 문구·선택 상태를 props로 전달합니다. 사용 방법은 [버튼 컴포넌트 문서](../design/buttons.md)를 참고합니다.
- 입력 컴포넌트는 `shared/ui/input`에 구현되어 있으며 `@/shared/ui`에서 가져옵니다. 공통 기반인 `InputBase`는 폴더 내부에서만 사용합니다. 사용 방법은 [입력 컴포넌트 문서](../design/inputs.md)를 참고합니다.

- `DatePicker`는 도메인과 무관한 날짜 선택 UI로 `shared/ui/date-picker`에 둡니다. 선택값과 저장 처리는 상위 화면에서 관리합니다.

- `Toast`는 `shared/ui/toast`에 두며 문구는 호출부에서 전달합니다. Jotai 상태와 자동 닫힘은 공용 UI에서 관리하고, `app/layout.tsx`에서 `JotaiProvider` 안에 전역 표시 영역을 연결합니다. 표시·닫힘에 0.3초 페이드를 적용하며, 표시 시점의 포커스가 있는 모달에 연결하고, 닫힘·제거 시 남은 모달이나 본문으로 옮깁니다. 접근성 안내는 시각 표시와 분리해 빈 영역을 먼저 렌더링합니다.

- `BottomSheet`는 `shared/ui/bottom-sheet`의 공용 모달입니다. `open`·`onClose`로 제어하고 본문(`children`)·하단 버튼(`footer`)을 조합하며, 상태와 API 요청은 상위 화면에서 관리합니다. 높이는 기본적으로 내용에 맞추고 `size='large'`로 기존 높이를 선택합니다. `title`은 접근 가능한 이름이며, 초기 포커스는 `initialFocusRef`로 전달한 요소에 모달이 열린 뒤 적용합니다.

- `CircularProgress`는 `shared/ui/circular-progress`의 원형 진행률입니다. `value`(0 ~ 100)를 5% 단위로 반올림해 그리고(스크린리더에는 실제 값을 전달), ring 그림은 폴더 내부의 `CircularProgressRing`이 담당하며, 가운데 아이콘은 `children`으로 받습니다. 진행률 계산은 상위 화면에서 합니다. (7-1 체크리스트)

- `Header`는 `shared/ui/header`의 배치 전용 컴포넌트입니다. `left`·`center`·`right` 세 칸만 받고, 칸에는 같은 폴더의 부품(`HeaderBackButton`·`HeaderLogo`·`HeaderMyPageButton`)을 넣습니다. 부품의 모양·접근 가능한 이름은 고정하고 누를 때의 동작만 화면에서 넘깁니다(버튼은 `onClick`, 로고는 이동할 주소 `href`). 여러 화면이 같은 조합을 쓰면 그 조합을 `views`·`features`에 작은 헤더 컴포넌트로 만들어 씁니다. Header 아래 화면 제목은 `PageTitle`로 둡니다.

- `Footer`는 `shared/ui/footer`의 하단 영역 틀입니다. `fixed`를 지정하면 하단에 고정하고 실제 푸터 높이만큼 본문 공간을 확보합니다. 세로 flex 부모의 맨 아래로 내려가고(`mt-auto`) 아래 여백 3.5rem을 둡니다(Figma 하단 87px 영역). 안에는 부품을 넣습니다: 버튼 1개 `FooterButton`(전체 너비 큰 버튼), 버튼 2개 `FooterButtonGroup` 안에 `FooterGroupButton` 두 개(2등분·간격 1.6rem), 탭 내비게이션 `FooterNav`(가운데). 부품은 버튼 속성을 그대로 받아, 폼 밖에서 제출할 때는 `type='submit'`과 `form`을 넘깁니다. 화면은 `Footer`를 `<main>` 맨 아래에 직접 둡니다. 큰 봉투 화면처럼 하단 영역이 본문 위에 겹치면 `className='relative z-40'`을 넘깁니다. 서버 컴포넌트에서도 쓸 수 있도록 `Footer.Button` 같은 점 표기 대신 이름을 따로 내보냅니다. (`BottomSheet`의 `footer`는 시트 안 버튼 자리로 이 `Footer`와 별개입니다)

- `ResultMessage`는 `shared/ui/result-message`의 안내 화면 가운데 묶음(아이콘 + 제목 + 설명)입니다. 남는 높이를 채우고 그 가운데에 둡니다. Header·`<main>`·`Footer`는 화면이 직접 두며, 문구와 [완료] 이동(`getHomePath`)도 화면에서 정합니다. (2-1 오류·만료, 2-2 응답 완료, 404)

## 인증

백엔드는 서버 세션 + 세션 쿠키 방식을 사용합니다. 로그인 여부는 API-12(내 정보 조회) 응답으로만 판단하며, 프론트는 토큰을 저장하거나 인증 헤더를 붙이지 않습니다. 인증 흐름, 목업 사용법, 연동 체크리스트는 [서버 연동·인증 가이드](./server-integration.md)를 참고합니다.

| 위치                      | 책임                                                                                               |
| ------------------------- | -------------------------------------------------------------------------------------------------- |
| `entities/user`           | 로그인 상태 훅 `useAuth()`(`loading`·`member`·`guest`·`error`), API-12 요청 함수, 권한별 홈 경로   |
| `features/auth`           | 카카오 로그인 버튼, 회원 전용 가드 `MemberGuard`, 로그인 결과 처리·로그아웃(연동 시)               |
| `app/(member)/layout.tsx` | 회원 전용 route group. 이 안의 화면은 `MemberGuard`를 거칩니다.                                    |
| `shared/config/routes.ts` | 여러 레이어에서 이동 목적지로 쓰는 경로 상수 ([화면 맵과 라우트](./routes.md))                     |
| `shared/api`              | 공통 HTTP 클라이언트. 연동 시 `/api` + Vercel rewrites(확정), CSRF 헤더, 에러 정규화를 설정합니다. |

공용 `Header`·`HeaderLogo`는 인증 상태와 목적지를 직접 판단하지 않습니다. 로고를 누르면 **모든 화면에서** 권한별 홈(회원 5-1, 비회원 1-1)으로 이동하며(PM 확정), 이 동작은 `features/auth`의 `HomeLogo`가 `useAuth()`·`getHomePath()`로 처리합니다. 화면은 `<Header center={<HomeLogo />} />`처럼 넣고, 프로필 수정 모드에서는 `disabled`를 전달합니다. 로고는 `href`가 있는 링크라 새 탭 열기·주소 복사가 됩니다. 로그인 확인 전(loading)·확인 실패(error)에는 목적지를 몰라 누를 수 없는 로고 그림으로 그립니다.
서버 API 연동 전에는 `useAuth()`가 목업 값을 돌려줍니다. 개발 환경에서 주소에 `?auth=member` / `?auth=guest`를 붙이거나 `NEXT_PUBLIC_MOCK_AUTH`로 상태를 바꿔 회원·비회원 화면을 모두 확인합니다.

## 레이어 추가 기준

아래와 같은 필요가 생기면 **팀 논의 후** 해당 레이어를 추가하고, 이 문서의 구조와 의존성 규칙, ESLint 설정을 함께 갱신합니다.

| 레이어    | 추가 시점                                                                                          |
| --------- | -------------------------------------------------------------------------------------------------- |
| `widgets` | 여러 기능과 도메인을 조합한 큰 UI 블록(예: 초대장 카드 + 공유 버튼 묶음)이 여러 화면에서 반복될 때 |

레이어를 모두 추가하면 의존 방향은 `app → views → widgets → features → entities → shared`가 됩니다.

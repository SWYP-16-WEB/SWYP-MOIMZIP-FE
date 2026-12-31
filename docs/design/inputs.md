# 입력 컴포넌트

공용 입력 컴포넌트는 `@/shared/ui`에서 가져옵니다. 한 줄 입력칸은 같은 폴더의 `InputBase`를 기반으로 하며, 네이티브 `input` 속성·이벤트·`ref`를 그대로 전달할 수 있습니다. 여러 줄로 늘어나는 `TextFieldInput`은 `textarea`를 사용하며 네이티브 `textarea` 속성을 전달합니다. `InputBase`는 입력칸끼리 공유하는 내부 기반이라 외부에 공개하지 않습니다.

| 컴포넌트         | Figma              | 주요 props                         | 용도                                                            |
| ---------------- | ------------------ | ---------------------------------- | --------------------------------------------------------------- |
| `TextFieldInput` | `Input_Line_Black` | `value`, `maxLength`               | 글자 수 카운터가 있는 여러 줄 입력칸                            |
| `FilledInput`    | `Input_Color`      | `label`, `errorMessage`, `invalid` | 어두운 배경 위의 배경이 채워진 입력칸. 라벨·에러 문구 포함 가능 |
| `InfoField`      | `InfoField`        | `label`, `value`                   | 라벨과 값을 보여주는 읽기 전용 정보 칸                          |
| `InfoFieldInput` | `InfoField_Button` | `label`, `onClear`                 | 라벨이 붙은 수정용 정보 칸 (지우기 버튼)                        |
| `LineInput`      | `Input_Line`       | `action`                           | 흰 배경(초대장 카드) 위의 테두리 입력칸                         |
| `SearchInput`    | `Input_Search`     | `value`, `onClear`                 | 돋보기와 지우기 버튼이 붙은 검색 입력칸                         |

## 공통 규칙

- **접근 가능한 이름**: 화면에 라벨이 보이지 않는 입력칸(`FilledInput`, `LineInput`)은 `aria-label`을 전달하거나, 바깥 `label`과 `id`/`htmlFor`로 연결합니다. `InfoFieldInput`은 `label` 문구가 입력칸과 자동으로 연결됩니다.
- **에러 상태**: `invalid`를 전달하면 `aria-invalid`가 붙습니다. 현재 에러 모양은 `FilledInput`(빨간 테두리)에만 정의되어 있습니다. `FilledInput`은 `errorMessage`로 입력칸 아래 에러 문구까지 그리며, 문구와 입력칸의 `aria-describedby` 연결도 컴포넌트가 처리합니다. 다른 입력칸에 에러 문구를 직접 붙일 때는 문구 요소의 `id`를 `aria-describedby`로 연결합니다.
- **상태 관리**: 컴포넌트에는 상태가 없어 `use client`가 필요 없습니다. 서버 컴포넌트에서는 `defaultValue`로 쓰고, 값을 직접 관리할 때는 `'use client'` 컴포넌트에서 `value`와 `onChange`를 전달합니다.
- **크기**: 높이는 고정하지 않고 글자와 패딩으로 정합니다. 너비는 부모를 꽉 채우며, 필요하면 `className`으로 조정합니다.

## FilledInput

배경이 채워진 입력칸입니다. 에러 테두리가 생겨도 높이와 글자 위치가 바뀌지 않습니다. 글자는 `body-md-16`입니다.

- `label`을 전달하면 입력칸 위에 라벨(`body-md-14`, 입력칸과 0.3rem 간격)을 그리고 `htmlFor`로 연결합니다. `required`면 라벨 옆에 빨간 필수 표시가 붙습니다. (Figma 라벨 텍스트 + `Input_Color`)
- `errorMessage`를 전달하면 빨간 테두리와 함께 입력칸 아래 0.4rem에 에러 문구(`caption-rg-12`, `text-error`)를 그립니다. (Figma `Input_Color_Error`)
- 에러 문구는 **레이아웃을 밀지 않고** 입력칸 아래 빈 공간에 겹쳐 나옵니다(Figma 2-1-4: 에러가 나도 폼과 버튼 위치가 그대로). 그래서 입력칸 아래에는 문구 높이인 **2.2rem 이상**의 간격(다음 입력칸 라벨이나 하단 버튼까지)을 둡니다. 시안 기준 2-1은 2.2rem, 1-1은 3rem입니다.
- 라벨·에러 문구가 없어도 같은 구조(바깥 영역 안의 입력칸)로 그립니다. 에러 문구가 생기거나 사라져도 입력칸이 새로 만들어지지 않아 입력 중인 값과 포커스가 유지됩니다. 라벨이 없으면 `aria-label`로 이름을 붙입니다.
- `className`은 입력칸에, `fieldClassName`은 라벨·에러 문구까지 감싸는 영역에 적용됩니다.

```tsx
import { FilledInput } from '@/shared/ui';

// 입력칸만 (라벨이 화면에 없으면 aria-label)
<FilledInput aria-label='이름' placeholder='이름을 입력하세요.' />;

// 라벨 + 필수 표시
<FilledInput label='이름' required placeholder='이름을 입력해주세요.' />;

// 라벨만 (선택 입력)
<FilledInput label='이메일' type='email' placeholder='일정 안내를 받을 이메일을 입력해 주세요.' />;

// 에러: 빨간 테두리 + 아래 문구. 문구가 없을 때는 undefined를 넘깁니다.
<FilledInput
  label='이름'
  required
  value={name}
  onChange={handleNameChange}
  errorMessage={nameError ? '올바른 양식을 입력해 주세요.' : undefined}
/>;

// 문구 없이 테두리만 빨갛게
<FilledInput aria-label='이름' invalid />;
```

## InfoField / InfoFieldInput

마이페이지처럼 라벨과 값을 한 줄로 보여주는 칸입니다. 보기 모드는 `InfoField`, 수정 모드는 `InfoFieldInput`을 사용하며 두 컴포넌트는 같은 크기(4.7rem)와 배치를 가집니다.

```tsx
import { InfoField } from '@/shared/ui';

// 보기 모드 (dl/dt/dd로 렌더링)
<InfoField label='이름' value='스위프' />;
<InfoField label='정산정보' value='카카오뱅크 - 123456789123' />;
```

`onClear`를 전달하면 오른쪽에 지우기 버튼이 생깁니다. 버튼의 접근 가능한 이름은 `"{label} 지우기"`입니다. 지우기 동작은 사용하는 쪽에서 값을 비우도록 연결합니다.

```tsx
'use client';

import { useState } from 'react';

import { InfoFieldInput } from '@/shared/ui';

export const ProfileNameField = () => {
  const [name, setName] = useState('스위프');

  return (
    <InfoFieldInput
      label='이름'
      value={name}
      onChange={(event) => setName(event.target.value)}
      onClear={() => setName('')}
    />
  );
};
```

```tsx
// 지우기 버튼이 필요 없으면 onClear를 생략합니다. 높이는 같습니다.
<InfoFieldInput label='이메일' type='email' defaultValue='000000@naver.com' />
```

## LineInput

초대장 카드처럼 밝은 배경 위에서 쓰는 테두리 입력칸입니다. 오른쪽 버튼은 `action`으로 받으며, 캘린더·카메라처럼 시안의 파란 원형 버튼은 `IconButton`의 선택 상태로 표현합니다. 3-2의 카메라·캘린더·돋보기는 값이 없으면 파란색(`bg-brand-secondary`), 있으면 회색(`bg-bg-primary/60`)입니다.

```tsx
import { CalendarIcon, CameraIcon } from '@/shared/assets';
import { IconButton, LineInput } from '@/shared/ui';

// 기본 / 입력됨
<LineInput aria-label='제목' placeholder='제목을 입력해주세요.' />;
<LineInput aria-label='장소' value={place} onChange={handlePlaceChange} />;

// 오른쪽 버튼 포함
<LineInput
  aria-label='일시'
  placeholder='날짜를 선택해주세요.'
  value={dateText}
  readOnly
  action={
    <IconButton
      aria-label='날짜 선택'
      icon={<CalendarIcon width={20} height={20} />}
      selected
      onClick={handleOpenCalendar}
    />
  }
/>;

<LineInput
  aria-label='제목'
  value={title}
  onChange={handleTitleChange}
  action={
    <IconButton
      aria-label='대표 사진 선택'
      icon={<CameraIcon width={20} height={20} />}
      selected
      onClick={handleOpenPhotoFrame}
    />
  }
/>;
```

## TextFieldInput

어두운 배경 위에서 쓰는 테두리 입력칸으로, 오른쪽 아래에 `{현재 글자 수} / {maxLength}자` 카운터가 붙습니다. 카운터와 높이를 계산해야 하므로 `value`와 `maxLength`가 필수이며, 값을 관리하는 `'use client'` 컴포넌트에서 사용합니다.

- 처음에는 한 줄 높이(3.7rem)이고, 글이 길어져 줄이 넘어가거나 줄을 바꾸면 아래로 늘어납니다. 높이는 CSS로 계산하므로 별도 스크립트가 없습니다.
- `textarea`라 Enter로 줄을 바꿀 수 있습니다. 제목처럼 줄바꿈을 막아야 하면 사용하는 쪽에서 `onKeyDown`으로 Enter를 막습니다.
- `maxLength`는 `textarea`에도 그대로 전달되어 최대 글자 수를 넘겨 입력할 수 없습니다.
- 카운터는 화면 표시용이라 스크린리더에서 읽지 않습니다(`aria-hidden`). 글자 수 제한은 `maxLength`로 전달됩니다.

```tsx
'use client';

import { useState } from 'react';

import { TextFieldInput } from '@/shared/ui';

export const ReminderTitleField = () => {
  const [title, setTitle] = useState('');

  return (
    <TextFieldInput
      aria-label='리마인드 제목'
      placeholder='제목: 모임 일정 리마인드'
      maxLength={28}
      value={title}
      onChange={(event) => setTitle(event.target.value)}
    />
  );
};
```

```tsx
// 여러 줄 메시지: 줄바꿈 포함, 내용만큼 아래로 늘어납니다.
<TextFieldInput
  aria-label='리마인드 메시지'
  maxLength={81}
  value={message}
  onChange={(event) => setMessage(event.target.value)}
/>
```

## 미정 사항

- 포커스 상태: 시안에 없어 입력칸 모양은 바뀌지 않고 커서만 표시됩니다. 디자인이 정해지면 `focus-visible:` 스타일을 추가합니다.
- `LineInput`·`TextFieldInput`의 에러 모양: 시안에 없어 `invalid`를 전달해도 `aria-invalid`만 붙습니다.
- 라벨·필수 표시·에러 문구·글자 수 카운터를 묶은 입력 필드(`Input_Line/Header_1` 등)는 이 컴포넌트들을 조합해 별도로 구현합니다.

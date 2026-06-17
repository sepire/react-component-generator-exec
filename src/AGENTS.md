# AGENTS.md — Frontend (React/Vite)

## Module Context

프론트엔드는 React 19 + TypeScript + Vite로 구성된 싱글 페이지 애플리케이션입니다. 사용자 입력 프롬프트를 받아 백엔드 API로 전송하고, 생성된 컴포넌트를 react-live로 실시간 렌더링합니다.

## Tech Stack & Constraints

- React 19 (함수형 컴포넌트, Hooks)
- TypeScript 5.9.3 (strict 모드)
- Vite 8 (번들러/개발 서버)
- react-live 4.1.8 (런타임 JSX 렌더링)
- ESLint + TypeScript-ESLint + React Hooks 플러그인

**제약:**
- State 관리는 useState만 사용 (Redux/Zustand 등 외부 라이브러리 금지).
- 컴포넌트는 순수 함수여야 함 (useEffect 최소화, 외부 API 호출 금지).
- CSS는 CSS Modules 또는 인라인 스타일만 사용 (Tailwind 금지).

## Implementation Patterns

### 컴포넌트 구조
```typescript
// src/components/ComponentName.tsx
import React from 'react';
import styles from './ComponentName.module.css';

interface ComponentNameProps {
  // props 정의
}

export const ComponentName: React.FC<ComponentNameProps> = ({ /* props */ }) => {
  const [state, setState] = React.useState<Type>(initialValue);

  return (
    <div className={styles.container}>
      {/* JSX */}
    </div>
  );
};
```

### 훅 작성
```typescript
// src/hooks/useCustomHook.ts
import { useState, useCallback } from 'react';

export const useCustomHook = (initialValue: Type) => {
  const [value, setValue] = useState<Type>(initialValue);
  
  const handler = useCallback(() => {
    // 로직
  }, [value]);

  return { value, handler };
};
```

### 타입 정의
모든 타입은 `src/types/index.ts`에 중앙 집중식으로 정의합니다.

```typescript
// src/types/index.ts
export interface ComponentGeneratorRequest {
  prompt: string;
  provider: 'anthropic' | 'gemini';
  apiKey: string;
}

export interface ComponentGeneratorResponse {
  code: string;
  error?: string;
}
```

## Testing Strategy

단위 테스트는 현재 미포함. 개발 중 수동 테스트 후 `bun run lint`로 타입 검사.

## Local Golden Rules

### React 컴포넌트
- **Do:** 함수형 컴포넌트 + Hooks (useState, useCallback)
- **Don't:** class 컴포넌트, 비순수 함수, 조건부 렌더링에서 Hook 사용

### react-live 통합
- 생성된 컴포넌트 코드는 `<LivePreview>` 컴포넌트에서 `<LiveProvider>`로 감싸져 런타임 렌더링된다.
- 컴포넌트는 import 문 없이 JSX만 포함해야 한다 (react-live가 JSX 변환).

### 스타일링
- Tailwind는 사용하지 않는다. CSS 모듈 또는 인라인 스타일만 사용.
- `src/index.css`, `src/App.css`에만 글로벌 스타일 정의.

### 에러 처리
- API 호출 오류는 `useComponentGenerator` 훅에서 처리.
- UI에는 오류 상태를 명확히 표시 (alert 또는 에러 메시지 영역).

### 파일 네이밍
- 컴포넌트: `PascalCase.tsx` (예: `PromptInput.tsx`, `LivePreview.tsx`)
- 훅: `camelCase.ts` (예: `useComponentGenerator.ts`)
- CSS 모듈: `ComponentName.module.css`
- 타입: `index.ts` (중앙 정의)

# AGENTS.md — React 컴포넌트 생성기

## Operational Commands

```bash
# 개발 환경 (API 서버 + 프론트엔드 동시 실행)
bun run dev

# 백엔드만 실행
bun run server

# 프로덕션 빌드
bun run build

# ESLint 검사
bun run lint

# 의존성 설치
bun install
```

## Golden Rules

### 빌드 및 실행
- **Bun 필수:** npm/yarn/pnpm은 사용하지 않는다. 항상 `bun` 명령을 사용한다.
- **동시 실행:** `bun run dev`는 `concurrently`로 API 서버와 Vite를 동시에 실행한다. 각각 별도 포트를 사용한다.

### 환경 설정
- `.env.example`을 기반으로 `.env` 생성 (API 키 관리).
- 개발 중에는 `.env`로 API 키를 자동 로드할 수 있으나, 필요시 UI에서 직접 입력 가능.

### 타입스크립트
- `typescript ~5.9.3` 사용. 모든 `.ts`, `.tsx` 파일은 타입 정의를 완전히 포함한다.
- `tsconfig.json`의 설정을 따른다.

### ESLint 및 코드 품질
- ESLint + TypeScript-ESLint + React Hooks 플러그인 사용.
- `eslint .` 실행 후 모든 오류를 수정한 상태로 커밋한다.

### React 컴포넌트
- React 19 사용. Hooks를 기본으로 함수형 컴포넌트 작성.
- `react-live`로 런타임 렌더링되므로, 생성된 컴포넌트는 순수 함수여야 한다 (부수 효과 최소화).

### Vite 빌드
- Vite 설정 변경 시 `vite.config.ts` 수정.
- 프로덕션 빌드 후 `dist/` 폴더 생성 확인.

## Project Context

AI 프롬프트를 입력하면 Claude/Gemini가 React 컴포넌트를 생성하고, react-live로 실시간 미리보기와 코드를 제공하는 도구입니다.

**Tech Stack:** React 19, TypeScript, Vite, Bun, react-live, ESLint, Concurrently.

## Standards & References

### 파일 네이밍 컨벤션
- 컴포넌트: `PascalCase` (예: `ComponentCard.tsx`)
- 유틸/훅: `camelCase` (예: `useComponentGenerator.ts`)
- 타입 정의: `index.ts` (예: `src/types/index.ts`)

### 커밋 메시지 포맷
Conventional Commits 형식:
```
<type>(<scope>): <subject> (한국어)
<body>
```
- `type`: feat, fix, refactor, style, chore 등
- `scope`: frontend, backend, infra, docs 등
- `subject`: 과거형 동사 (예: "컴포넌트 추가", "API 연결 수정")

### Maintenance Policy
코드와 AGENTS.md가 괴리되면 AGENTS.md를 우선 업데이트하여 실제 상태를 반영한다. 발견된 규칙 위반은 수정 제안 후 반영한다.

## Context Map

- **[프론트엔드 (React/Vite)](./src/AGENTS.md)** — UI 컴포넌트, 훅, 스타일링 작업
- **[백엔드 (Bun/API)](./server/AGENTS.md)** — API 라우트, AI 프로바이더 통합, 서버 로직

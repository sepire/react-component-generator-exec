---
name: pr-create
description: 현재 브랜치의 변경사항을 분석하여 PR을 생성합니다. "PR 만들어줘", "PR 올려줘", "pull request 생성", "/pr-create" 호출 시 반드시 실행하라. fork 저장소에서 upstream base 브랜치를 지정하여 gh pr create를 실행합니다.
---

# PR 생성 스킬

현재 브랜치를 분석하여 프로젝트 컨벤션에 맞는 PR을 생성합니다.

## 동작 원리

이 스킬은 다음 단계로 작동합니다:

1. **브랜치 검증** — 현재 브랜치 확인, main 브랜치에서 실행 시 경고
2. **Diff 분석** — main과의 커밋 목록 및 변경 파일 수집
3. **PR 템플릿 로드** — `references/pr-template.md`를 읽어 본문 구성
4. **사용자 확인** — PR 미리보기 출력 후 승인 대기
5. **PR 생성** — `gh pr create` 실행, fork 감지 시 `--repo` 플래그 자동 추가

## Step 1: 사전 검증

```bash
gh auth status
git branch --show-current
```

- `gh auth status` 실패 시: "gh auth login을 먼저 실행하세요." 출력 후 종료
- 현재 브랜치가 `main` 또는 `master`이면: "⚠️ main 브랜치에서 PR을 생성하려고 합니다. 먼저 feature 브랜치를 생성하시는 것이 좋습니다." 경고 출력 후 진행 여부 확인

## Step 2: Diff 분석

```bash
git log main..HEAD --oneline
git diff main..HEAD --name-status
```

- 커밋이 0개면 "변경사항이 없습니다. 먼저 커밋하세요." 출력 후 종료
- 커밋과 변경 파일 목록을 수집

## Step 3: 템플릿 로드 및 PR 본문 생성

**반드시** `references/pr-template.md`를 Read 도구로 읽은 뒤 본문을 채웁니다.

### PR 제목 규칙
- 형식: `type: 요약` (70자 이내)
- 커밋이 단일이면 해당 메시지 그대로 사용
- 여러 커밋이면 주요 변경사항을 요약

### 본문 채우기 순서

1. **## Summary**
   - 변경의 목적과 배경을 2-3문장으로 작성
   - "왜"에 집중 (무엇을 했는지가 아닌 이유)

2. **## Changes**
   - 커밋을 타입별로 그룹핑 (feat, fix, chore, docs, style, refactor)
   - 각 타입 내에서 bullet 목록으로 작성

3. **## Test Plan**
   - 변경 기능에 맞는 체크리스트 작성
   - 기본 항목: `bun run dev` 정상 실행, `bun run build` 성공, `bun run lint` 통과

4. **## Notes**
   - Breaking change, 환경변수, 의존성 변경이 있으면 명시
   - 없으면 "없음" 작성

## Step 4: 사용자 확인

PR 미리보기(제목 + 본문 전체)를 출력하고 승인 대기합니다.

```
===== PR 미리보기 =====
제목: feat: 새로운 기능 추가

본문:
## Summary
...

## Changes
...

## Test Plan
...

## Notes
...

이 PR을 생성하시겠습니까? (yes/no)
```

- `yes` 입력 시: Step 5 진행
- `no` 입력 시: 수정하려는 섹션 확인 후 재작성
- `no` 후 섹션명 입력 시: 해당 섹션 재작성 후 다시 확인

## Step 5: gh pr create 실행

Upstream remote 여부 확인:

```bash
git remote get-url upstream 2>/dev/null || echo "not-found"
```

### Upstream이 있는 경우 (fork)

```bash
UPSTREAM_REPO=$(git remote get-url upstream | sed 's|.*github.com[:/]\([^/]*\)/\([^/]*\)\.git$|\1/\2|')
CURRENT_USER=$(gh auth status | grep "Logged in" | awk '{print $NF}')
BRANCH=$(git branch --show-current)

gh pr create \
  --title "<제목>" \
  --body "..." \
  --base main \
  --head ${CURRENT_USER}:${BRANCH} \
  --repo ${UPSTREAM_REPO}
```

### Upstream이 없는 경우

```bash
gh pr create \
  --title "<제목>" \
  --body "..." \
  --base main
```

PR 생성 성공 시 URL 출력. 실패 시 에러 원인 분석 후 해결 방법 제안.

## 주의사항

- **사용자 승인 없이 PR을 생성하지 마라** — 반드시 Step 4에서 미리보기 출력 후 명시적 승인 필요
- **references/pr-template.md를 읽지 않고 본문을 임의 작성하지 마라** — Read 도구 필수
- **타입별 그룹핑을 정확히 하라** — 여러 타입의 커밋이 섞여 있으면 이를 명확히 구분
- **Breaking change가 있으면 반드시 Notes에 명시하라** — 중대한 변경사항은 절대 놓치지 말 것

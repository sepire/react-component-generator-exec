# AGENTS.md — Backend (Bun/API Server)

## Module Context

백엔드는 Bun 런타임 기반의 API 서버로, 프론트엔드의 React 컴포넌트 생성 요청을 받아 Anthropic Claude 또는 Google Gemini API로 프록시합니다. SYSTEM_PROMPT를 통해 AI가 순수 JavaScript JSX 코드를 생성하도록 지시합니다.

## Tech Stack & Constraints

- Bun 1.x (JavaScript 런타임 + 내장 HTTP 서버)
- Node.js 타입 (`@types/bun`, `@types/node`)
- TypeScript (Optional, 권장)
- 외부 HTTP 클라이언트 라이브러리 금지 (Bun 내장 fetch 사용)

**제약:**
- Express/Fastify 등 프레임워크 금지. Bun의 네이티브 HTTP 서버만 사용.
- 데이터베이스 금지. 모든 요청은 상태 없음 (stateless).
- 환경 변수는 `.env`에서만 읽음. 하드코딩 금지.

## Implementation Patterns

### API 라우트 기본 구조
```typescript
// server/index.ts
import { serve } from 'bun';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default {
  port: 3000,
  fetch(req: Request) {
    // CORS preflight
    if (req.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    const url = new URL(req.url);

    // 라우팅
    if (url.pathname === '/api/generate' && req.method === 'POST') {
      return handleGenerate(req);
    }

    return new Response('Not Found', { status: 404 });
  },
};

async function handleGenerate(req: Request) {
  try {
    const body = await req.json();
    const { prompt, provider, apiKey } = body;

    // 입력 검증
    if (!prompt || !provider || !apiKey) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      });
    }

    // 프로바이더별 API 호출
    const code = await generateComponent(prompt, provider, apiKey);

    return new Response(JSON.stringify({ code }), {
      status: 200,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }
}

async function generateComponent(
  prompt: string,
  provider: 'anthropic' | 'gemini',
  apiKey: string
): Promise<string> {
  if (provider === 'anthropic') {
    return callAnthropicAPI(prompt, apiKey);
  } else if (provider === 'gemini') {
    return callGeminiAPI(prompt, apiKey);
  }
  throw new Error(`Unknown provider: ${provider}`);
}

async function callAnthropicAPI(prompt: string, apiKey: string): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || 'Anthropic API error');
  }

  return data.content[0].text;
}

async function callGeminiAPI(prompt: string, apiKey: string): Promise<string> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      }),
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || 'Gemini API error');
  }

  return data.candidates[0].content.parts[0].text;
}

const SYSTEM_PROMPT = `You are a React component generator...`;
```

### 환경 변수 처리
```typescript
const apiKey = process.env.ANTHROPIC_API_KEY || Bun.env.ANTHROPIC_API_KEY;
```

## Testing Strategy

`bun run lint`로 타입 검사 및 구문 검증.
수동 테스트:
```bash
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt":"...", "provider":"anthropic", "apiKey":"..."}'
```

## Local Golden Rules

### SYSTEM_PROMPT
- 반드시 React 컴포넌트가 순수 JavaScript JSX로 생성되도록 명시.
- 인라인 스타일만 사용 (CSS import 금지).
- import 문 금지 (React는 글로벌).
- 컴포넌트 함수 작성 후 `render(<Component />)` 호출.
- TypeScript 문법 금지 (타입 어노테이션, 인터페이스 금지).

### API 호출
- **Do:** Bun 내장 fetch 사용, async/await, 명확한 에러 메시지
- **Don't:** 외부 HTTP 라이브러리, 콜백 지옥, 프롬프트에서 API 키 노출

### CORS 처리
- 프론트엔드와 다른 포트에서 실행되므로 CORS 헤더 필수 (`Access-Control-Allow-Origin: *`).
- OPTIONS 요청에 대해 200 응답.

### 입력 검증
- `prompt`, `provider`, `apiKey` 필수 필드 확인.
- 빈 문자열 또는 null 값 거부.
- API 호출 전 입력 검증 완료.

### 에러 처리
- API 오류는 구체적인 메시지와 함께 500 상태 반환.
- 클라이언트 오류 (잘못된 입력)는 400 상태 반환.
- 모든 응답은 JSON 형식.

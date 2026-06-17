import { describe, it, expect, beforeEach } from 'bun:test';
import { loadFromStorage, loadHistory, addToHistory } from './useComponentGenerator';

// localStorage 브라우저 API 모킹
const mockStore: Record<string, string> = {};
const localStorageMock = {
  getItem: (key: string) => mockStore[key] ?? null,
  setItem: (key: string, value: string) => { mockStore[key] = value; },
  removeItem: (key: string) => { delete mockStore[key]; },
  clear: () => { Object.keys(mockStore).forEach((k) => delete mockStore[k]); },
};
Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

beforeEach(() => {
  localStorageMock.clear();
});

// ─── loadFromStorage ────────────────────────────────────────────────────────

describe('loadFromStorage', () => {
  it('localStorage가 비어있으면 빈 배열 반환', () => {
    expect(loadFromStorage()).toEqual([]);
  });

  it('저장된 컴포넌트를 파싱하여 반환', () => {
    const raw = JSON.stringify([
      { id: 'a1', prompt: '버튼 만들어줘', code: '<button />', createdAt: '2024-01-01T00:00:00.000Z' },
    ]);
    localStorageMock.setItem('rcg-components', raw);

    const result = loadFromStorage();
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('a1');
    expect(result[0].prompt).toBe('버튼 만들어줘');
  });

  it('createdAt 문자열을 Date 객체로 복원', () => {
    const isoString = '2024-06-17T12:00:00.000Z';
    const raw = JSON.stringify([
      { id: 'b1', prompt: '테스트', code: '<div />', createdAt: isoString },
    ]);
    localStorageMock.setItem('rcg-components', raw);

    const result = loadFromStorage();
    expect(result[0].createdAt).toBeInstanceOf(Date);
    expect(result[0].createdAt.toISOString()).toBe(isoString);
  });

  it('손상된 JSON이면 빈 배열 반환', () => {
    localStorageMock.setItem('rcg-components', 'invalid-json{{');
    expect(loadFromStorage()).toEqual([]);
  });
});

// ─── loadHistory ─────────────────────────────────────────────────────────────

describe('loadHistory', () => {
  it('localStorage가 비어있으면 빈 배열 반환', () => {
    expect(loadHistory()).toEqual([]);
  });

  it('저장된 히스토리 배열 반환', () => {
    localStorageMock.setItem('rcg-prompt-history', JSON.stringify(['프롬프트A', '프롬프트B']));
    expect(loadHistory()).toEqual(['프롬프트A', '프롬프트B']);
  });

  it('손상된 JSON이면 빈 배열 반환', () => {
    localStorageMock.setItem('rcg-prompt-history', 'not-json');
    expect(loadHistory()).toEqual([]);
  });
});

// ─── addToHistory ─────────────────────────────────────────────────────────────

describe('addToHistory', () => {
  it('새 프롬프트를 맨 앞에 추가', () => {
    const result = addToHistory(['기존 프롬프트'], '새 프롬프트', 20);
    expect(result[0]).toBe('새 프롬프트');
    expect(result[1]).toBe('기존 프롬프트');
  });

  it('이미 있는 프롬프트는 맨 앞으로 이동 (중복 제거)', () => {
    const prev = ['A', 'B', 'C'];
    const result = addToHistory(prev, 'B', 20);
    expect(result).toEqual(['B', 'A', 'C']);
  });

  it('max 초과 시 오래된 항목 잘라냄', () => {
    const prev = Array.from({ length: 20 }, (_, i) => `프롬프트${i}`);
    const result = addToHistory(prev, '새 프롬프트', 20);
    expect(result).toHaveLength(20);
    expect(result[0]).toBe('새 프롬프트');
    expect(result[19]).toBe('프롬프트18');
  });

  it('빈 배열에 첫 프롬프트 추가', () => {
    expect(addToHistory([], '첫 프롬프트', 20)).toEqual(['첫 프롬프트']);
  });
});

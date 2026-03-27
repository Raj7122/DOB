/**
 * Vitest global test setup
 * - Imports jest-dom matchers for DOM assertions
 * - Mocks localStorage for consistent test behavior
 * - Clears state between tests
 */

import '@testing-library/jest-dom/vitest';
import { beforeEach, vi } from 'vitest';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; }),
    get length() { return Object.keys(store).length; },
    key: vi.fn((i: number) => Object.keys(store)[i] ?? null),
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Clear localStorage and mocks before each test
beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

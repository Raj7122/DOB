import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { MockUserProvider, useUser } from '../MockUserContext';

describe('MockUserContext', () => {
  it('provides user with name "Madison"', () => {
    const { result } = renderHook(() => useUser(), {
      wrapper: MockUserProvider,
    });
    expect(result.current.name).toBe('Madison');
  });

  it('provides user with role "admin"', () => {
    const { result } = renderHook(() => useUser(), {
      wrapper: MockUserProvider,
    });
    expect(result.current.role).toBe('admin');
  });

  it('throws when used outside provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => {
      renderHook(() => useUser());
    }).toThrow('useUser must be used within a MockUserProvider');
    spy.mockRestore();
  });
});

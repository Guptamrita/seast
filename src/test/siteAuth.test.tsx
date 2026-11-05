import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import React from "react";
import { SiteAuthProvider, useSiteAuth } from "../hooks/useSiteAuth";

describe("Site Auth Gate", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <SiteAuthProvider>{children}</SiteAuthProvider>
  );

  it("defaults to locked state when no session exists", () => {
    const { result } = renderHook(() => useSiteAuth(), { wrapper });
    expect(result.current.isUnlocked).toBe(false);
    expect(result.current.user).toBeNull();
  });

  it("fails to unlock with incorrect credentials", () => {
    const { result } = renderHook(() => useSiteAuth(), { wrapper });
    let unlockResult;
    act(() => {
      unlockResult = result.current.unlock("wronguser", "wrongpass");
    });
    expect(unlockResult?.success).toBe(false);
    expect(result.current.isUnlocked).toBe(false);
  });

  it("fails with correct username but wrong password", () => {
    const { result } = renderHook(() => useSiteAuth(), { wrapper });
    let unlockResult;
    act(() => {
      unlockResult = result.current.unlock("sahil", "wrongpass");
    });
    expect(unlockResult?.success).toBe(false);
    expect(result.current.isUnlocked).toBe(false);
  });

  it("unlocks successfully with user 'sahil' and password 'amrita'", () => {
    const { result } = renderHook(() => useSiteAuth(), { wrapper });
    let unlockResult;
    act(() => {
      unlockResult = result.current.unlock("sahil", "amrita");
    });
    expect(unlockResult?.success).toBe(true);
    expect(result.current.isUnlocked).toBe(true);
    expect(result.current.user).toBe("sahil");
  });

  it("accepts case-insensitive username 'Sahil'", () => {
    const { result } = renderHook(() => useSiteAuth(), { wrapper });
    let unlockResult;
    act(() => {
      unlockResult = result.current.unlock("Sahil", "amrita");
    });
    expect(unlockResult?.success).toBe(true);
    expect(result.current.isUnlocked).toBe(true);
  });

  it("accepts combined auth key 'sahil:amrita'", () => {
    const { result } = renderHook(() => useSiteAuth(), { wrapper });
    let unlockResult;
    act(() => {
      unlockResult = result.current.unlock("sahil:amrita", "");
    });
    expect(unlockResult?.success).toBe(true);
    expect(result.current.isUnlocked).toBe(true);
  });

  it("can be locked again", () => {
    const { result } = renderHook(() => useSiteAuth(), { wrapper });
    act(() => {
      result.current.unlock("sahil", "amrita");
    });
    expect(result.current.isUnlocked).toBe(true);

    act(() => {
      result.current.lock();
    });
    expect(result.current.isUnlocked).toBe(false);
    expect(result.current.user).toBeNull();
  });
});

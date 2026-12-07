"use client";

import { type Profile, SESSION_COOKIE_NAMES } from "@app/backend";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { sendSignInCode, signOutEverywhere, verifySignInCode } from "@/lib/data/auth";
import { type DataError, deleteMyAccount, loadCurrentProfile } from "@/lib/data/users";

type SessionValue = {
  ready: boolean;
  signedIn: boolean;
  profile: Profile | null;
  error: DataError | null;
  retry: () => Promise<void>;
  sendCode: (email: string) => Promise<DataError | null>;
  verifyCode: (input: {
    email: string;
    code: string;
    fullName?: string;
  }) => Promise<DataError | null>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<
    { alreadyDeleted: boolean; message: string; signOutFailed: boolean } | DataError
  >;
};

const SessionContext = createContext<SessionValue | null>(null);

function clearBrowserSession(): void {
  for (const name of SESSION_COOKIE_NAMES) {
    // biome-ignore lint/suspicious/noDocumentCookie: the access token is not httpOnly, so sign-out expires it here
    document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
  }
}

export function InsforgeSessionProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<DataError | null>(null);
  const transitionVersion = useRef(0);
  const profileRequest = useRef(0);

  const refresh = useCallback(async (expectedVersion = transitionVersion.current) => {
    const request = ++profileRequest.current;
    let result: Awaited<ReturnType<typeof loadCurrentProfile>>;
    try {
      result = await loadCurrentProfile();
    } catch {
      if (expectedVersion === transitionVersion.current && request === profileRequest.current) {
        setError("unavailable");
        setReady(true);
      }
      return;
    }
    if (expectedVersion !== transitionVersion.current || request !== profileRequest.current) {
      return;
    }
    if (!result.ok) {
      setError(result.error);
      if (result.error !== "unavailable") {
        setSignedIn(false);
        setProfile(null);
      }
      setReady(true);
      return;
    }
    setError(null);
    setSignedIn(result.signedIn === true);
    setProfile(result.data);
    setReady(true);
  }, []);

  useEffect(() => {
    void refresh();
    return () => {
      transitionVersion.current++;
      profileRequest.current++;
    };
  }, [refresh]);

  const value = useMemo<SessionValue>(
    () => ({
      ready,
      signedIn,
      profile,
      error,
      retry: refresh,
      async sendCode(email) {
        const result = await sendSignInCode(email);
        return result.ok ? null : result.error;
      },
      async verifyCode(input) {
        const expectedVersion = transitionVersion.current;
        const result = await verifySignInCode(input);
        if (!result.ok) {
          return result.error;
        }
        if (expectedVersion !== transitionVersion.current) {
          return "unavailable";
        }
        const verifiedVersion = ++transitionVersion.current;
        setError(null);
        setSignedIn(true);
        await refresh(verifiedVersion);
        return null;
      },
      async signOut() {
        const signedOutVersion = ++transitionVersion.current;
        await signOutEverywhere();
        if (signedOutVersion !== transitionVersion.current) {
          return;
        }
        clearBrowserSession();
        setError(null);
        setSignedIn(false);
        setProfile(null);
        setReady(true);
      },
      async deleteAccount() {
        const deletedVersion = ++transitionVersion.current;
        const result = await deleteMyAccount();
        if (!result.ok) {
          if (deletedVersion === transitionVersion.current) {
            setReady(true);
          }
          return result.error;
        }
        let signOutFailed = false;
        try {
          const signOutResult = await signOutEverywhere();
          signOutFailed = !signOutResult.ok;
        } catch {
          signOutFailed = true;
        }
        if (deletedVersion !== transitionVersion.current) {
          return { ...result.data, signOutFailed };
        }
        clearBrowserSession();
        setError(null);
        setSignedIn(false);
        setProfile(null);
        setReady(true);
        return { ...result.data, signOutFailed };
      },
    }),
    [error, profile, ready, refresh, signedIn]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) {
    throw new Error("useSession outside InsforgeSessionProvider");
  }
  return value;
}

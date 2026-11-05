import React, { createContext, useContext, useState, useEffect } from "react";

interface SiteAuthContextType {
  isUnlocked: boolean;
  user: string | null;
  unlock: (usernameInput: string, passwordInput: string, remember?: boolean) => { success: boolean; message?: string };
  lock: () => void;
}

const STORAGE_KEY = "psc_site_auth_session";
const VALID_USERNAME = "sahil";
const VALID_PASSWORD = "amrita";

const SiteAuthContext = createContext<SiteAuthContextType | undefined>(undefined);

export const SiteAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    // Check localStorage first, then sessionStorage
    try {
      const local = localStorage.getItem(STORAGE_KEY);
      if (local) {
        const parsed = JSON.parse(local);
        if (parsed?.authenticated && parsed?.user?.toLowerCase() === VALID_USERNAME) {
          return true;
        }
      }
      const session = sessionStorage.getItem(STORAGE_KEY);
      if (session) {
        const parsed = JSON.parse(session);
        if (parsed?.authenticated && parsed?.user?.toLowerCase() === VALID_USERNAME) {
          return true;
        }
      }
    } catch {
      // ignore parse error
    }
    return false;
  });

  const [currentUser, setCurrentUser] = useState<string | null>(() => {
    try {
      const local = localStorage.getItem(STORAGE_KEY);
      if (local) {
        const parsed = JSON.parse(local);
        return parsed?.user || null;
      }
      const session = sessionStorage.getItem(STORAGE_KEY);
      if (session) {
        const parsed = JSON.parse(session);
        return parsed?.user || null;
      }
    } catch {
      // ignore
    }
    return null;
  });

  const unlock = (
    usernameInput: string,
    passwordInput: string,
    remember: boolean = true
  ): { success: boolean; message?: string } => {
    let cleanUser = usernameInput.trim().toLowerCase();
    let cleanPass = passwordInput.trim();

    // Support combined auth key format like "sahil:amrita"
    if (cleanUser.includes(":") && !cleanPass) {
      const [u, p] = cleanUser.split(":");
      cleanUser = u.trim().toLowerCase();
      cleanPass = p ? p.trim() : "";
    } else if (cleanPass.includes(":") && !cleanUser) {
      const [u, p] = cleanPass.split(":");
      cleanUser = u.trim().toLowerCase();
      cleanPass = p ? p.trim() : "";
    }

    if (!cleanUser) {
      return { success: false, message: "Please enter your username." };
    }
    if (!cleanPass) {
      return { success: false, message: "Please enter your password." };
    }

    if (cleanUser === VALID_USERNAME && cleanPass === VALID_PASSWORD) {
      const authData = {
        authenticated: true,
        user: "sahil",
        timestamp: Date.now(),
      };

      try {
        if (remember) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));
        } else {
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify(authData));
        }
      } catch {
        // Fallback for private browsing storage issues
      }

      setIsUnlocked(true);
      setCurrentUser("sahil");
      return { success: true };
    }

    return {
      success: false,
      message: "Invalid username or password. Please verify credentials.",
    };
  };

  const lock = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setIsUnlocked(false);
    setCurrentUser(null);
  };

  return (
    <SiteAuthContext.Provider
      value={{
        isUnlocked,
        user: currentUser,
        unlock,
        lock,
      }}
    >
      {children}
    </SiteAuthContext.Provider>
  );
};

export const useSiteAuth = () => {
  const context = useContext(SiteAuthContext);
  if (!context) {
    throw new Error("useSiteAuth must be used within a SiteAuthProvider");
  }
  return context;
};

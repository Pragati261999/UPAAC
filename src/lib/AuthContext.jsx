import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { clearSession, getCurrentUser } from "@/lib/auth-store";

const AuthContext = createContext(null);

// Client-side session state. Resolves the signed-in user from the JSON API on mount
// (the user's id is kept in localStorage). Same shape as the original useAuth().
export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, loading: true, error: null });

  const load = useCallback(async () => {
    try {
      const user = await getCurrentUser();
      setState({ user, loading: false, error: null });
    } catch (error) {
      setState({ user: null, loading: false, error: { type: "unknown", message: error?.message } });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const value = useMemo(
    () => ({
      user: state.user,
      isAuthenticated: !!state.user,
      isLoadingAuth: state.loading,
      authError: state.error,
      refresh: load,
      logout: async () => {
        clearSession();
        setState({ user: null, loading: false, error: null });
        window.location.href = "/";
      },
      navigateToLogin: () => {
        const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        const search = returnTo && returnTo !== "/" ? `?returnTo=${encodeURIComponent(returnTo)}` : "";
        window.location.href = `/login${search}`;
      },
    }),
    [state, load],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}

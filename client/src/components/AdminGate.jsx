import { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { setAuthTokenGetter } from "../axios";
import { AlertCircle, UserCheck } from "lucide-react";

const AdminGate = ({ children }) => {
  const domain = import.meta.env.VITE_AUTH0_DOMAIN;
  const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID;

  if (!domain || !clientId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f5f0] p-6 text-[#1a1a1a]">
        <div className="w-full max-w-[620px] border border-[#1a1a1a] bg-[#f5f5f0] p-8 shadow-[1px_1px_0px_0px_black]">
          <h1 className="font-crimson text-[36px] sm:text-[42px] leading-none italic">Auth0 is not configured</h1>
          <p className="mt-4 text-[13px] leading-6 text-[#4a4a4a]">
            Add <span className="font-mono-lite font-semibold text-[#1a1a1a]">VITE_AUTH0_DOMAIN</span> and{" "}
            <span className="font-mono-lite font-semibold text-[#1a1a1a]">VITE_AUTH0_CLIENT_ID</span> in
            <span className="font-mono-lite font-semibold text-[#1a1a1a]"> client/.env.local </span>
            (or <span className="font-mono-lite font-semibold text-[#1a1a1a]">client/.env</span>) and restart Vite.
          </p>
        </div>
      </div>
    );
  }

  return <AdminGateInner>{children}</AdminGateInner>;
};

const AdminGateInner = ({ children }) => {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    loginWithRedirect,
    logout,
    getAccessTokenSilently,
    getIdTokenClaims,
  } = useAuth0();

  const [showTimeoutHelp, setShowTimeoutHelp] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      setAuthTokenGetter(async () => {
        try {
          if (import.meta.env.VITE_AUTH0_AUDIENCE?.trim()) {
            return await getAccessTokenSilently();
          }
          const claims = await getIdTokenClaims();
          return claims?.__raw || (await getAccessTokenSilently());
        } catch (err) {
          console.warn("Auth0 token fetch warning:", err);
          return null;
        }
      });
    } else {
      setAuthTokenGetter(null);
    }
    return () => setAuthTokenGetter(null);
  }, [isAuthenticated, getAccessTokenSilently, getIdTokenClaims]);

  useEffect(() => {
    if (!isLoading) {
      setShowTimeoutHelp(false);
      return;
    }
    const timer = setTimeout(() => setShowTimeoutHelp(true), 7000);
    return () => clearTimeout(timer);
  }, [isLoading]);

  useEffect(() => {
    if (!isAccountOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsAccountOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isAccountOpen]);

  const handleSignIn = () => {
    loginWithRedirect({
      appState: { returnTo: window.location.pathname },
    });
  };

  const handleSignUp = () => {
    loginWithRedirect({
      appState: { returnTo: window.location.pathname },
      authorizationParams: { screen_hint: "signup" },
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f5f0] p-6 text-[#1a1a1a]">
        <div className="w-full max-w-[620px] border border-[#1a1a1a] bg-[#f5f5f0] px-8 py-7 shadow-[1px_1px_0px_0px_black]">
          <div className="text-[10px] uppercase tracking-[2px] font-semibold">Checking sign-in status...</div>
          {showTimeoutHelp && (
            <div className="mt-5 border-t border-[#1a1a1a] pt-5 text-[12px] leading-6 text-[#4a4a4a]">
              <div className="font-semibold uppercase tracking-[1px]">Taking longer than expected</div>
              <div className="mt-2">1) Make sure <span className="font-mono-lite">VITE_AUTH0_DOMAIN</span> and <span className="font-mono-lite">VITE_AUTH0_CLIENT_ID</span> are configured.</div>
              <div>2) Check your browser console for blocked requests.</div>
              <div>3) Confirm Auth0 Allowed Origins / Callbacks include <span className="font-mono-lite">{window.location.origin}</span>.</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    const accountLabel = user?.email || user?.name || user?.nickname || "authorized";
    const accountInitial =
      user?.name?.[0] || user?.nickname?.[0] || user?.email?.[0] || "A";

    return (
      <div className="relative">
        <div className="fixed bottom-6 right-6 z-50">
          {isAccountOpen && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1a1a1a]/40 p-6" role="dialog" aria-modal="true" aria-labelledby="account-modal-title">
              <button
                aria-label="Close account modal overlay"
                type="button"
                className="absolute inset-0 cursor-default focus:outline-none"
                onClick={() => setIsAccountOpen(false)}
              />
              <div className="relative z-[61] w-full max-w-[360px] border border-[#1a1a1a] bg-[#f5f5f0] p-6 text-[#1a1a1a] shadow-[4px_4px_0px_0px_#1a1a1a]">
                <div id="account-modal-title" className="flex items-center gap-2 text-[9px] uppercase tracking-[1px] text-[#4a4a4a] font-semibold">
                  <UserCheck className="h-3.5 w-3.5 text-[#1a1a1a]" />
                  <span>Signed-in Account</span>
                </div>
                <div className="mt-2 max-w-[300px] truncate font-mono-lite text-[12px] font-medium">{accountLabel}</div>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAccountOpen(false)}
                    className="w-full border border-[#1a1a1a] bg-white px-3 py-2 text-[9px] font-semibold uppercase tracking-[1.5px] hover:bg-[#f5f5f0] transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      logout({
                        logoutParams: { returnTo: window.location.origin },
                      })
                    }
                    className="w-full border border-[#1a1a1a] bg-[#1a1a1a] px-3 py-2 text-[9px] font-semibold uppercase tracking-[1.5px] text-[#f5f5f0] hover:bg-[#333] transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          )}
          <button
            type="button"
            aria-label={`Account settings for ${accountLabel}`}
            onClick={() => setIsAccountOpen((prev) => !prev)}
            className="flex h-11 w-11 items-center justify-center border border-[#1a1a1a] bg-[#1a1a1a] text-[14px] font-bold uppercase text-[#f5f5f0] shadow-[1px_1px_0px_0px_black] hover:bg-[#333] transition-colors focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
          >
            {accountInitial}
          </button>
        </div>
        {children}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f5f0] p-6 text-[#1a1a1a]">
      <div className="w-full max-w-[520px] border border-[#1a1a1a] bg-[#f5f5f0] shadow-[1px_1px_0px_0px_black]">
        <div className="border-b border-[#1a1a1a] px-8 py-7">
          <div className="text-[9px] uppercase tracking-[2px] text-[#4a4a4a]">CipherForm</div>
          <h1 className="mt-3 font-crimson text-[42px] leading-none italic">Sign In</h1>
          <p className="mt-3 text-[10px] uppercase tracking-[1px] text-[#4a4a4a]">
            Manage your forms and AI analytics
          </p>
        </div>

        <div className="space-y-4 px-8 py-8">
          <p className="text-[13px] leading-6 text-[#4a4a4a]">
            Sign in to create forms, view responses, and ask AI questions about your data.
          </p>

          {error && (
            <div className="border border-red-600 bg-red-50 p-4 text-[12px] text-red-900 flex items-start gap-3" role="alert">
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold uppercase tracking-[0.5px]">Could not sign you in</p>
                <p className="mt-1">{error.message || JSON.stringify(error)}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 pt-2">
            <button
              type="button"
              onClick={handleSignIn}
              className="w-full border border-[#1a1a1a] bg-[#1a1a1a] px-4 py-3.5 text-[10px] font-semibold uppercase tracking-[2px] text-[#f5f5f0] shadow-[1px_1px_0px_0px_black] transition hover:bg-[#333] focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={handleSignUp}
              className="w-full border border-[#1a1a1a] bg-white px-4 py-3.5 text-[10px] font-semibold uppercase tracking-[2px] transition hover:bg-[#eaeaea] focus-visible:ring-2 focus-visible:ring-[#1a1a1a]"
            >
              Create Account
            </button>
          </div>
        </div>

        <div className="border-t border-[#1a1a1a] px-8 py-4 text-[9px] uppercase tracking-[0.8px] text-[#4a4a4a]">
          Protected by Auth0
        </div>
      </div>
    </div>
  );
};

export default AdminGate;


import React, { useEffect, useState } from "react";
import {
  WifiOff,
  RefreshCw,
  SearchX,
} from "lucide-react";

/* =========================================================
   GLOBAL ERROR PAGE
========================================================= */

const GlobalErrorPage = ({ type = "404" }) => {
  const isOffline = type === "offline";

  const handleRetry = () => {
    if (isOffline) {
      if (navigator.onLine) {
        window.location.reload();
      }
      return;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-5 py-10">
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] p-8 text-center shadow-2xl backdrop-blur-2xl sm:p-12">

        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

        {/* Illustration */}
        <div className="relative mx-auto mb-8 flex h-36 w-36 items-center justify-center rounded-[2rem] border border-white/10 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 shadow-inner">

          {isOffline ? (
            <WifiOff
              size={70}
              strokeWidth={1.5}
              className="text-amber-400"
            />
          ) : (
            <SearchX
              size={70}
              strokeWidth={1.5}
              className="text-indigo-400"
            />
          )}
        </div>

        {/* Status */}
        <div className="mb-4">
          <span
            className={`inline-flex items-center rounded-full border px-4 py-1.5 text-xs font-semibold tracking-wider ${
              isOffline
                ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
                : "border-indigo-500/20 bg-indigo-500/10 text-indigo-400"
            }`}
          >
            {isOffline ? "CONNECTION LOST" : "404 — PAGE NOT FOUND"}
          </span>
        </div>

        {/* Title */}
        <h1 className="mb-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {isOffline ? "You're offline" : "Page introuvable"}
        </h1>

        {/* Description */}
        <p className="mx-auto mb-8 max-w-md text-sm leading-7 text-slate-300 sm:text-base">
          {isOffline
            ? "Impossible de se connecter actuellement. Vérifiez votre connexion Internet et réessayez."
            : "Cette page n'existe pas, a été déplacée ou l'adresse que vous avez saisie est incorrecte."}
        </p>

        {/* Actions */}
        <div className="flex flex-col justify-center gap-3 sm:flex-row">

          {/* Retry button: only when offline */}
          {isOffline && (
            <button
              onClick={handleRetry}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3 font-semibold text-white shadow-lg transition hover:-translate-y-0.5"
            >
              <RefreshCw size={18} />
              Réessayer
            </button>
          )}

          {/* Previous page button: always visible */}
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-3 font-semibold text-white shadow-lg transition hover:-translate-y-0.5"
          >
            <RefreshCw size={18} />
            Page précédente
          </button>

        </div>

        {/* Footer */}
        <div className="mt-10 border-t border-white/10 pt-5">
          <p className="text-xs text-slate-400">
            {isOffline
              ? "Votre application sera disponible dès le retour de la connexion."
              : "Vérifiez l'adresse URL ou revenez à la page d'accueil."}
          </p>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   GLOBAL NETWORK GUARD
========================================================= */

export const GlobalNetworkGuard = ({ children }) => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!isOnline) {
    return <GlobalErrorPage type="offline" />;
  }

  return children;
};

export default GlobalErrorPage;

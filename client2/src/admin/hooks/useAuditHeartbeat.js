import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getConfiguredApiBase } from "../utils/adminHttp";

/* =========================================================
   SUB-ADMIN AUDIT HEARTBEAT
   Sends the current admin page every 15 s while the tab is
   visible. The server decides whether the account is audited
   (Super Admin never is) and answers 204 when it is not, after
   which this tab stops sending.
========================================================= */

const DEFAULT_SECONDS = 15;

export default function useAuditHeartbeat() {
  const { admin } = useAuth() || {};
  const location = useLocation();
  const pathRef = useRef(location.pathname);
  const stateRef = useRef({ disabled: false, seconds: DEFAULT_SECONDS });

  const eligible = Boolean(admin) && admin.role !== "Super Admin";

  pathRef.current = location.pathname;

  useEffect(() => {
    stateRef.current = { disabled: false, seconds: DEFAULT_SECONDS };
  }, [admin?._id]);

  useEffect(() => {
    if (!eligible) return undefined;
    let timer = null;
    let stopped = false;

    const beat = async () => {
      if (stopped || stateRef.current.disabled || document.visibilityState !== "visible") return;
      try {
        const response = await fetch(`${getConfiguredApiBase()}/api/audit/heartbeat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ path: pathRef.current }),
        });
        if (response.status === 204) {
          stateRef.current.disabled = true;
          return;
        }
        const result = await response.json().catch(() => ({}));
        const seconds = Number(result.heartbeatSeconds);
        if (seconds >= 10 && seconds !== stateRef.current.seconds) {
          stateRef.current.seconds = seconds;
          schedule();
        }
      } catch {
        /* offline: the server marks the session idle on its own */
      }
    };

    const schedule = () => {
      clearInterval(timer);
      timer = setInterval(beat, stateRef.current.seconds * 1000);
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") beat();
    };

    beat();
    schedule();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [eligible, location.pathname]);
}

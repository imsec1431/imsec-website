import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  getConsentState,
  initAnalytics,
  onConsentChange,
  setConsent,
  trackPageView,
} from "./tracker";
import "./AnalyticsConsent.css";

/* Sends a page view on every public route change and shows the
   consent banner when "Require consent" is on in Analytics Settings. */
export default function AnalyticsTracker() {
  const { pathname } = useLocation();
  const [consent, setConsentState] = useState("not-required");

  useEffect(() => {
    const off = onConsentChange(setConsentState);
    initAnalytics()?.then(() => setConsentState(getConsentState()));
    return off;
  }, []);

  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  if (consent !== "unknown" || pathname.startsWith("/imsec-control-center")) return null;

  return (
    <div className="anConsent" role="dialog" aria-live="polite" aria-label="Analytics consent">
      <p>
        We use anonymous, first-party analytics to understand how visitors use this website.
        No personal information is collected.
      </p>
      <div className="anConsentActions">
        <button type="button" className="anConsentBtn is-ghost" onClick={() => setConsent(false)}>
          Decline
        </button>
        <button type="button" className="anConsentBtn" onClick={() => setConsent(true)}>
          Accept
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   IMSEC FIRST-PARTY WEBSITE ANALYTICS TRACKER

   Privacy:
   - anonymous random visitor id (localStorage), no cookies,
     no fingerprinting, no IP stored by the server
   - never reads form field values, passwords or search text
   - respects Do Not Track / Global Privacy Control (configurable)
   - optional consent banner (Analytics Settings)

   Engagement time is counted only while the tab is visible,
   focused and the visitor was active in the last 2 minutes.
========================================================= */

const API_BASE = (process.env.REACT_APP_API_URL || "http://localhost:5000").replace(/\/+$/, "");
const COLLECT_URL = `${API_BASE}/api/analytics/collect`;
const CONFIG_URL = `${API_BASE}/api/analytics/config`;

const VISITOR_KEY = "imsec_an_vid";
const SESSION_KEY = "imsec_an_session";
export const CONSENT_KEY = "imsec_an_consent";
const IDLE_LIMIT_MS = 2 * 60 * 1000;
const SCROLL_MARKS = [25, 50, 75, 90, 100];

const state = {
  config: null,
  ready: false,
  blocked: false,
  queue: [],
  pvId: "",
  path: "",
  activeSince: 0,
  pendingMs: 0,
  lastInput: Date.now(),
  scrollMarks: new Set(),
  heartbeatTimer: null,
  flushTimer: null,
  consentListeners: new Set(),
  pendingPath: null,
  gaLoaded: false,
};

const randomId = (len = 20) => {
  const bytes = new Uint8Array(len);
  (window.crypto || window.msCrypto).getRandomValues(bytes);
  return Array.from(bytes, (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
};

const storage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* storage blocked */
    }
  },
};

const isExcludedPath = (path) => {
  const list = ["/imsec-control-center", ...(state.config?.excludedPaths || [])];
  return list.some((p) => p && path.toLowerCase().startsWith(String(p).toLowerCase()));
};

/* ---------------- IDS ---------------- */
const getVisitorId = () => {
  let id = storage.get(VISITOR_KEY);
  if (!id || !/^[a-z0-9]{8,64}$/.test(id)) {
    id = randomId(24);
    storage.set(VISITOR_KEY, id);
  }
  return id;
};

/* Session shared by all tabs; ends after the configured idle timeout. */
const getSession = () => {
  const timeoutMs = (state.config?.sessionTimeoutMinutes || 30) * 60 * 1000;
  let session = null;
  try {
    session = JSON.parse(storage.get(SESSION_KEY) || "null");
  } catch {
    session = null;
  }
  const now = Date.now();
  if (!session || !session.id || now - session.last > timeoutMs) {
    const params = new URLSearchParams(window.location.search);
    const utm = {};
    ["source", "medium", "campaign", "term", "content"].forEach((k) => {
      const v = params.get(`utm_${k}`);
      if (v) utm[k] = v.slice(0, 100);
    });
    session = {
      id: randomId(20),
      last: now,
      ctx: {
        ref: document.referrer || "",
        utm,
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
        lang: navigator.language || "",
        host: window.location.hostname,
      },
    };
  }
  session.last = now;
  storage.set(SESSION_KEY, JSON.stringify(session));
  return session;
};

/* ---------------- SENDING ---------------- */
const send = (useBeacon = false) => {
  if (!state.ready || state.blocked || !state.queue.length) return;
  const session = getSession();
  const payload = JSON.stringify({
    v: getVisitorId(),
    s: session.id,
    ctx: session.ctx,
    e: state.queue.splice(0, 30),
  });
  try {
    if (useBeacon && navigator.sendBeacon) {
      navigator.sendBeacon(COLLECT_URL, new Blob([payload], { type: "text/plain" }));
    } else {
      fetch(COLLECT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: payload,
        keepalive: true,
        credentials: "omit",
      }).catch(() => {});
    }
  } catch {
    /* ignore network errors */
  }
  if (state.queue.length) send(useBeacon);
};

const scheduleFlush = () => {
  if (state.queue.length >= 10) return send();
  clearTimeout(state.flushTimer);
  state.flushTimer = setTimeout(() => send(), 4000);
  return undefined;
};

const enqueue = (item) => {
  if (!state.ready || state.blocked) return;
  state.queue.push(item);
  if (state.ready) scheduleFlush();
};

/* ---------------- ENGAGEMENT ---------------- */
const isActive = () =>
  document.visibilityState === "visible" &&
  document.hasFocus() &&
  Date.now() - state.lastInput < IDLE_LIMIT_MS;

const pauseClock = () => {
  if (state.activeSince) {
    state.pendingMs += Date.now() - state.activeSince;
    state.activeSince = 0;
  }
};

const syncClock = () => {
  if (isActive()) {
    if (!state.activeSince) state.activeSince = Date.now();
  } else {
    pauseClock();
  }
};

const flushEngagement = () => {
  pauseClock();
  if (state.pvId && state.pendingMs >= 500) {
    enqueue({ k: "eng", id: state.pvId, ms: Math.round(state.pendingMs) });
  }
  state.pendingMs = 0;
  syncClock();
};

const heartbeat = () => {
  if (document.visibilityState !== "visible" || !state.pvId) return;
  flushEngagement();
  enqueue({ k: "hb" });
  send();
};

/* ---------------- PUBLIC API ---------------- */
export const trackEvent = (name, label = "", params = undefined) => {
  if (!/^[a-z][a-z0-9_]{1,39}$/.test(name) || isExcludedPath(window.location.pathname)) return;
  enqueue({
    k: "ev",
    id: randomId(16),
    n: name,
    l: String(label || "").replace(/\s+/g, " ").trim().slice(0, 100),
    p: window.location.pathname,
    prm: params,
  });
  if (window.gtag && state.gaLoaded) {
    window.gtag("event", name, { event_label: String(label || "").slice(0, 100) });
  }
};

export const trackPageView = (path) => {
  if (!state.ready) {
    state.pendingPath = path;
    return;
  }
  if (state.blocked || path === state.path) return;
  flushEngagement();
  state.path = path;
  if (isExcludedPath(path)) {
    state.pvId = "";
    send();
    return;
  }
  state.pvId = randomId(16);
  state.scrollMarks = new Set();
  const pvId = state.pvId;
  // Wait a moment so the new page can set its document.title.
  setTimeout(() => {
    enqueue({ k: "pv", id: pvId, p: path, t: (document.title || "").slice(0, 150) });
    send();
  }, 400);
};

/* ---------------- AUTOMATIC EVENTS ---------------- */
const FILE_RE = /\.(pdf|docx?|xlsx?|pptx?|zip|rar)(\?|#|$)/i;

const textOf = (el) =>
  (el.getAttribute("aria-label") || el.getAttribute("title") || el.innerText || el.textContent || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);

const onClick = (e) => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target || target.closest("input, textarea, select, [contenteditable='true'], [data-analytics-ignore]")) return;

  const link = target.closest("a[href]");
  if (link) {
    const href = link.getAttribute("href") || "";
    let url;
    try {
      url = new URL(href, window.location.href);
    } catch {
      return;
    }
    if (!/^https?:$/.test(url.protocol)) {
      if (url.protocol === "mailto:") trackEvent("email_click");
      if (url.protocol === "tel:") trackEvent("phone_click");
      return;
    }
    const label = textOf(link);
    const fileName = decodeURIComponent(url.pathname.split("/").pop() || "");
    const isDrive = /drive\.google\.com|docs\.google\.com/.test(url.hostname);
    const words = `${label} ${fileName}`.toLowerCase();

    if (FILE_RE.test(url.pathname) || link.hasAttribute("download") || isDrive) {
      const type = (fileName.match(/\.([a-z0-9]+)$/i) || [])[1] || (isDrive ? "drive" : "file");
      trackEvent("file_download", label || fileName, { file: fileName.slice(0, 100), file_type: type.toLowerCase(), href_host: url.hostname });
      if (/prospectus/.test(words)) trackEvent("prospectus_download", label || fileName);
      else if (/brochure/.test(words)) trackEvent("brochure_download", label || fileName);
      else if (/notice|circular/.test(words)) trackEvent("notice_download", label || fileName);
      else if (type.toLowerCase() === "pdf") trackEvent("pdf_download", label || fileName);
    } else if (url.hostname !== window.location.hostname) {
      trackEvent("outbound_click", label || url.hostname, { href_host: url.hostname });
    } else if (link.closest("nav, header, .navbar, [role='navigation']")) {
      trackEvent("menu_click", label || url.pathname);
    } else {
      trackEvent("link_click", label || url.pathname);
    }
    return;
  }

  const button = target.closest("button, [role='button']");
  if (button) {
    const label = textOf(button);
    if (label) trackEvent(/enquir|apply|admission/i.test(label) ? "cta_click" : "button_click", label);
    return;
  }

  if (target.tagName === "IMG" && target.closest(".gallery, [class*='gallery'], [class*='Gallery'], .swiper, [class*='slider']")) {
    trackEvent("image_click", (target.getAttribute("alt") || "").slice(0, 80));
  }
};

const onSubmit = (e) => {
  const form = e.target;
  if (!(form instanceof HTMLFormElement) || form.closest("[data-analytics-ignore]")) return;
  if (form.querySelector("input[type='password']")) return; // never track login forms
  const id = `${form.id || ""} ${form.getAttribute("name") || ""} ${form.getAttribute("aria-label") || ""} ${form.className || ""}`;
  const label = (form.getAttribute("aria-label") || form.id || form.getAttribute("name") || "form").slice(0, 60);
  trackEvent("form_submit", label, { form: label });
  if (/enquir|admission|apply/i.test(id)) trackEvent("enquiry_submit", label);
  else if (/contact/i.test(id)) trackEvent("contact_submit", label);
};

/* Search: only records that a search happened, never the text. */
const onChange = (e) => {
  const el = e.target;
  if (!(el instanceof HTMLInputElement)) return;
  const hint = `${el.type} ${el.name} ${el.placeholder} ${el.getAttribute("aria-label") || ""}`.toLowerCase();
  if (/search/.test(hint) && el.value) trackEvent("search", (el.getAttribute("aria-label") || el.placeholder || "search").slice(0, 60));
};

let scrollTicking = false;
const onScroll = () => {
  if (scrollTicking || !state.pvId) return;
  scrollTicking = true;
  requestAnimationFrame(() => {
    scrollTicking = false;
    const doc = document.documentElement;
    const max = Math.max(doc.scrollHeight, document.body.scrollHeight);
    if (max <= window.innerHeight + 50) return;
    const percent = ((window.scrollY + window.innerHeight) / max) * 100;
    SCROLL_MARKS.forEach((mark) => {
      if (percent >= mark - 1 && !state.scrollMarks.has(mark)) {
        state.scrollMarks.add(mark);
        trackEvent("scroll_depth", `${mark}%`, { percent: String(mark) });
      }
    });
  });
};

const onMedia = (e) => {
  const media = e.target;
  if (!(media instanceof HTMLMediaElement)) return;
  const src = (media.currentSrc || "").split("/").pop()?.slice(0, 80) || "video";
  trackEvent(e.type === "play" ? "video_play" : "video_complete", src);
};

const onInput = () => {
  state.lastInput = Date.now();
  syncClock();
};

/* ---------------- GA4 (optional) ---------------- */
const loadGa4 = (id) => {
  if (!id || state.gaLoaded) return;
  state.gaLoaded = true;
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
  };
  window.gtag("js", new Date());
  window.gtag("config", id, { anonymize_ip: true });
};

/* ---------------- CONSENT ---------------- */
export const getConsentState = () => {
  if (!state.config?.requireConsent) return "not-required";
  return storage.get(CONSENT_KEY) || "unknown";
};

export const onConsentChange = (fn) => {
  state.consentListeners.add(fn);
  return () => state.consentListeners.delete(fn);
};

const start = () => {
  state.ready = true;
  ["mousemove", "keydown", "scroll", "touchstart", "click"].forEach((t) =>
    window.addEventListener(t, onInput, { passive: true, capture: true }),
  );
  document.addEventListener("click", onClick, true);
  document.addEventListener("submit", onSubmit, true);
  document.addEventListener("change", onChange, true);
  document.addEventListener("play", onMedia, true);
  document.addEventListener("ended", onMedia, true);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("focus", syncClock);
  window.addEventListener("blur", syncClock);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      flushEngagement();
      send(true);
    } else {
      state.lastInput = Date.now();
      syncClock();
    }
  });
  window.addEventListener("pagehide", () => {
    flushEngagement();
    send(true);
  });
  state.heartbeatTimer = setInterval(heartbeat, (state.config.heartbeatSeconds || 15) * 1000);
  syncClock();
  if (state.config.ga4MeasurementId) loadGa4(state.config.ga4MeasurementId);
  const path = state.pendingPath || window.location.pathname;
  state.pendingPath = null;
  state.path = "";
  trackPageView(path);
};

export const setConsent = (granted) => {
  storage.set(CONSENT_KEY, granted ? "granted" : "denied");
  state.consentListeners.forEach((fn) => fn(granted ? "granted" : "denied"));
  if (granted && !state.ready && state.config) {
    state.blocked = false;
    start();
  }
};

/* ---------------- INIT ---------------- */
let initPromise = null;

export const initAnalytics = () => {
  if (initPromise || typeof window === "undefined") return initPromise;
  initPromise = (async () => {
    try {
      const response = await fetch(CONFIG_URL, { credentials: "omit" });
      const config = await response.json();
      state.config = config;
      if (!config?.enabled) {
        state.blocked = true;
        return;
      }
      const dnt = navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true;
      if (config.respectDoNotTrack && dnt) {
        state.blocked = true;
        return;
      }
      if (config.requireConsent && storage.get(CONSENT_KEY) !== "granted") {
        state.consentListeners.forEach((fn) => fn(getConsentState()));
        return;
      }
      start();
    } catch {
      state.blocked = true;
    }
  })();
  return initPromise;
};

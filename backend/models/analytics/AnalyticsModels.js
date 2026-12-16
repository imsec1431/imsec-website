import mongoose from "mongoose";

/* =========================================================
   WEBSITE ANALYTICS – FIRST-PARTY DATA MODELS

   Definitions used everywhere in reports:
   - Visitor: an anonymous random id kept in the browser's
     localStorage. No IP address, no fingerprinting.
   - Session: starts on the first hit and ends after
     `sessionTimeoutMinutes` (default 30) without activity.
   - Page view: one route view inside the public website (SPA
     route changes are counted as page views).
   - Engagement time: time the page was visible AND focused,
     measured in the browser and sent in small increments.
   - Engaged session: engagement >= 10 s, OR >= 2 page views,
     OR a conversion event (same idea as GA4).
   - Bounce rate = 100% - engagement rate (GA4 definition).

   Raw records expire automatically after RAW_RETENTION_DAYS.
   Daily summaries are kept permanently.
========================================================= */

export const RAW_RETENTION_DAYS = 400;
const TTL_SECONDS = RAW_RETENTION_DAYS * 24 * 60 * 60;

/* ---------------- VISITOR ---------------- */
const visitorSchema = new mongoose.Schema(
  {
    visitorId: { type: String, required: true, unique: true },
    firstSeenAt: { type: Date, required: true },
    lastSeenAt: { type: Date, required: true },
    sessionsCount: { type: Number, default: 0 },
  },
  { versionKey: false },
);
visitorSchema.index({ lastSeenAt: 1 }, { expireAfterSeconds: TTL_SECONDS, name: "ttl_lastSeen" });

/* ---------------- SESSION ---------------- */
const sessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true },
    visitorId: { type: String, required: true, index: true },
    startedAt: { type: Date, required: true },
    lastSeenAt: { type: Date, required: true },
    isNewVisitor: { type: Boolean, default: false },

    landingPage: { type: String, default: "" },
    exitPage: { type: String, default: "" },
    currentPage: { type: String, default: "" },
    currentTitle: { type: String, default: "" },
    currentPageSince: { type: Date },
    currentDepartment: { type: String, default: "" },

    pageViews: { type: Number, default: 0 },
    engagementMs: { type: Number, default: 0 },
    conversions: { type: Number, default: 0 },
    isEngaged: { type: Boolean, default: false },

    channel: { type: String, default: "Direct" },
    source: { type: String, default: "(direct)" },
    medium: { type: String, default: "(none)" },
    campaign: { type: String, default: "" },
    term: { type: String, default: "" },
    content: { type: String, default: "" },
    referrerHost: { type: String, default: "" },

    device: { type: String, default: "Desktop" },
    browser: { type: String, default: "Other" },
    os: { type: String, default: "Other" },
    country: { type: String, default: "Unknown" },
    region: { type: String, default: "" },
    timezone: { type: String, default: "" },
    language: { type: String, default: "" },
  },
  { versionKey: false },
);
sessionSchema.index({ lastSeenAt: -1 });
sessionSchema.index({ startedAt: 1 }, { expireAfterSeconds: TTL_SECONDS, name: "ttl_startedAt" });

/* ---------------- PAGE VIEW ---------------- */
const pageViewSchema = new mongoose.Schema(
  {
    pvId: { type: String, required: true },
    sessionId: { type: String, required: true },
    visitorId: { type: String, required: true },
    path: { type: String, required: true },
    title: { type: String, default: "" },
    department: { type: String, default: "" },
    section: { type: String, default: "" },
    ts: { type: Date, required: true },
    engagementMs: { type: Number, default: 0 },
    isEntrance: { type: Boolean, default: false },
    isExit: { type: Boolean, default: true },
  },
  { versionKey: false },
);
pageViewSchema.index({ sessionId: 1, pvId: 1 }, { unique: true });
pageViewSchema.index({ ts: 1, path: 1 });
pageViewSchema.index({ department: 1, ts: 1 });
pageViewSchema.index({ ts: 1 }, { expireAfterSeconds: TTL_SECONDS, name: "ttl_ts" });

/* ---------------- EVENT ---------------- */
const eventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true },
    sessionId: { type: String, required: true, index: true },
    visitorId: { type: String, required: true },
    name: { type: String, required: true },
    label: { type: String, default: "" },
    path: { type: String, default: "" },
    department: { type: String, default: "" },
    value: { type: Number },
    params: { type: Map, of: String, default: undefined },
    ts: { type: Date, required: true },
  },
  { versionKey: false },
);
eventSchema.index({ ts: 1, name: 1 });
eventSchema.index({ ts: 1 }, { expireAfterSeconds: TTL_SECONDS, name: "ttl_ts" });

/* ---------------- DAILY SUMMARY (permanent) ---------------- */
const dailySummarySchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true }, // YYYY-MM-DD (Asia/Kolkata)
    users: { type: Number, default: 0 },
    newUsers: { type: Number, default: 0 },
    returningUsers: { type: Number, default: 0 },
    sessions: { type: Number, default: 0 },
    engagedSessions: { type: Number, default: 0 },
    pageViews: { type: Number, default: 0 },
    engagementMs: { type: Number, default: 0 },
    conversions: { type: Number, default: 0 },
    events: { type: Number, default: 0 },
    finalized: { type: Boolean, default: false },
    computedAt: { type: Date },
  },
  { versionKey: false },
);

/* ---------------- SETTINGS (single document) ---------------- */
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    trackingEnabled: { type: Boolean, default: true },
    heartbeatSeconds: { type: Number, default: 15, min: 5, max: 120 },
    activeWindowSeconds: { type: Number, default: 60, min: 15, max: 600 },
    sessionTimeoutMinutes: { type: Number, default: 30, min: 5, max: 240 },
    requireConsent: { type: Boolean, default: false },
    respectDoNotTrack: { type: Boolean, default: true },
    conversionEvents: {
      type: [String],
      default: [
        "form_submit",
        "prospectus_download",
        "brochure_download",
        "enquiry_submit",
      ],
    },
    excludedPaths: { type: [String], default: ["/imsec-control-center"] },
    ga4: {
      enabled: { type: Boolean, default: false },
      propertyId: { type: String, default: "" },
      measurementId: { type: String, default: "" },
      lastSyncAt: { type: Date },
      lastStatus: { type: String, default: "" },
    },
  },
  { versionKey: false, timestamps: true },
);

export const AnalyticsVisitor = mongoose.model("AnalyticsVisitor", visitorSchema, "analyticsvisitors");
export const AnalyticsSession = mongoose.model("AnalyticsSession", sessionSchema, "analyticssessions");
export const AnalyticsPageView = mongoose.model("AnalyticsPageView", pageViewSchema, "analyticspageviews");
export const AnalyticsEvent = mongoose.model("AnalyticsEvent", eventSchema, "analyticsevents");
export const AnalyticsDailySummary = mongoose.model("AnalyticsDailySummary", dailySummarySchema, "analyticsdailysummaries");
export const AnalyticsSettings = mongoose.model("AnalyticsSettings", settingsSchema, "analyticssettings");

/* Cached settings (refreshed every 60 s or after an update). */
let cachedSettings = null;
let cachedAt = 0;

export const getAnalyticsSettings = async (force = false) => {
  if (!force && cachedSettings && Date.now() - cachedAt < 60_000) {
    return cachedSettings;
  }
  let doc = await AnalyticsSettings.findOne({ key: "default" }).lean();
  if (!doc) {
    doc = (await AnalyticsSettings.create({ key: "default" })).toObject();
  }
  cachedSettings = doc;
  cachedAt = Date.now();
  return doc;
};

export const clearAnalyticsSettingsCache = () => {
  cachedSettings = null;
};

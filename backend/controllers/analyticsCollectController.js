import crypto from "crypto";
import {
  AnalyticsEvent,
  AnalyticsPageView,
  AnalyticsSession,
  AnalyticsVisitor,
  getAnalyticsSettings,
} from "../models/analytics/AnalyticsModels.js";
import {
  BOT_PATTERN,
  classifyTraffic,
  countryFrom,
  departmentFromPath,
  parseUserAgent,
  sectionFromPath,
} from "../utils/analytics/analyticsHelpers.js";

/* =========================================================
   PUBLIC TRACKING ENDPOINTS
   POST /api/analytics/collect   (sendBeacon / fetch keepalive)
   GET  /api/analytics/config
========================================================= */

const ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const EVENT_NAME_RE = /^[a-z][a-z0-9_]{1,39}$/;
const ALLOWED_PARAMS = new Set(["href_host", "file", "file_type", "percent", "form", "tab", "method", "target"]);
const MAX_EVENTS = 30;

const str = (v, max = 200) =>
  typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max) : "";

const cleanPath = (p) => {
  const value = str(p, 300);
  if (!value.startsWith("/")) return "";
  return value.split("#")[0].split("?")[0] || "/";
};

/* ---------------- RATE LIMIT (in memory) ----------------
   The IP is only hashed in memory to count requests;
   it is never written to the database.                    */
const buckets = new Map();
const RATE_LIMIT = 240; // requests per minute per client
const salt = crypto.randomBytes(16).toString("hex");

const isRateLimited = (key) => {
  const now = Date.now();
  const hashed = crypto.createHash("sha256").update(salt + key).digest("hex").slice(0, 24);
  const bucket = buckets.get(hashed);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(hashed, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  bucket.count += 1;
  return bucket.count > RATE_LIMIT;
};

setInterval(() => {
  const now = Date.now();
  for (const [k, b] of buckets) if (b.resetAt < now) buckets.delete(k);
}, 120_000).unref();

const clientIp = (req) =>
  String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket?.remoteAddress || "";

const isExcluded = (path, excluded = []) =>
  excluded.some((prefix) => prefix && path.toLowerCase().startsWith(String(prefix).toLowerCase()));

/* ---------------- CONFIG ---------------- */
export const getTrackingConfig = async (req, res) => {
  try {
    const s = await getAnalyticsSettings();
    res.set("Cache-Control", "public, max-age=300");
    return res.json({
      enabled: s.trackingEnabled !== false,
      heartbeatSeconds: s.heartbeatSeconds,
      sessionTimeoutMinutes: s.sessionTimeoutMinutes,
      requireConsent: Boolean(s.requireConsent),
      respectDoNotTrack: s.respectDoNotTrack !== false,
      excludedPaths: s.excludedPaths || [],
      ga4MeasurementId: s.ga4?.enabled && /^G-[A-Z0-9]{4,20}$/.test(s.ga4?.measurementId || "") ? s.ga4.measurementId : "",
    });
  } catch (error) {
    console.error("Analytics config error:", error);
    return res.json({ enabled: false });
  }
};

/* ---------------- SESSION ---------------- */
const loadOrCreateSession = async ({ req, body, settings, now }) => {
  const sessionId = body.s;
  const visitorId = body.v;
  const existing = await AnalyticsSession.findOne({ sessionId }).lean();

  if (existing) {
    if (existing.visitorId !== visitorId) return null;
    const idleMs = now - new Date(existing.lastSeenAt).getTime();
    const limit = (settings.sessionTimeoutMinutes + 5) * 60_000;
    return idleMs > limit ? null : existing; // expired: browser will start a new session
  }

  const ctx = body.ctx && typeof body.ctx === "object" ? body.ctx : {};
  const utm = ctx.utm && typeof ctx.utm === "object" ? ctx.utm : {};
  const timezone = str(ctx.tz, 60);
  const ua = parseUserAgent(req.headers["user-agent"]);
  const traffic = classifyTraffic({
    referrer: str(ctx.ref, 500),
    utm: {
      source: str(utm.source, 100),
      medium: str(utm.medium, 100),
      campaign: str(utm.campaign, 100),
      term: str(utm.term, 100),
      content: str(utm.content, 100),
    },
    siteHost: str(ctx.host, 120),
  });

  let visitor = await AnalyticsVisitor.findOne({ visitorId }).lean();
  const isNewVisitor = !visitor;
  if (!visitor) {
    try {
      await AnalyticsVisitor.create({ visitorId, firstSeenAt: now, lastSeenAt: now, sessionsCount: 1 });
    } catch (error) {
      if (error?.code !== 11000) throw error;
    }
  } else {
    await AnalyticsVisitor.updateOne({ visitorId }, { $set: { lastSeenAt: now }, $inc: { sessionsCount: 1 } });
  }

  try {
    const created = await AnalyticsSession.create({
      sessionId,
      visitorId,
      startedAt: now,
      lastSeenAt: now,
      isNewVisitor,
      ...traffic,
      ...ua,
      country: countryFrom({ cdnCountry: str(req.headers["cf-ipcountry"], 2).toUpperCase(), timezone }),
      timezone,
      language: str(ctx.lang, 20),
    });
    return created.toObject();
  } catch (error) {
    if (error?.code === 11000) return AnalyticsSession.findOne({ sessionId }).lean();
    throw error;
  }
};

/* ---------------- COLLECT ---------------- */
export const collect = async (req, res) => {
  try {
    if (BOT_PATTERN.test(String(req.headers["user-agent"] || ""))) return res.status(204).end();
    if (isRateLimited(clientIp(req))) return res.status(429).end();

    let body = req.body;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).end();
      }
    }
    if (!body || !ID_RE.test(String(body.v)) || !ID_RE.test(String(body.s)) || !Array.isArray(body.e)) {
      return res.status(400).end();
    }

    const settings = await getAnalyticsSettings();
    if (settings.trackingEnabled === false) return res.status(204).end();

    const events = body.e.slice(0, MAX_EVENTS);
    const now = Date.now();
    const nowDate = new Date(now);
    const session = await loadOrCreateSession({ req, body, settings, now: nowDate });
    if (!session) return res.status(204).end();

    const { sessionId, visitorId } = session;
    const conversionNames = new Set(settings.conversionEvents || []);
    const maxEngagementMs = Math.min(settings.heartbeatSeconds * 2000 + 5000, 65_000);

    let pageViewInc = 0;
    let engagementInc = 0;
    let conversionInc = 0;
    let isFirstPage = !session.pageViews;
    const sessionSet = { lastSeenAt: nowDate };

    for (const item of events) {
      if (!item || typeof item !== "object") continue;

      /* ----- page view ----- */
      if (item.k === "pv") {
        const pvId = str(item.id, 64);
        const path = cleanPath(item.p);
        if (!ID_RE.test(pvId) || !path || isExcluded(path, settings.excludedPaths)) continue;

        const department = departmentFromPath(path);
        try {
          await AnalyticsPageView.create({
            pvId,
            sessionId,
            visitorId,
            path,
            title: str(item.t, 150),
            department,
            section: sectionFromPath(path),
            ts: nowDate,
            isEntrance: isFirstPage,
            isExit: true,
          });
        } catch (error) {
          if (error?.code === 11000) continue; // duplicate
          throw error;
        }

        await AnalyticsPageView.updateMany(
          { sessionId, isExit: true, pvId: { $ne: pvId } },
          { $set: { isExit: false } },
        );

        if (isFirstPage) sessionSet.landingPage = path;
        isFirstPage = false;
        pageViewInc += 1;
        Object.assign(sessionSet, {
          exitPage: path,
          currentPage: path,
          currentTitle: str(item.t, 150),
          currentPageSince: nowDate,
          currentDepartment: department,
        });
      }

      /* ----- engagement time for a page view ----- */
      else if (item.k === "eng") {
        const pvId = str(item.id, 64);
        const ms = Math.max(0, Math.min(Number(item.ms) || 0, maxEngagementMs));
        if (!ID_RE.test(pvId) || !ms) continue;
        const result = await AnalyticsPageView.updateOne({ sessionId, pvId }, { $inc: { engagementMs: ms } });
        if (result.matchedCount) engagementInc += ms;
      }

      /* ----- custom / automatic event ----- */
      else if (item.k === "ev") {
        const id = str(item.id, 64);
        const name = str(item.n, 40);
        if (!ID_RE.test(id) || !EVENT_NAME_RE.test(name)) continue;
        const path = cleanPath(item.p);
        if (path && isExcluded(path, settings.excludedPaths)) continue;

        let params;
        if (item.prm && typeof item.prm === "object") {
          params = {};
          for (const [key, value] of Object.entries(item.prm).slice(0, 8)) {
            if (ALLOWED_PARAMS.has(key)) params[key] = str(String(value), 100);
          }
        }

        try {
          await AnalyticsEvent.create({
            eventId: `${sessionId}:${id}`,
            sessionId,
            visitorId,
            name,
            label: str(item.l, 100),
            path,
            department: departmentFromPath(path),
            value: Number.isFinite(Number(item.val)) ? Number(item.val) : undefined,
            params,
            ts: nowDate,
          });
          if (conversionNames.has(name)) conversionInc += 1;
        } catch (error) {
          if (error?.code !== 11000) throw error;
        }
      }
      /* "hb" (heartbeat) only refreshes lastSeenAt */
    }

    await AnalyticsSession.updateOne(
      { sessionId },
      [
        {
          $set: {
            ...Object.fromEntries(Object.entries(sessionSet).map(([k, v]) => [k, { $literal: v }])),
            pageViews: { $add: ["$pageViews", pageViewInc] },
            engagementMs: { $add: ["$engagementMs", engagementInc] },
            conversions: { $add: ["$conversions", conversionInc] },
          },
        },
        {
          $set: {
            isEngaged: {
              $or: [{ $gte: ["$engagementMs", 10_000] }, { $gte: ["$pageViews", 2] }, { $gt: ["$conversions", 0] }],
            },
          },
        },
      ],
    );

    if (session.visitorId) {
      await AnalyticsVisitor.updateOne({ visitorId }, { $set: { lastSeenAt: nowDate } });
    }

    return res.status(204).end();
  } catch (error) {
    console.error("Analytics collect error:", error);
    return res.status(500).end();
  }
};

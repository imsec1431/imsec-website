import XLSX from "xlsx";
import {
  AnalyticsDailySummary,
  AnalyticsEvent,
  AnalyticsPageView,
  AnalyticsSession,
  clearAnalyticsSettingsCache,
  getAnalyticsSettings,
  AnalyticsSettings,
} from "../models/analytics/AnalyticsModels.js";
import { ensureDailySummaries, computeDailySummary } from "../jobs/analyticsSummaryJob.js";
import {
  DEPARTMENTS,
  addDays,
  departmentName,
  istDateKey,
  parseRange,
  pctChange,
} from "../utils/analytics/analyticsHelpers.js";

/* =========================================================
   WEBSITE ANALYTICS – ADMIN REPORT APIs
   All numbers come from first-party MongoDB data.
   GA4 numbers are served separately (analyticsGa4Controller).
========================================================= */

const TZ = "+05:30";
const round1 = (n) => Math.round(n * 10) / 10;
const rate = (part, whole) => (whole ? round1((part / whole) * 100) : 0);
const fail = (res, error, label) => {
  console.error(`Analytics ${label} error:`, error);
  return res.status(500).json({ success: false, message: `Failed to load ${label}.` });
};

/* Department scope for HOD / Sub Admin department access */
const scopeFilter = (req, field = "department") =>
  Array.isArray(req.analyticsScope) ? { [field]: { $in: req.analyticsScope } } : {};

/* ---------------- KPI CORE ---------------- */
const sessionKpis = async (start, end) => {
  const [row] = await AnalyticsSession.aggregate([
    { $match: { startedAt: { $gte: start, $lt: end } } },
    {
      $group: {
        _id: null,
        sessions: { $sum: 1 },
        engaged: { $sum: { $cond: ["$isEngaged", 1, 0] } },
        engagementMs: { $sum: "$engagementMs" },
        pageViewsInSessions: { $sum: "$pageViews" },
        conversions: { $sum: "$conversions" },
        convertingSessions: { $sum: { $cond: [{ $gt: ["$conversions", 0] }, 1, 0] } },
        users: { $addToSet: "$visitorId" },
        newUsers: { $addToSet: { $cond: ["$isNewVisitor", "$visitorId", "$$REMOVE"] } },
      },
    },
    {
      $project: {
        _id: 0,
        sessions: 1,
        engaged: 1,
        engagementMs: 1,
        pageViewsInSessions: 1,
        conversions: 1,
        convertingSessions: 1,
        users: { $size: "$users" },
        newUsers: { $size: "$newUsers" },
      },
    },
  ]);
  const pageViews = await AnalyticsPageView.countDocuments({ ts: { $gte: start, $lt: end } });
  const r = row || {
    sessions: 0, engaged: 0, engagementMs: 0, pageViewsInSessions: 0,
    conversions: 0, convertingSessions: 0, users: 0, newUsers: 0,
  };
  const returningUsers = Math.max(r.users - r.newUsers, 0);
  return {
    totalUsers: r.users,
    uniqueVisitors: r.users,
    newVisitors: r.newUsers,
    returningVisitors: returningUsers,
    totalSessions: r.sessions,
    engagedSessions: r.engaged,
    totalPageViews: pageViews,
    avgSessionDurationSec: r.sessions ? Math.round(r.engagementMs / r.sessions / 1000) : 0,
    avgEngagementTimeSec: r.users ? Math.round(r.engagementMs / r.users / 1000) : 0,
    totalEngagementSec: Math.round(r.engagementMs / 1000),
    pagesPerSession: r.sessions ? round1(r.pageViewsInSessions / r.sessions) : 0,
    engagementRate: rate(r.engaged, r.sessions),
    bounceRate: r.sessions ? round1(100 - rate(r.engaged, r.sessions)) : 0,
    conversions: r.conversions,
    conversionRate: rate(r.convertingSessions, r.sessions),
  };
};

const activeCounts = async () => {
  const settings = await getAnalyticsSettings();
  const now = Date.now();
  const [activeNow, last30] = await Promise.all([
    AnalyticsSession.distinct("visitorId", { lastSeenAt: { $gte: new Date(now - settings.activeWindowSeconds * 1000) } }),
    AnalyticsSession.distinct("visitorId", { lastSeenAt: { $gte: new Date(now - 30 * 60 * 1000) } }),
  ]);
  return { activeNow: activeNow.length, last30Minutes: last30.length, activeWindowSeconds: settings.activeWindowSeconds };
};

/* ---------------- ACCESS INFO ---------------- */
export const getAccess = async (req, res) => {
  res.json({
    success: true,
    data: {
      full: !Array.isArray(req.analyticsScope),
      departments: Array.isArray(req.analyticsScope)
        ? req.analyticsScope.map((key) => ({ key, name: departmentName(key) }))
        : DEPARTMENTS.map(({ key, name }) => ({ key, name })),
      canManageSettings: Boolean(req.analyticsCanManage),
    },
  });
};

/* ---------------- OVERVIEW ---------------- */
export const getOverview = async (req, res) => {
  try {
    const range = parseRange(req.query);
    const [current, previous, active] = await Promise.all([
      sessionKpis(range.start, range.end),
      sessionKpis(range.compare.start, range.compare.end),
      activeCounts(),
    ]);
    const changes = Object.fromEntries(
      Object.keys(current).map((key) => [key, pctChange(current[key], previous[key])]),
    );
    res.json({
      success: true,
      data: { range: { from: range.from, to: range.to, compare: { from: range.compare.from, to: range.compare.to } }, current, previous, changes, active },
    });
  } catch (error) {
    fail(res, error, "overview");
  }
};

/* ---------------- TIME SERIES ---------------- */
const bucketKey = (dateKey, granularity) => {
  const d = new Date(`${dateKey}T00:00:00Z`);
  if (granularity === "week") {
    const day = (d.getUTCDay() + 6) % 7; // Monday start
    return addDays(dateKey, -day);
  }
  if (granularity === "month") return dateKey.slice(0, 7);
  if (granularity === "quarter") return `${dateKey.slice(0, 4)}-Q${Math.floor(d.getUTCMonth() / 3) + 1}`;
  if (granularity === "year") return dateKey.slice(0, 4);
  return dateKey;
};

const usersByBucket = async (start, end, granularity) => {
  const fmt = { day: "%Y-%m-%d", month: "%Y-%m", year: "%Y", week: "%Y-%m-%d", quarter: "%Y-%m" }[granularity];
  const rows = await AnalyticsSession.aggregate([
    { $match: { startedAt: { $gte: start, $lt: end } } },
    { $group: { _id: { d: { $dateToString: { format: fmt, date: "$startedAt", timezone: TZ } }, v: "$visitorId" } } },
    { $group: { _id: "$_id.d", visitors: { $addToSet: "$_id.v" } } },
  ]);
  const map = new Map();
  for (const row of rows) {
    let key = row._id;
    if (granularity === "week") key = bucketKey(row._id, "week");
    if (granularity === "quarter") key = bucketKey(`${row._id}-01`, "quarter");
    if (!map.has(key)) map.set(key, new Set());
    row.visitors.forEach((v) => map.get(key).add(v));
  }
  return new Map([...map].map(([k, set]) => [k, set.size]));
};

const hourlySeries = async (start, end) => {
  const fmt = "%Y-%m-%d %H:00";
  const [sessions, views] = await Promise.all([
    AnalyticsSession.aggregate([
      { $match: { startedAt: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: { $dateToString: { format: fmt, date: "$startedAt", timezone: TZ } },
          sessions: { $sum: 1 },
          engaged: { $sum: { $cond: ["$isEngaged", 1, 0] } },
          users: { $addToSet: "$visitorId" },
          newUsers: { $addToSet: { $cond: ["$isNewVisitor", "$visitorId", "$$REMOVE"] } },
          engagementMs: { $sum: "$engagementMs" },
        },
      },
    ]),
    AnalyticsPageView.aggregate([
      { $match: { ts: { $gte: start, $lt: end } } },
      { $group: { _id: { $dateToString: { format: fmt, date: "$ts", timezone: TZ } }, pageViews: { $sum: 1 } } },
    ]),
  ]);
  const viewMap = new Map(views.map((v) => [v._id, v.pageViews]));
  const points = [];
  for (let t = start.getTime(); t < end.getTime(); t += 3600_000) {
    const ist = new Date(t + 5.5 * 3600_000).toISOString();
    const key = `${ist.slice(0, 10)} ${ist.slice(11, 13)}:00`;
    const s = sessions.find((row) => row._id === key);
    points.push({
      key,
      users: s ? s.users.length : 0,
      newUsers: s ? s.newUsers.length : 0,
      sessions: s?.sessions || 0,
      engagedSessions: s?.engaged || 0,
      pageViews: viewMap.get(key) || 0,
      engagementSec: s ? Math.round(s.engagementMs / 1000) : 0,
      conversions: 0,
    });
  }
  return points;
};

export const getTimeSeries = async (req, res) => {
  try {
    const range = parseRange(req.query);
    const granularity = ["hour", "day", "week", "month", "quarter", "year"].includes(req.query.granularity)
      ? req.query.granularity
      : "day";

    if (granularity === "hour") {
      const start = range.days > 14 ? new Date(range.end.getTime() - 14 * 86400_000) : range.start;
      return res.json({ success: true, data: { granularity, points: await hourlySeries(start, range.end) } });
    }

    await ensureDailySummaries(range.from, range.to);
    const today = istDateKey(new Date());
    if (range.to >= today) await computeDailySummary(today);

    const summaries = await AnalyticsDailySummary.find({ date: { $gte: range.from, $lte: range.to } }).sort({ date: 1 }).lean();
    const byDate = new Map(summaries.map((s) => [s.date, s]));
    const buckets = new Map();

    for (let key = range.from; key <= range.to; key = addDays(key, 1)) {
      const s = byDate.get(key) || {};
      const b = bucketKey(key, granularity);
      if (!buckets.has(b)) {
        buckets.set(b, { key: b, users: 0, newUsers: 0, sessions: 0, engagedSessions: 0, pageViews: 0, engagementSec: 0, conversions: 0 });
      }
      const row = buckets.get(b);
      row.users += s.users || 0;
      row.newUsers += s.newUsers || 0;
      row.sessions += s.sessions || 0;
      row.engagedSessions += s.engagedSessions || 0;
      row.pageViews += s.pageViews || 0;
      row.engagementSec += Math.round((s.engagementMs || 0) / 1000);
      row.conversions += s.conversions || 0;
    }

    // Unique users per week/month/quarter/year (raw data, falls back to daily sum).
    if (granularity !== "day") {
      const unique = await usersByBucket(range.start, range.end, granularity);
      for (const row of buckets.values()) if (unique.has(row.key)) row.users = unique.get(row.key);
    }

    const points = [...buckets.values()].map((row, i, all) => ({
      ...row,
      returningUsers: Math.max(row.users - row.newUsers, 0),
      engagementRate: rate(row.engagedSessions, row.sessions),
      growth: i ? pctChange(row.users, all[i - 1].users) : null,
    }));
    res.json({ success: true, data: { granularity, points } });
  } catch (error) {
    fail(res, error, "time series");
  }
};

/* ---------------- REAL TIME ---------------- */
export const getRealtime = async (req, res) => {
  try {
    const settings = await getAnalyticsSettings();
    const now = Date.now();
    const since30 = new Date(now - 30 * 60 * 1000);
    const activeSince = new Date(now - settings.activeWindowSeconds * 1000);

    const [activeSessions, recentSessions, perMinute, recentViews, recentEvents] = await Promise.all([
      AnalyticsSession.find({ lastSeenAt: { $gte: activeSince } })
        .sort({ lastSeenAt: -1 })
        .limit(100)
        .select("sessionId visitorId startedAt lastSeenAt currentPage currentTitle currentPageSince currentDepartment device browser os country channel source pageViews engagementMs")
        .lean(),
      AnalyticsSession.find({ lastSeenAt: { $gte: since30 } }).select("visitorId device country channel currentPage").lean(),
      AnalyticsPageView.aggregate([
        { $match: { ts: { $gte: since30 } } },
        { $group: { _id: { $dateToString: { format: "%H:%M", date: "$ts", timezone: TZ } }, views: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      AnalyticsPageView.find({ ts: { $gte: since30 } }).sort({ ts: -1 }).limit(40).select("path title ts sessionId department").lean(),
      AnalyticsEvent.find({ ts: { $gte: since30 } }).sort({ ts: -1 }).limit(40).select("name label path ts sessionId").lean(),
    ]);

    const countBy = (rows, field) => {
      const map = new Map();
      rows.forEach((r) => map.set(r[field] || "Unknown", (map.get(r[field] || "Unknown") || 0) + 1));
      return [...map].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
    };

    const shortId = (id) => `#${String(id).slice(-6).toUpperCase()}`;
    const feed = [
      ...recentViews.map((v) => ({ type: "page_view", ts: v.ts, path: v.path, title: v.title, session: shortId(v.sessionId), department: v.department })),
      ...recentEvents.map((e) => ({ type: "event", ts: e.ts, name: e.name, label: e.label, path: e.path, session: shortId(e.sessionId) })),
    ]
      .sort((a, b) => new Date(b.ts) - new Date(a.ts))
      .slice(0, 50);

    res.json({
      success: true,
      data: {
        serverTime: new Date(now),
        activeWindowSeconds: settings.activeWindowSeconds,
        activeNow: new Set(activeSessions.map((s) => s.visitorId)).size,
        last30Minutes: new Set(recentSessions.map((s) => s.visitorId)).size,
        sessions: activeSessions.map((s) => ({
          session: shortId(s.sessionId),
          visitor: shortId(s.visitorId),
          page: s.currentPage,
          title: s.currentTitle,
          department: s.currentDepartment,
          device: s.device,
          browser: s.browser,
          os: s.os,
          country: s.country,
          channel: s.channel,
          startedAt: s.startedAt,
          lastSeenAt: s.lastSeenAt,
          onPageSec: s.currentPageSince ? Math.max(0, Math.round((now - new Date(s.currentPageSince)) / 1000)) : 0,
          pageViews: s.pageViews,
          engagementSec: Math.round((s.engagementMs || 0) / 1000),
        })),
        activePages: countBy(activeSessions.map((s) => ({ page: s.currentPage })), "page"),
        activeDepartments: countBy(activeSessions.filter((s) => s.currentDepartment).map((s) => ({ d: s.currentDepartment })), "d"),
        devices30: countBy(recentSessions, "device"),
        countries30: countBy(recentSessions, "country"),
        channels30: countBy(recentSessions, "channel"),
        perMinute,
        feed,
      },
    });
  } catch (error) {
    fail(res, error, "real-time data");
  }
};

/* ---------------- PAGES ---------------- */
const pageRows = async (start, end, match = {}) => {
  const [views, landing] = await Promise.all([
    AnalyticsPageView.aggregate([
      { $match: { ts: { $gte: start, $lt: end }, ...match } },
      { $sort: { ts: 1 } },
      {
        $group: {
          _id: "$path",
          title: { $last: "$title" },
          department: { $last: "$department" },
          views: { $sum: 1 },
          visitors: { $addToSet: "$visitorId" },
          sessions: { $addToSet: "$sessionId" },
          engagementMs: { $sum: "$engagementMs" },
          entrances: { $sum: { $cond: ["$isEntrance", 1, 0] } },
          exits: { $sum: { $cond: ["$isExit", 1, 0] } },
        },
      },
      {
        $project: {
          title: 1, department: 1, views: 1, engagementMs: 1, entrances: 1, exits: 1,
          visitors: { $size: "$visitors" }, sessions: { $size: "$sessions" },
        },
      },
    ]),
    AnalyticsSession.aggregate([
      { $match: { startedAt: { $gte: start, $lt: end }, landingPage: { $ne: "" } } },
      { $group: { _id: "$landingPage", entrances: { $sum: 1 }, engaged: { $sum: { $cond: ["$isEngaged", 1, 0] } } } },
    ]),
  ]);
  const landingMap = new Map(landing.map((l) => [l._id, l]));
  return views.map((v) => {
    const l = landingMap.get(v._id);
    return {
      path: v._id,
      title: v.title || v._id,
      department: v.department || "",
      views: v.views,
      visitors: v.visitors,
      sessions: v.sessions,
      avgTimeOnPageSec: v.views ? Math.round(v.engagementMs / v.views / 1000) : 0,
      avgEngagementSec: v.visitors ? Math.round(v.engagementMs / v.visitors / 1000) : 0,
      entrances: v.entrances,
      exits: v.exits,
      exitRate: rate(v.exits, v.views),
      bounceRate: l?.entrances ? round1(100 - rate(l.engaged, l.entrances)) : null,
      engagementRate: l?.entrances ? rate(l.engaged, l.entrances) : null,
    };
  });
};

export const getPages = async (req, res) => {
  try {
    const range = parseRange(req.query);
    const match = { ...scopeFilter(req) };
    if (req.query.department) {
      const key = String(req.query.department).toUpperCase();
      if (Array.isArray(req.analyticsScope) && !req.analyticsScope.includes(key)) {
        return res.status(403).json({ success: false, message: "No access to this department." });
      }
      match.department = key;
    }
    let rows = await pageRows(range.start, range.end, match);
    const previous = await pageRows(range.compare.start, range.compare.end, match);
    const prevMap = new Map(previous.map((p) => [p.path, p.views]));
    rows = rows.map((r) => ({ ...r, previousViews: prevMap.get(r.path) || 0, change: pctChange(r.views, prevMap.get(r.path) || 0) }));

    const q = String(req.query.search || "").toLowerCase().trim();
    if (q) rows = rows.filter((r) => r.path.toLowerCase().includes(q) || r.title.toLowerCase().includes(q));

    const sortField = ["views", "visitors", "sessions", "avgTimeOnPageSec", "entrances", "exits", "exitRate", "bounceRate", "change"].includes(req.query.sort)
      ? req.query.sort
      : "views";
    const dir = req.query.order === "asc" ? 1 : -1;
    rows.sort((a, b) => ((a[sortField] ?? -1) - (b[sortField] ?? -1)) * dir);

    const limit = Math.min(Math.max(Number(req.query.limit) || 25, 5), 200);
    const page = Math.max(Number(req.query.page) || 1, 1);
    res.json({
      success: true,
      data: {
        total: rows.length,
        page,
        limit,
        rows: rows.slice((page - 1) * limit, page * limit),
        topLanding: [...rows].sort((a, b) => b.entrances - a.entrances).slice(0, 10),
        topExit: [...rows].sort((a, b) => b.exits - a.exits).slice(0, 10),
        leastVisited: [...rows].sort((a, b) => a.views - b.views).slice(0, 10),
      },
    });
  } catch (error) {
    fail(res, error, "pages");
  }
};

/* ---------------- DEPARTMENTS ---------------- */
const departmentRows = async (start, end, scope) => {
  const match = { ts: { $gte: start, $lt: end }, department: { $ne: "" } };
  if (Array.isArray(scope)) match.department = { $in: scope };
  return AnalyticsPageView.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$department",
        views: { $sum: 1 },
        visitors: { $addToSet: "$visitorId" },
        sessions: { $addToSet: "$sessionId" },
        engagementMs: { $sum: "$engagementMs" },
      },
    },
    { $project: { views: 1, engagementMs: 1, visitors: { $size: "$visitors" }, sessions: { $size: "$sessions" } } },
  ]);
};

export const getDepartments = async (req, res) => {
  try {
    const range = parseRange(req.query);
    const scope = req.analyticsScope;
    const [current, previous] = await Promise.all([
      departmentRows(range.start, range.end, scope),
      departmentRows(range.compare.start, range.compare.end, scope),
    ]);
    const prevMap = new Map(previous.map((p) => [p._id, p.views]));
    const totalViews = current.reduce((s, r) => s + r.views, 0);
    const allowed = Array.isArray(scope) ? DEPARTMENTS.filter((d) => scope.includes(d.key)) : DEPARTMENTS;

    const rows = allowed
      .map((d) => {
        const r = current.find((c) => c._id === d.key) || { views: 0, visitors: 0, sessions: 0, engagementMs: 0 };
        return {
          key: d.key,
          name: d.name,
          views: r.views,
          visitors: r.visitors,
          sessions: r.sessions,
          avgTimeSec: r.views ? Math.round(r.engagementMs / r.views / 1000) : 0,
          share: rate(r.views, totalViews),
          previousViews: prevMap.get(d.key) || 0,
          change: pctChange(r.views, prevMap.get(d.key) || 0),
        };
      })
      .sort((a, b) => b.views - a.views);

    const tabMatch = { ts: { $gte: range.start, $lt: range.end }, name: "department_tab", department: { $ne: "" } };
    if (Array.isArray(scope)) tabMatch.department = { $in: scope };
    const selected = req.query.department ? String(req.query.department).toUpperCase() : "";
    if (selected) {
      if (Array.isArray(scope) && !scope.includes(selected)) {
        return res.status(403).json({ success: false, message: "No access to this department." });
      }
      tabMatch.department = selected;
    }

    const [tabs, trend] = await Promise.all([
      AnalyticsEvent.aggregate([
        { $match: tabMatch },
        { $group: { _id: { d: "$department", t: "$label" }, clicks: { $sum: 1 }, users: { $addToSet: "$visitorId" } } },
        { $project: { _id: 0, department: "$_id.d", tab: "$_id.t", clicks: 1, users: { $size: "$users" } } },
        { $sort: { clicks: -1 } },
        { $limit: 30 },
      ]),
      selected
        ? AnalyticsPageView.aggregate([
            { $match: { ts: { $gte: range.start, $lt: range.end }, department: selected } },
            {
              $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$ts", timezone: TZ } },
                views: { $sum: 1 },
                visitors: { $addToSet: "$visitorId" },
              },
            },
            { $project: { _id: 0, date: "$_id", views: 1, visitors: { $size: "$visitors" } } },
            { $sort: { date: 1 } },
          ])
        : [],
    ]);

    res.json({ success: true, data: { rows, tabs, trend, selected } });
  } catch (error) {
    fail(res, error, "department analytics");
  }
};

/* ---------------- AUDIENCE / GEO ---------------- */
export const getAudience = async (req, res) => {
  try {
    const range = parseRange(req.query);
    const group = (field) => [
      { $group: { _id: `$${field}`, sessions: { $sum: 1 }, users: { $addToSet: "$visitorId" }, engaged: { $sum: { $cond: ["$isEngaged", 1, 0] } } } },
      { $project: { _id: 0, name: { $ifNull: ["$_id", "Unknown"] }, sessions: 1, users: { $size: "$users" }, engaged: 1 } },
      { $sort: { users: -1 } },
      { $limit: 50 },
    ];
    const [facet] = await AnalyticsSession.aggregate([
      { $match: { startedAt: { $gte: range.start, $lt: range.end } } },
      {
        $facet: {
          devices: group("device"),
          browsers: group("browser"),
          os: group("os"),
          countries: group("country"),
          regions: group("region"),
          languages: group("language"),
          visitorType: [
            { $group: { _id: "$isNewVisitor", sessions: { $sum: 1 }, users: { $addToSet: "$visitorId" } } },
            { $project: { _id: 0, name: { $cond: ["$_id", "New", "Returning"] }, sessions: 1, users: { $size: "$users" } } },
          ],
        },
      },
    ]);
    const totalUsers = (facet.devices || []).reduce((s, r) => s + r.users, 0);
    const withShare = (rows) => rows.map((r) => ({ ...r, share: rate(r.users, totalUsers), engagementRate: rate(r.engaged || 0, r.sessions) }));
    res.json({
      success: true,
      data: {
        devices: withShare(facet.devices),
        browsers: withShare(facet.browsers),
        os: withShare(facet.os),
        countries: withShare(facet.countries),
        regions: withShare(facet.regions.filter((r) => r.name)),
        languages: withShare(facet.languages.filter((r) => r.name)),
        visitorType: withShare(facet.visitorType),
        locationNote:
          "Country is approximate: taken from a CDN country header when available, otherwise from the browser time zone. State and city need a GeoIP database or GA4.",
      },
    });
  } catch (error) {
    fail(res, error, "audience");
  }
};

/* ---------------- ENGAGEMENT ---------------- */
export const getEngagement = async (req, res) => {
  try {
    const range = parseRange(req.query);
    const match = { startedAt: { $gte: range.start, $lt: range.end } };
    const [kpis, durations, depth, scroll] = await Promise.all([
      sessionKpis(range.start, range.end),
      AnalyticsSession.aggregate([
        { $match: match },
        {
          $bucket: {
            groupBy: "$engagementMs",
            boundaries: [0, 10_000, 30_000, 60_000, 180_000, 600_000, 1_800_000],
            default: "30m+",
            output: { sessions: { $sum: 1 } },
          },
        },
      ]),
      AnalyticsSession.aggregate([
        { $match: match },
        { $bucket: { groupBy: "$pageViews", boundaries: [0, 1, 2, 3, 6, 11], default: "11+", output: { sessions: { $sum: 1 } } } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { ts: { $gte: range.start, $lt: range.end }, name: "scroll_depth" } },
        { $group: { _id: "$params.percent", count: { $sum: 1 } } },
      ]),
    ]);
    const durationLabels = { 0: "0-10s", 10000: "10-30s", 30000: "30-60s", 60000: "1-3m", 180000: "3-10m", 600000: "10-30m", "30m+": "30m+" };
    const depthLabels = { 0: "0", 1: "1", 2: "2", 3: "3-5", 6: "6-10", "11+": "11+" };
    res.json({
      success: true,
      data: {
        kpis,
        durationBuckets: durations.map((d) => ({ name: durationLabels[d._id] || String(d._id), sessions: d.sessions })),
        pagesPerSession: depth.filter((d) => d._id !== 0).map((d) => ({ name: depthLabels[d._id] || String(d._id), sessions: d.sessions })),
        scrollDepth: ["25", "50", "75", "90", "100"].map((p) => ({ name: `${p}%`, count: scroll.find((s) => String(s._id) === p)?.count || 0 })),
      },
    });
  } catch (error) {
    fail(res, error, "engagement");
  }
};

/* ---------------- ACQUISITION ---------------- */
export const getAcquisition = async (req, res) => {
  try {
    const range = parseRange(req.query);
    const grp = (id) => [
      {
        $group: {
          _id: id,
          sessions: { $sum: 1 },
          users: { $addToSet: "$visitorId" },
          engaged: { $sum: { $cond: ["$isEngaged", 1, 0] } },
          conversions: { $sum: "$conversions" },
          engagementMs: { $sum: "$engagementMs" },
        },
      },
      { $project: { sessions: 1, engaged: 1, conversions: 1, engagementMs: 1, users: { $size: "$users" } } },
      { $sort: { sessions: -1 } },
      { $limit: 100 },
    ];
    const [facet] = await AnalyticsSession.aggregate([
      { $match: { startedAt: { $gte: range.start, $lt: range.end } } },
      {
        $facet: {
          channels: grp("$channel"),
          sourceMedium: grp({ source: "$source", medium: "$medium" }),
          campaigns: [{ $match: { campaign: { $ne: "" } } }, ...grp({ campaign: "$campaign", source: "$source", medium: "$medium", term: "$term", content: "$content" })],
          referrers: [{ $match: { referrerHost: { $ne: "" } } }, ...grp("$referrerHost")],
        },
      },
    ]);
    const shape = (r) => ({
      ...(typeof r._id === "object" && r._id ? r._id : { name: r._id || "(not set)" }),
      sessions: r.sessions,
      users: r.users,
      engagementRate: rate(r.engaged, r.sessions),
      avgEngagementSec: r.sessions ? Math.round(r.engagementMs / r.sessions / 1000) : 0,
      conversions: r.conversions,
    });
    res.json({
      success: true,
      data: {
        channels: facet.channels.map(shape),
        sourceMedium: facet.sourceMedium.map(shape),
        campaigns: facet.campaigns.map(shape),
        referrers: facet.referrers.map(shape),
      },
    });
  } catch (error) {
    fail(res, error, "traffic acquisition");
  }
};

/* ---------------- EVENTS ---------------- */
export const getEvents = async (req, res) => {
  try {
    const range = parseRange(req.query);
    const match = { ts: { $gte: range.start, $lt: range.end } };
    const settings = await getAnalyticsSettings();
    const names = await AnalyticsEvent.aggregate([
      { $match: match },
      { $group: { _id: "$name", count: { $sum: 1 }, users: { $addToSet: "$visitorId" } } },
      { $project: { _id: 0, name: "$_id", count: 1, users: { $size: "$users" } } },
      { $sort: { count: -1 } },
    ]);
    const top = names.slice(0, 6).map((n) => n.name);
    const selected = req.query.name ? String(req.query.name) : "";
    const [trend, labels, recent] = await Promise.all([
      AnalyticsEvent.aggregate([
        { $match: { ...match, name: { $in: selected ? [selected] : top } } },
        { $group: { _id: { d: { $dateToString: { format: "%Y-%m-%d", date: "$ts", timezone: TZ } }, n: "$name" }, count: { $sum: 1 } } },
        { $project: { _id: 0, date: "$_id.d", name: "$_id.n", count: 1 } },
        { $sort: { date: 1 } },
      ]),
      selected
        ? AnalyticsEvent.aggregate([
            { $match: { ...match, name: selected } },
            { $group: { _id: "$label", count: { $sum: 1 }, users: { $addToSet: "$visitorId" } } },
            { $project: { _id: 0, label: { $ifNull: ["$_id", ""] }, count: 1, users: { $size: "$users" } } },
            { $sort: { count: -1 } },
            { $limit: 50 },
          ])
        : [],
      AnalyticsEvent.find(selected ? { ...match, name: selected } : match)
        .sort({ ts: -1 })
        .limit(50)
        .select("name label path ts department")
        .lean(),
    ]);
    const conv = new Set(settings.conversionEvents || []);
    res.json({
      success: true,
      data: { names: names.map((n) => ({ ...n, isConversion: conv.has(n.name) })), trend, labels, recent, selected },
    });
  } catch (error) {
    fail(res, error, "events");
  }
};

/* ---------------- CONVERSIONS ---------------- */
export const getConversions = async (req, res) => {
  try {
    const range = parseRange(req.query);
    const settings = await getAnalyticsSettings();
    const names = settings.conversionEvents || [];
    const match = { ts: { $gte: range.start, $lt: range.end }, name: { $in: names } };

    const [byName, trend, joined, sessionsTotal] = await Promise.all([
      AnalyticsEvent.aggregate([
        { $match: match },
        { $group: { _id: "$name", count: { $sum: 1 }, users: { $addToSet: "$visitorId" } } },
        { $project: { _id: 0, name: "$_id", count: 1, users: { $size: "$users" } } },
        { $sort: { count: -1 } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: match },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$ts", timezone: TZ } }, count: { $sum: 1 } } },
        { $project: { _id: 0, date: "$_id", count: 1 } },
        { $sort: { date: 1 } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: match },
        { $lookup: { from: "analyticssessions", localField: "sessionId", foreignField: "sessionId", as: "s" } },
        { $unwind: "$s" },
        {
          $facet: {
            channel: [{ $group: { _id: "$s.channel", count: { $sum: 1 } } }, { $sort: { count: -1 } }],
            source: [{ $group: { _id: { $concat: ["$s.source", " / ", "$s.medium"] }, count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 20 }],
            landing: [{ $group: { _id: "$s.landingPage", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 20 }],
            device: [{ $group: { _id: "$s.device", count: { $sum: 1 } } }, { $sort: { count: -1 } }],
            sessions: [{ $group: { _id: "$sessionId" } }, { $count: "n" }],
          },
        },
      ]),
      AnalyticsSession.countDocuments({ startedAt: { $gte: range.start, $lt: range.end } }),
    ]);

    const f = joined[0] || {};
    const named = (rows = []) => rows.map((r) => ({ name: r._id || "(not set)", count: r.count }));
    const total = byName.reduce((s, r) => s + r.count, 0);
    const convertingSessions = f.sessions?.[0]?.n || 0;
    res.json({
      success: true,
      data: {
        conversionEvents: names,
        total,
        conversionRate: rate(convertingSessions, sessionsTotal),
        byName,
        trend,
        byChannel: named(f.channel),
        bySource: named(f.source),
        byLanding: named(f.landing),
        byDevice: named(f.device),
      },
    });
  } catch (error) {
    fail(res, error, "conversions");
  }
};

/* ---------------- INSIGHTS (data-driven, no invented numbers) ---------------- */
export const getInsights = async (req, res) => {
  try {
    const range = parseRange(req.query);
    const [cur, prev, pagesNow, pagesPrev, depts, channels] = await Promise.all([
      sessionKpis(range.start, range.end),
      sessionKpis(range.compare.start, range.compare.end),
      pageRows(range.start, range.end),
      pageRows(range.compare.start, range.compare.end),
      departmentRows(range.start, range.end),
      AnalyticsSession.aggregate([
        { $match: { startedAt: { $gte: range.start, $lt: range.end } } },
        { $group: { _id: "$channel", sessions: { $sum: 1 } } },
        { $sort: { sessions: -1 } },
      ]),
    ]);

    const insights = [];
    const add = (category, severity, title, text) => insights.push({ category, severity, title, text });
    const fmtPct = (v) => (v === null ? "new" : `${v > 0 ? "+" : ""}${v}%`);
    const period = `${range.from} to ${range.to}`;

    if (!cur.totalSessions) {
      return res.json({
        success: true,
        data: { period, insights: [{ category: "Data", severity: "info", title: "Not enough data yet", text: "No tracked sessions in the selected period. Insights appear once visitors are recorded." }] },
      });
    }

    const userChange = pctChange(cur.totalUsers, prev.totalUsers);
    add("Traffic", userChange === null || userChange >= 0 ? "positive" : "warning", "Traffic compared with the previous period",
      `${cur.totalUsers} users and ${cur.totalSessions} sessions (${fmtPct(userChange)} users, ${fmtPct(pctChange(cur.totalSessions, prev.totalSessions))} sessions vs ${range.compare.from} to ${range.compare.to}). Page views: ${cur.totalPageViews} (${fmtPct(pctChange(cur.totalPageViews, prev.totalPageViews))}).`);

    const engDiff = round1(cur.engagementRate - prev.engagementRate);
    add("Engagement", engDiff >= 0 ? "positive" : "warning", "Engagement trend",
      `Engagement rate is ${cur.engagementRate}% (${engDiff >= 0 ? "+" : ""}${engDiff} points). Average engagement time per user is ${cur.avgEngagementTimeSec}s and visitors view ${cur.pagesPerSession} pages per session.`);

    const topDept = [...depts].sort((a, b) => b.views - a.views)[0];
    if (topDept) {
      add("Departments", "info", "Most visited department",
        `${departmentName(topDept._id)} received the most department traffic: ${topDept.views} page views from ${topDept.visitors} visitors.`);
    }

    const topPages = [...pagesNow].sort((a, b) => b.views - a.views).slice(0, 3);
    if (topPages.length) {
      add("Pages", "info", "Most popular pages", topPages.map((p) => `${p.title} (${p.path}) – ${p.views} views`).join("; ") + ".");
    }

    const prevMap = new Map(pagesPrev.map((p) => [p.path, p.views]));
    const declining = pagesNow
      .map((p) => ({ ...p, before: prevMap.get(p.path) || 0 }))
      .filter((p) => p.before >= 10 && p.views < p.before * 0.7)
      .sort((a, b) => b.before - b.views - (a.before - a.views))
      .slice(0, 3);
    pagesPrev
      .filter((p) => p.views >= 10 && !pagesNow.find((n) => n.path === p.path))
      .slice(0, 2)
      .forEach((p) => declining.push({ ...p, before: p.views, views: 0 }));
    if (declining.length) {
      add("Pages", "warning", "Pages with falling traffic",
        declining.map((p) => `${p.path}: ${p.before} → ${p.views} views`).join("; ") + ". Check links to these pages and whether their content is current.");
    }

    if (channels[0]) {
      add("Acquisition", "info", "Top traffic source",
        `${channels[0]._id} brought ${channels[0].sessions} of ${cur.totalSessions} sessions (${rate(channels[0].sessions, cur.totalSessions)}%).`);
    }

    const highExit = pagesNow.filter((p) => p.views >= 20 && p.exitRate >= 60).sort((a, b) => b.exitRate - a.exitRate).slice(0, 3);
    if (highExit.length) {
      add("Pages", "warning", "High exit rate",
        highExit.map((p) => `${p.path} (${p.exitRate}% of views end the visit)`).join("; ") + ". Add clear next steps such as related links, admission enquiry or contact buttons.");
    }

    const weak = pagesNow.filter((p) => p.views >= 20 && p.avgTimeOnPageSec < 5).slice(0, 3);
    if (weak.length) {
      add("Pages", "warning", "Pages that need improvement",
        weak.map((p) => `${p.path} (${p.avgTimeOnPageSec}s average time on page)`).join("; ") + ". Visitors leave quickly – review content, load speed and mobile layout.");
    }

    if (cur.conversions) {
      add("Conversions", "positive", "Conversions", `${cur.conversions} conversions, ${cur.conversionRate}% of sessions converted.`);
    }

    res.json({ success: true, data: { period, insights } });
  } catch (error) {
    fail(res, error, "insights");
  }
};

/* ---------------- SETTINGS ---------------- */
export const getSettings = async (req, res) => {
  try {
    const s = await getAnalyticsSettings(true);
    res.json({ success: true, data: s });
  } catch (error) {
    fail(res, error, "settings");
  }
};

export const updateSettings = async (req, res) => {
  try {
    const b = req.body || {};
    const num = (v, min, max, def) => Math.min(Math.max(Number(v) || def, min), max);
    const list = (v) =>
      (Array.isArray(v) ? v : String(v || "").split(","))
        .map((x) => String(x).trim())
        .filter(Boolean)
        .slice(0, 50);
    const current = await getAnalyticsSettings(true);

    const update = {
      trackingEnabled: b.trackingEnabled !== undefined ? Boolean(b.trackingEnabled) : current.trackingEnabled,
      heartbeatSeconds: num(b.heartbeatSeconds, 5, 120, current.heartbeatSeconds),
      activeWindowSeconds: num(b.activeWindowSeconds, 15, 600, current.activeWindowSeconds),
      sessionTimeoutMinutes: num(b.sessionTimeoutMinutes, 5, 240, current.sessionTimeoutMinutes),
      requireConsent: b.requireConsent !== undefined ? Boolean(b.requireConsent) : current.requireConsent,
      respectDoNotTrack: b.respectDoNotTrack !== undefined ? Boolean(b.respectDoNotTrack) : current.respectDoNotTrack,
      conversionEvents: b.conversionEvents !== undefined
        ? list(b.conversionEvents).filter((n) => /^[a-z][a-z0-9_]{1,39}$/.test(n))
        : current.conversionEvents,
      excludedPaths: b.excludedPaths !== undefined
        ? [...new Set(["/imsec-control-center", ...list(b.excludedPaths).filter((p) => p.startsWith("/"))])]
        : current.excludedPaths,
    };

    if (b.ga4 && typeof b.ga4 === "object") {
      const propertyId = String(b.ga4.propertyId || "").trim();
      const measurementId = String(b.ga4.measurementId || "").trim().toUpperCase();
      if (propertyId && !/^\d{5,15}$/.test(propertyId)) {
        return res.status(400).json({ success: false, message: "GA4 Property ID must be numeric (e.g. 412345678)." });
      }
      if (measurementId && !/^G-[A-Z0-9]{4,20}$/.test(measurementId)) {
        return res.status(400).json({ success: false, message: "Measurement ID must look like G-XXXXXXXXXX." });
      }
      update["ga4.enabled"] = Boolean(b.ga4.enabled);
      update["ga4.propertyId"] = propertyId;
      update["ga4.measurementId"] = measurementId;
    }

    await AnalyticsSettings.updateOne({ key: "default" }, { $set: update }, { upsert: true });
    clearAnalyticsSettingsCache();
    res.json({ success: true, message: "Analytics settings saved.", data: await getAnalyticsSettings(true) });
  } catch (error) {
    fail(res, error, "settings");
  }
};

/* ---------------- EXPORT (CSV / XLSX) ---------------- */
const REPORTS = {
  overview: async (range) => {
    const [c, p] = await Promise.all([sessionKpis(range.start, range.end), sessionKpis(range.compare.start, range.compare.end)]);
    return [["Metric", "Current", "Previous", "Change %"], ...Object.keys(c).map((k) => [k, c[k], p[k], pctChange(c[k], p[k]) ?? "new"])];
  },
  timeseries: async (range) => {
    await ensureDailySummaries(range.from, range.to);
    const rows = await AnalyticsDailySummary.find({ date: { $gte: range.from, $lte: range.to } }).sort({ date: 1 }).lean();
    return [
      ["Date", "Users", "New users", "Returning users", "Sessions", "Engaged sessions", "Page views", "Engagement (s)", "Conversions"],
      ...rows.map((r) => [r.date, r.users, r.newUsers, r.returningUsers, r.sessions, r.engagedSessions, r.pageViews, Math.round(r.engagementMs / 1000), r.conversions]),
    ];
  },
  pages: async (range, scope) => {
    const rows = await pageRows(range.start, range.end, Array.isArray(scope) ? { department: { $in: scope } } : {});
    rows.sort((a, b) => b.views - a.views);
    return [
      ["Page title", "URL", "Department", "Views", "Visitors", "Sessions", "Avg time on page (s)", "Entrances", "Exits", "Exit rate %", "Bounce rate %", "Engagement rate %"],
      ...rows.map((r) => [r.title, r.path, r.department, r.views, r.visitors, r.sessions, r.avgTimeOnPageSec, r.entrances, r.exits, r.exitRate, r.bounceRate ?? "", r.engagementRate ?? ""]),
    ];
  },
  departments: async (range, scope) => {
    const rows = await departmentRows(range.start, range.end, scope);
    return [["Department", "Views", "Visitors", "Sessions", "Avg time (s)"], ...rows.sort((a, b) => b.views - a.views).map((r) => [departmentName(r._id), r.views, r.visitors, r.sessions, r.views ? Math.round(r.engagementMs / r.views / 1000) : 0])];
  },
  acquisition: async (range) => {
    const rows = await AnalyticsSession.aggregate([
      { $match: { startedAt: { $gte: range.start, $lt: range.end } } },
      { $group: { _id: { c: "$channel", s: "$source", m: "$medium", cp: "$campaign" }, sessions: { $sum: 1 }, users: { $addToSet: "$visitorId" }, engaged: { $sum: { $cond: ["$isEngaged", 1, 0] } }, conversions: { $sum: "$conversions" } } },
      { $sort: { sessions: -1 } },
    ]);
    return [["Channel", "Source", "Medium", "Campaign", "Sessions", "Users", "Engagement rate %", "Conversions"], ...rows.map((r) => [r._id.c, r._id.s, r._id.m, r._id.cp, r.sessions, r.users.length, rate(r.engaged, r.sessions), r.conversions])];
  },
  events: async (range) => {
    const rows = await AnalyticsEvent.aggregate([
      { $match: { ts: { $gte: range.start, $lt: range.end } } },
      { $group: { _id: { n: "$name", l: "$label" }, count: { $sum: 1 }, users: { $addToSet: "$visitorId" } } },
      { $sort: { count: -1 } },
      { $limit: 5000 },
    ]);
    return [["Event", "Label", "Count", "Unique users"], ...rows.map((r) => [r._id.n, r._id.l, r.count, r.users.length])];
  },
  conversions: async (range) => {
    const settings = await getAnalyticsSettings();
    const rows = await AnalyticsEvent.aggregate([
      { $match: { ts: { $gte: range.start, $lt: range.end }, name: { $in: settings.conversionEvents || [] } } },
      { $lookup: { from: "analyticssessions", localField: "sessionId", foreignField: "sessionId", as: "s" } },
      { $unwind: { path: "$s", preserveNullAndEmptyArrays: true } },
      { $group: { _id: { n: "$name", c: "$s.channel", l: "$s.landingPage", d: "$s.device" }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    return [["Conversion event", "Channel", "Landing page", "Device", "Count"], ...rows.map((r) => [r._id.n, r._id.c || "", r._id.l || "", r._id.d || "", r.count])];
  },
  audience: async (range) => {
    const rows = await AnalyticsSession.aggregate([
      { $match: { startedAt: { $gte: range.start, $lt: range.end } } },
      { $group: { _id: { c: "$country", d: "$device", b: "$browser", o: "$os" }, sessions: { $sum: 1 }, users: { $addToSet: "$visitorId" } } },
      { $sort: { sessions: -1 } },
    ]);
    return [["Country (approx.)", "Device", "Browser", "OS", "Sessions", "Users"], ...rows.map((r) => [r._id.c, r._id.d, r._id.b, r._id.o, r.sessions, r.users.length])];
  },
};

export const exportReport = async (req, res) => {
  try {
    const report = String(req.query.report || "overview");
    const format = req.query.format === "xlsx" ? "xlsx" : "csv";
    if (!REPORTS[report]) return res.status(400).json({ success: false, message: "Unknown report." });
    if (Array.isArray(req.analyticsScope) && !["pages", "departments"].includes(report)) {
      return res.status(403).json({ success: false, message: "Only department reports are available for your account." });
    }

    const range = parseRange(req.query);
    const body = await REPORTS[report](range, req.analyticsScope);
    const title = `${report.charAt(0).toUpperCase()}${report.slice(1)} report`;
    const sheetRows = [
      ["IMS Engineering College, Ghaziabad – Website Analytics"],
      [title],
      [`Date range: ${range.from} to ${range.to} (Asia/Kolkata)`],
      [`Generated: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`],
      ["Source: IMSEC first-party analytics (not GA4)"],
      [],
      ...body,
    ];
    const sheet = XLSX.utils.aoa_to_sheet(sheetRows);
    const file = `imsec-analytics-${report}-${range.from}_to_${range.to}`;

    if (format === "csv") {
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${file}.csv"`);
      return res.send(`﻿${XLSX.utils.sheet_to_csv(sheet)}`);
    }
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, report.slice(0, 31));
    const buffer = XLSX.write(book, { type: "buffer", bookType: "xlsx" });
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename="${file}.xlsx"`);
    return res.send(buffer);
  } catch (error) {
    fail(res, error, "export");
  }
};

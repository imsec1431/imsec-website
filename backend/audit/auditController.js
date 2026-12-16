import mongoose from "mongoose";
import XLSX from "xlsx";
import {
  AuditActivityLog,
  AuditLoginLog,
  AuditSecurityLog,
  AuditSession,
  AuditSettings,
  clearAuditSettingsCache,
  getAuditSettings,
} from "./auditModels.js";
import { forceEndSessions, getAuditContext, invalidateAuditSession } from "./auditContext.js";
import { parseRange } from "../utils/analytics/analyticsHelpers.js";

/* =========================================================
   SUB-ADMIN AUDIT – API
   Super Admin only (except heartbeat / logout, which act on
   the caller's own audited session and record nothing for
   anyone else – including the Super Admin).
========================================================= */

const TZ = "+05:30";
const Admin = () => mongoose.model("Admin");
const fail = (res, error, label) => {
  console.error(`Audit ${label} error:`, error);
  return res.status(500).json({ success: false, message: `Failed to load ${label}.` });
};
const isId = (v) => mongoose.Types.ObjectId.isValid(String(v || ""));
const escapeRe = (v) => String(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const page = (q) => {
  const limit = Math.min(Math.max(Number(q.limit) || 25, 5), 200);
  const p = Math.max(Number(q.page) || 1, 1);
  return { limit, page: p, skip: (p - 1) * limit };
};

/* Common filters from the query string. */
const filters = (q, dateField = "ts") => {
  const range = parseRange(q);
  const match = { [dateField]: { $gte: range.start, $lt: range.end } };
  if (isId(q.adminId)) match.adminId = new mongoose.Types.ObjectId(String(q.adminId));
  if (q.department) match.department = { $regex: escapeRe(q.department), $options: "i" };
  if (q.search) {
    const re = { $regex: escapeRe(String(q.search).slice(0, 80)), $options: "i" };
    match.$or = [{ name: re }, { email: re }];
  }
  return { range, match };
};

/* ---------------- HEARTBEAT (audited sub-admins only) ---------------- */
export const heartbeat = async (req, res) => {
  const ctx = req.auditContext || getAuditContext();
  if (!ctx) return res.status(204).end(); // not audited (e.g. Super Admin): nothing stored
  try {
    const settings = await getAuditSettings();
    const now = new Date();
    const path = String(req.body?.path || "").replace(/[^\w\-/]/g, "").slice(0, 150);
    const session = await AuditSession.findOne({ sessionId: ctx.sessionId }).select("lastHeartbeatAt status expiresAt").lean();
    if (!session) return res.status(204).end();
    const gap = session.lastHeartbeatAt ? (now - new Date(session.lastHeartbeatAt)) / 1000 : 0;
    const add = Math.min(Math.max(gap, 0), settings.heartbeatSeconds * 2);
    const update = {
      $set: {
        lastHeartbeatAt: now,
        lastActivityAt: now,
        currentPath: path,
        currentModule: path.replace(/^\/imsec-control-center\/?/, "").split("/")[0].replace(/-/g, " ") || "dashboard",
      },
      $inc: { activeSeconds: Math.round(add) },
    };
    // A session that timed out (idle / closed tab) resumes while its token is still valid.
    if (session.status === "timed_out" && new Date(session.expiresAt) > now) {
      update.$set.status = "active";
      update.$set.endReason = "";
      update.$unset = { endedAt: "" };
      update.$inc.resumedCount = 1;
    }
    await AuditSession.updateOne({ sessionId: ctx.sessionId }, update);
    invalidateAuditSession(ctx.sessionId);
    return res.json({ success: true, heartbeatSeconds: settings.heartbeatSeconds });
  } catch (error) {
    return fail(res, error, "heartbeat");
  }
};

/* ---------------- LOGOUT (manual) ---------------- */
export const logout = async (req, res) => {
  const ctx = req.auditContext || getAuditContext();
  try {
    if (ctx) {
      await AuditSession.updateOne(
        { sessionId: ctx.sessionId, status: { $in: ["active", "timed_out"] } },
        { $set: { status: "logged_out", endReason: "manual_logout", endedAt: new Date() } },
      );
      invalidateAuditSession(ctx.sessionId);
    }
    return res.json({ success: true, message: "Logged out." });
  } catch (error) {
    return fail(res, error, "logout");
  }
};

/* ---------------- SESSION HELPERS ---------------- */
const durationExpr = {
  $divide: [{ $subtract: [{ $ifNull: ["$endedAt", "$$NOW"] }, "$loginAt"] }, 1000],
};

const sessionRow = (s) => ({
  ...s,
  durationSec: Math.max(0, Math.round(((s.endedAt ? new Date(s.endedAt) : new Date()) - new Date(s.loginAt)) / 1000)),
});

/* ---------------- OVERVIEW ---------------- */
export const overview = async (req, res) => {
  try {
    const settings = await getAuditSettings();
    const { range, match } = filters(req.query);
    const sessMatch = { ...match, loginAt: match.ts };
    delete sessMatch.ts;
    const today = parseRange({ from: range.to, to: range.to });
    const todayIst = parseRange({});
    const todayStart = parseRange({ from: todayIst.to, to: todayIst.to });
    const activeSince = new Date(Date.now() - Math.max(settings.heartbeatSeconds * 3, 60) * 1000);
    const deptFilter = req.query.department ? { department: match.department } : {};

    const [
      totalSubAdmins,
      activeNow,
      todaysLogins,
      todaysLogouts,
      sessionsAgg,
      passwordChanges,
      failedLogins,
      securityEvents,
      activitiesToday,
      loginsByDay,
      activityByDay,
      byModule,
      topAdmins,
    ] = await Promise.all([
      Admin().countDocuments({ role: { $in: settings.auditedRoles } }),
      AuditSession.countDocuments({ ...deptFilter, status: "active", lastActivityAt: { $gte: activeSince } }),
      AuditLoginLog.countDocuments({ ...deptFilter, success: true, ts: { $gte: todayStart.start, $lt: todayStart.end } }),
      AuditSession.countDocuments({ ...deptFilter, endedAt: { $gte: todayStart.start, $lt: todayStart.end } }),
      AuditSession.aggregate([
        { $match: sessMatch },
        { $group: { _id: null, sessions: { $sum: 1 }, totalSec: { $sum: durationExpr }, activeSec: { $sum: "$activeSeconds" } } },
      ]),
      AuditSecurityLog.countDocuments({ ...match, category: "password" }),
      AuditLoginLog.countDocuments({ ...match, success: false }),
      AuditSecurityLog.countDocuments({ ...match, category: "security" }),
      AuditActivityLog.countDocuments({ ...deptFilter, ts: { $gte: todayStart.start, $lt: todayStart.end } }),
      AuditLoginLog.aggregate([
        { $match: match },
        { $group: { _id: { d: { $dateToString: { format: "%Y-%m-%d", date: "$ts", timezone: TZ } }, s: "$success" }, n: { $sum: 1 } } },
      ]),
      AuditActivityLog.aggregate([
        { $match: match },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$ts", timezone: TZ } }, n: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      AuditActivityLog.aggregate([
        { $match: { ...match, action: { $in: ["created", "updated", "deleted", "file_uploaded"] } } },
        { $group: { _id: "$module", n: { $sum: 1 } } },
        { $sort: { n: -1 } },
        { $limit: 12 },
      ]),
      AuditActivityLog.aggregate([
        { $match: match },
        { $group: { _id: "$adminId", name: { $last: "$name" }, department: { $last: "$department" }, n: { $sum: 1 } } },
        { $sort: { n: -1 } },
        { $limit: 10 },
      ]),
    ]);

    const s = sessionsAgg[0] || { sessions: 0, totalSec: 0, activeSec: 0 };
    const days = [...new Set(loginsByDay.map((r) => r._id.d))].sort();
    res.json({
      success: true,
      data: {
        range: { from: range.from, to: range.to },
        today: today.from,
        kpis: {
          totalSubAdmins,
          activeNow,
          todaysLogins,
          todaysLogouts,
          totalSessions: s.sessions,
          avgSessionSec: s.sessions ? Math.round(s.totalSec / s.sessions) : 0,
          avgActiveSec: s.sessions ? Math.round(s.activeSec / s.sessions) : 0,
          passwordChanges,
          failedLogins,
          securityEvents,
          activitiesToday,
        },
        loginsByDay: days.map((d) => ({
          date: d,
          success: loginsByDay.find((r) => r._id.d === d && r._id.s)?.n || 0,
          failed: loginsByDay.find((r) => r._id.d === d && !r._id.s)?.n || 0,
        })),
        activityByDay: activityByDay.map((r) => ({ date: r._id, count: r.n })),
        byModule: byModule.map((r) => ({ name: r._id || "(other)", count: r.n })),
        topAdmins: topAdmins.map((r) => ({ adminId: r._id, name: r.name, department: r.department, count: r.n })),
      },
    });
  } catch (error) {
    fail(res, error, "overview");
  }
};

/* ---------------- REAL TIME ---------------- */
export const realtime = async (req, res) => {
  try {
    const settings = await getAuditSettings();
    const since = new Date(Date.now() - Math.max(settings.heartbeatSeconds * 3, 60) * 1000);
    const [sessions, feed] = await Promise.all([
      AuditSession.find({ status: "active", lastActivityAt: { $gte: since } }).sort({ lastActivityAt: -1 }).limit(100).lean(),
      AuditActivityLog.find({ ts: { $gte: new Date(Date.now() - 60 * 60 * 1000) } })
        .sort({ ts: -1 })
        .limit(40)
        .select("name department module action recordLabel route status ts")
        .lean(),
    ]);
    res.json({
      success: true,
      data: {
        serverTime: new Date(),
        activeWindowSeconds: Math.max(settings.heartbeatSeconds * 3, 60),
        sessions: sessions.map(sessionRow),
        feed,
      },
    });
  } catch (error) {
    fail(res, error, "real-time activity");
  }
};

/* ---------------- LISTS ---------------- */
export const logins = async (req, res) => {
  try {
    const { match } = filters(req.query);
    if (req.query.status === "success") match.success = true;
    if (req.query.status === "failed") match.success = false;
    if (req.query.device) match.device = req.query.device;
    if (req.query.browser) match.browser = req.query.browser;
    const p = page(req.query);
    const [rows, total] = await Promise.all([
      AuditLoginLog.find(match).sort({ ts: req.query.order === "asc" ? 1 : -1 }).skip(p.skip).limit(p.limit).lean(),
      AuditLoginLog.countDocuments(match),
    ]);
    // Attach the matching session (logout time / duration).
    const sessions = await AuditSession.find({ sessionId: { $in: rows.map((r) => r.sessionId).filter(Boolean) } })
      .select("sessionId status endReason endedAt loginAt activeSeconds")
      .lean();
    const map = new Map(sessions.map((s) => [s.sessionId, sessionRow(s)]));
    res.json({ success: true, data: { total, ...p, rows: rows.map((r) => ({ ...r, session: map.get(r.sessionId) || null })) } });
  } catch (error) {
    fail(res, error, "login history");
  }
};

export const sessions = async (req, res) => {
  try {
    const { match } = filters(req.query);
    match.loginAt = match.ts;
    delete match.ts;
    if (req.query.status) match.status = String(req.query.status);
    if (req.query.device) match.device = req.query.device;
    if (req.query.browser) match.browser = req.query.browser;
    const p = page(req.query);
    const [rows, total, byStatus] = await Promise.all([
      AuditSession.find(match).sort({ loginAt: -1 }).skip(p.skip).limit(p.limit).lean(),
      AuditSession.countDocuments(match),
      AuditSession.aggregate([{ $match: match }, { $group: { _id: "$status", n: { $sum: 1 }, sec: { $sum: durationExpr } } }]),
    ]);
    res.json({
      success: true,
      data: {
        total,
        ...p,
        rows: rows.map(sessionRow),
        byStatus: byStatus.map((r) => ({ name: r._id, count: r.n, avgSec: r.n ? Math.round(r.sec / r.n) : 0 })),
      },
    });
  } catch (error) {
    fail(res, error, "sessions");
  }
};

export const devices = async (req, res) => {
  try {
    const { match } = filters(req.query);
    const group = (field) => [
      { $group: { _id: field, logins: { $sum: 1 }, admins: { $addToSet: "$adminId" }, last: { $max: "$ts" } } },
      { $project: { _id: 0, name: "$_id", logins: 1, admins: { $size: "$admins" }, last: 1 } },
      { $sort: { logins: -1 } },
    ];
    const [facet] = await AuditLoginLog.aggregate([
      { $match: { ...match, success: true } },
      {
        $facet: {
          devices: group("$device"),
          browsers: group({ $concat: ["$browser", " ", "$browserVersion"] }),
          os: group("$os"),
          perAdmin: [
            {
              $group: {
                _id: { a: "$adminId", d: "$device", b: "$browser", o: "$os", ip: "$ip" },
                name: { $last: "$name" },
                department: { $last: "$department" },
                logins: { $sum: 1 },
                first: { $min: "$ts" },
                last: { $max: "$ts" },
              },
            },
            { $sort: { last: -1 } },
            { $limit: 300 },
          ],
        },
      },
    ]);
    res.json({
      success: true,
      data: {
        devices: facet.devices,
        browsers: facet.browsers,
        os: facet.os,
        perAdmin: facet.perAdmin.map((r) => ({ adminId: r._id.a, device: r._id.d, browser: r._id.b, os: r._id.o, ip: r._id.ip, name: r.name, department: r.department, logins: r.logins, first: r.first, last: r.last })),
        locationNote: "Approximate location is not stored: no GeoIP lookup is used. IP addresses follow the Audit Settings privacy mode.",
      },
    });
  } catch (error) {
    fail(res, error, "device history");
  }
};

const securityList = (category) => async (req, res) => {
  try {
    const { match } = filters(req.query);
    match.category = category;
    if (req.query.type) match.type = String(req.query.type);
    if (req.query.result) match.result = String(req.query.result);
    const p = page(req.query);
    const [rows, total, byType] = await Promise.all([
      AuditSecurityLog.find(match).sort({ ts: -1 }).skip(p.skip).limit(p.limit).lean(),
      AuditSecurityLog.countDocuments(match),
      AuditSecurityLog.aggregate([{ $match: match }, { $group: { _id: { t: "$type", r: "$result" }, n: { $sum: 1 } } }, { $sort: { n: -1 } }]),
    ]);
    res.json({ success: true, data: { total, ...p, rows, byType: byType.map((r) => ({ type: r._id.t, result: r._id.r, count: r.n })) } });
  } catch (error) {
    fail(res, error, `${category} events`);
  }
};
export const passwordEvents = securityList("password");
export const securityEvents = securityList("security");

export const activities = async (req, res) => {
  try {
    const { match } = filters(req.query);
    if (req.query.module) match.module = String(req.query.module);
    if (req.query.action) match.action = String(req.query.action);
    if (req.query.status) match.status = String(req.query.status);
    if (req.query.search) {
      const re = { $regex: escapeRe(String(req.query.search).slice(0, 80)), $options: "i" };
      match.$or = [{ name: re }, { email: re }, { recordLabel: re }, { recordId: re }, { route: re }];
    }
    const p = page(req.query);
    const [rows, total] = await Promise.all([
      AuditActivityLog.find(match).sort({ ts: req.query.order === "asc" ? 1 : -1 }).skip(p.skip).limit(p.limit).lean(),
      AuditActivityLog.countDocuments(match),
    ]);
    res.json({ success: true, data: { total, ...p, rows } });
  } catch (error) {
    fail(res, error, "activity log");
  }
};

export const activityDetail = async (req, res) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid id." });
    const row = await AuditActivityLog.findById(req.params.id).lean();
    if (!row) return res.status(404).json({ success: false, message: "Not found." });
    const related = row.requestId
      ? await AuditActivityLog.find({ requestId: row.requestId, _id: { $ne: row._id } }).limit(20).lean()
      : [];
    res.json({ success: true, data: { ...row, related } });
  } catch (error) {
    fail(res, error, "activity detail");
  }
};

/* ---------------- FILTER OPTIONS ---------------- */
export const filterOptions = async (req, res) => {
  try {
    const settings = await getAuditSettings();
    const [admins, modules, browsers, departments] = await Promise.all([
      Admin().find({ role: { $in: settings.auditedRoles } }).select("name email role department permissions.departments").sort({ name: 1 }).lean(),
      AuditActivityLog.distinct("module"),
      AuditLoginLog.distinct("browser"),
      AuditSession.distinct("department"),
    ]);
    const deptSet = new Set();
    departments.forEach((d) => String(d || "").split(",").map((x) => x.trim()).filter(Boolean).forEach((x) => deptSet.add(x)));
    res.json({
      success: true,
      data: {
        admins: admins.map((a) => ({ _id: a._id, name: a.name, email: a.email, role: a.role })),
        modules: modules.filter(Boolean).sort(),
        browsers: browsers.filter(Boolean).sort(),
        departments: [...deptSet].sort(),
        auditedRoles: settings.auditedRoles,
      },
    });
  } catch (error) {
    fail(res, error, "filters");
  }
};

/* ---------------- SUB-ADMIN LIST & PROFILE ---------------- */
export const subAdmins = async (req, res) => {
  try {
    const settings = await getAuditSettings();
    const { match } = filters(req.query);
    const list = await Admin().find({ role: { $in: settings.auditedRoles } }).select("name email role department isActive createdAt lastLogin permissions.departments").lean();
    const [logins, sessionsAgg, acts, lastLogout] = await Promise.all([
      AuditLoginLog.aggregate([{ $match: match }, { $group: { _id: { a: "$adminId", s: "$success" }, n: { $sum: 1 }, last: { $max: "$ts" } } }]),
      AuditSession.aggregate([
        { $match: { loginAt: match.ts } },
        { $group: { _id: "$adminId", n: { $sum: 1 }, sec: { $sum: durationExpr }, active: { $max: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] } } } },
      ]),
      AuditActivityLog.aggregate([{ $match: match }, { $group: { _id: "$adminId", n: { $sum: 1 }, last: { $max: "$ts" } } }]),
      AuditSession.aggregate([{ $match: { endedAt: { $ne: null } } }, { $group: { _id: "$adminId", last: { $max: "$endedAt" } } }]),
    ]);
    const key = (v) => String(v);
    const rows = list
      .map((a) => {
        const ok = logins.find((l) => key(l._id.a) === key(a._id) && l._id.s);
        const bad = logins.find((l) => key(l._id.a) === key(a._id) && !l._id.s);
        const s = sessionsAgg.find((x) => key(x._id) === key(a._id));
        const act = acts.find((x) => key(x._id) === key(a._id));
        return {
          _id: a._id,
          name: a.name,
          email: a.email,
          role: a.role,
          department: (a.permissions?.departments || []).filter((d) => d.enabled).map((d) => d.name).join(", ") || a.department,
          isActive: a.isActive !== false,
          createdAt: a.createdAt,
          lastLogin: ok?.last || a.lastLogin || null,
          lastLogout: lastLogout.find((x) => key(x._id) === key(a._id))?.last || null,
          logins: ok?.n || 0,
          failedLogins: bad?.n || 0,
          sessions: s?.n || 0,
          totalSessionSec: Math.round(s?.sec || 0),
          avgSessionSec: s?.n ? Math.round(s.sec / s.n) : 0,
          online: Boolean(s?.active),
          activities: act?.n || 0,
          lastActivity: act?.last || null,
        };
      })
      .filter((r) => !req.query.department || r.department.toLowerCase().includes(String(req.query.department).toLowerCase()));
    res.json({ success: true, data: rows });
  } catch (error) {
    fail(res, error, "sub-admins");
  }
};

export const subAdminProfile = async (req, res) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid id." });
    const settings = await getAuditSettings();
    const admin = await Admin().findById(req.params.id).select("name email role department isActive createdAt lastLogin lastPasswordChange permissions.departments").lean();
    // Never expose a Super Admin (or any non-audited account) here.
    if (!admin || admin.role === "Super Admin" || !settings.auditedRoles.includes(admin.role)) {
      return res.status(404).json({ success: false, message: "Sub-Admin not found." });
    }
    const q = { ...req.query, adminId: req.params.id };
    const { match } = filters(q);
    const sessMatch = { adminId: match.adminId, loginAt: match.ts };
    const [loginRows, sessionRows, sessionAgg, passwordRows, securityRows, activityRows, deviceRows, fileRows, totals] = await Promise.all([
      AuditLoginLog.find(match).sort({ ts: -1 }).limit(100).lean(),
      AuditSession.find(sessMatch).sort({ loginAt: -1 }).limit(100).lean(),
      AuditSession.aggregate([{ $match: sessMatch }, { $group: { _id: null, n: { $sum: 1 }, sec: { $sum: durationExpr }, active: { $sum: "$activeSeconds" } } }]),
      AuditSecurityLog.find({ ...match, category: "password" }).sort({ ts: -1 }).limit(50).lean(),
      AuditSecurityLog.find({ ...match, category: "security" }).sort({ ts: -1 }).limit(50).lean(),
      AuditActivityLog.find({ ...match, action: { $ne: "file_uploaded" } }).sort({ ts: -1 }).limit(200).lean(),
      AuditLoginLog.aggregate([
        { $match: { ...match, success: true } },
        { $group: { _id: { d: "$device", b: "$browser", v: "$browserVersion", o: "$os", ip: "$ip" }, n: { $sum: 1 }, last: { $max: "$ts" } } },
        { $sort: { last: -1 } },
      ]),
      AuditActivityLog.find({ ...match, action: "file_uploaded" }).sort({ ts: -1 }).limit(100).lean(),
      AuditLoginLog.aggregate([{ $match: { adminId: match.adminId } }, { $group: { _id: "$success", n: { $sum: 1 } } }]),
    ]);
    const s = sessionAgg[0] || { n: 0, sec: 0, active: 0 };
    res.json({
      success: true,
      data: {
        account: {
          ...admin,
          department: (admin.permissions?.departments || []).filter((d) => d.enabled).map((d) => d.name).join(", ") || admin.department,
          permissions: undefined,
          lastLogout: sessionRows.find((x) => x.endedAt)?.endedAt || null,
          totalLogins: totals.find((t) => t._id === true)?.n || 0,
          totalFailedLogins: totals.find((t) => t._id === false)?.n || 0,
        },
        stats: { sessions: s.n, totalSessionSec: Math.round(s.sec), avgSessionSec: s.n ? Math.round(s.sec / s.n) : 0, activeSec: s.active },
        logins: loginRows,
        sessions: sessionRows.map(sessionRow),
        password: passwordRows,
        security: securityRows,
        activities: activityRows,
        files: fileRows,
        devices: deviceRows.map((r) => ({ device: r._id.d, browser: `${r._id.b} ${r._id.v}`.trim(), os: r._id.o, ip: r._id.ip, logins: r.n, last: r.last })),
      },
    });
  } catch (error) {
    fail(res, error, "sub-admin profile");
  }
};

/* ---------------- FORCE LOGOUT ---------------- */
export const forceLogout = async (req, res) => {
  try {
    const session = await AuditSession.findOneAndUpdate(
      { sessionId: String(req.params.sessionId), status: { $in: ["active", "timed_out"] } },
      { $set: { status: "forced", endReason: "forced_by_super_admin", endedAt: new Date() } },
      { new: true },
    ).lean();
    if (!session) return res.status(404).json({ success: false, message: "No active session found." });
    invalidateAuditSession(session.sessionId);
    await AuditSecurityLog.create({
      adminId: session.adminId,
      name: session.name,
      email: session.email,
      role: session.role,
      department: session.department,
      category: "security",
      type: "forced_logout",
      result: "info",
      detail: "Session ended by Super Admin",
      actorRole: "Super Admin",
      sessionId: session.sessionId,
    });
    res.json({ success: true, message: `${session.name} has been logged out.` });
  } catch (error) {
    fail(res, error, "force logout");
  }
};

export { forceEndSessions };

/* ---------------- SETTINGS ---------------- */
const ROLE_OPTIONS = () => (Admin().schema.path("role")?.enumValues || []).filter((r) => r !== "Super Admin");

export const getSettings = async (req, res) => {
  try {
    res.json({ success: true, data: { ...(await getAuditSettings(true)), roleOptions: ROLE_OPTIONS() } });
  } catch (error) {
    fail(res, error, "settings");
  }
};

export const updateSettings = async (req, res) => {
  try {
    const b = req.body || {};
    const num = (v, min, max, def) => Math.min(Math.max(Number(v) || def, min), max);
    const cur = await getAuditSettings(true);
    const roles = Array.isArray(b.auditedRoles) ? b.auditedRoles.filter((r) => ROLE_OPTIONS().includes(r)) : cur.auditedRoles;
    await AuditSettings.updateOne(
      { key: "default" },
      {
        $set: {
          auditedRoles: roles.length ? roles : ["Sub Admin"],
          ipMode: ["masked", "full", "none"].includes(b.ipMode) ? b.ipMode : cur.ipMode,
          heartbeatSeconds: num(b.heartbeatSeconds, 10, 120, cur.heartbeatSeconds),
          inactivityMinutes: num(b.inactivityMinutes, 2, 120, cur.inactivityMinutes),
          retentionDays: num(b.retentionDays, 30, 3650, cur.retentionDays),
          logFailedRequests: b.logFailedRequests !== undefined ? Boolean(b.logFailedRequests) : cur.logFailedRequests,
        },
      },
      { upsert: true },
    );
    clearAuditSettingsCache();
    res.json({ success: true, message: "Audit settings saved.", data: { ...(await getAuditSettings(true)), roleOptions: ROLE_OPTIONS() } });
  } catch (error) {
    fail(res, error, "settings");
  }
};

/* ---------------- EXPORT ---------------- */
const fmt = (d) => (d ? new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "");
const dur = (sec) => {
  const s = Math.round(sec || 0);
  return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m ${s % 60}s`;
};

const REPORTS = {
  logins: async (match) => {
    const rows = await AuditLoginLog.find(match).sort({ ts: -1 }).limit(20000).lean();
    return [["Time", "Name", "Email", "Department", "Result", "Reason", "Method", "Device", "Browser", "OS", "IP", "Session"],
      ...rows.map((r) => [fmt(r.ts), r.name, r.email, r.department, r.success ? "Success" : "Failed", r.reason, r.method, r.device, `${r.browser} ${r.browserVersion}`, r.os, r.ip, r.sessionId])];
  },
  sessions: async (match) => {
    const m = { ...match, loginAt: match.ts };
    delete m.ts;
    const rows = (await AuditSession.find(m).sort({ loginAt: -1 }).limit(20000).lean()).map(sessionRow);
    return [["Name", "Department", "Login", "Logout / end", "Status", "End reason", "Duration", "Active time", "Requests", "Device", "Browser", "OS", "IP"],
      ...rows.map((r) => [r.name, r.department, fmt(r.loginAt), fmt(r.endedAt), r.status, r.endReason, dur(r.durationSec), dur(r.activeSeconds), r.requestCount, r.device, `${r.browser} ${r.browserVersion}`, r.os, r.ip])];
  },
  password: async (match) => {
    const rows = await AuditSecurityLog.find({ ...match, category: "password" }).sort({ ts: -1 }).limit(20000).lean();
    return [["Time", "Name", "Department", "Event", "Result", "Performed by (role)"], ...rows.map((r) => [fmt(r.ts), r.name, r.department, r.type, r.result, r.actorRole])];
  },
  security: async (match) => {
    const rows = await AuditSecurityLog.find({ ...match, category: "security" }).sort({ ts: -1 }).limit(20000).lean();
    return [["Time", "Name", "Email", "Department", "Event", "Result", "Detail", "Device", "IP"], ...rows.map((r) => [fmt(r.ts), r.name, r.email, r.department, r.type, r.result, r.detail, r.device, r.ip])];
  },
  activities: async (match) => {
    const rows = await AuditActivityLog.find(match).sort({ ts: -1 }).limit(20000).lean();
    return [["Time", "Name", "Department", "Module", "Action", "Record", "Record ID", "Status", "Route", "Changes"],
      ...rows.map((r) => [fmt(r.ts), r.name, r.department, r.module, r.action, r.recordLabel, r.recordId, r.status, `${r.method} ${r.route}`,
        (r.changes || []).map((c) => `${c.field}: ${c.before} → ${c.after}`).join(" | ") || (r.files || []).map((f) => `${f.name} (${f.type}, ${f.size} B)`).join(" | ")])];
  },
  daily: async (match) => {
    const rows = await AuditActivityLog.aggregate([
      { $match: match },
      { $group: { _id: { d: { $dateToString: { format: "%Y-%m-%d", date: "$ts", timezone: TZ } }, n: "$name" }, total: { $sum: 1 }, created: { $sum: { $cond: [{ $eq: ["$action", "created"] }, 1, 0] } }, updated: { $sum: { $cond: [{ $eq: ["$action", "updated"] }, 1, 0] } }, deleted: { $sum: { $cond: [{ $eq: ["$action", "deleted"] }, 1, 0] } }, files: { $sum: { $cond: [{ $eq: ["$action", "file_uploaded"] }, 1, 0] } } } },
      { $sort: { "_id.d": -1 } },
    ]);
    return [["Date", "Sub-Admin", "Total", "Created", "Updated", "Deleted", "Files uploaded"], ...rows.map((r) => [r._id.d, r._id.n, r.total, r.created, r.updated, r.deleted, r.files])];
  },
  monthly: async (match) => {
    const rows = await AuditActivityLog.aggregate([
      { $match: match },
      { $group: { _id: { m: { $dateToString: { format: "%Y-%m", date: "$ts", timezone: TZ } }, n: "$name" }, total: { $sum: 1 } } },
      { $sort: { "_id.m": -1 } },
    ]);
    return [["Month", "Sub-Admin", "Activities"], ...rows.map((r) => [r._id.m, r._id.n, r.total])];
  },
  department: async (match) => {
    const rows = await AuditActivityLog.aggregate([
      { $match: match },
      { $group: { _id: { d: "$department", m: "$module" }, total: { $sum: 1 }, admins: { $addToSet: "$adminId" } } },
      { $sort: { "_id.d": 1, total: -1 } },
    ]);
    return [["Department", "Module", "Activities", "Sub-Admins"], ...rows.map((r) => [r._id.d, r._id.m, r.total, r.admins.length])];
  },
};
REPORTS.subadmin = REPORTS.activities;
REPORTS.complete = async (match) => [
  ["LOGINS"], ...(await REPORTS.logins(match)), [],
  ["SESSIONS"], ...(await REPORTS.sessions(match)), [],
  ["PASSWORD"], ...(await REPORTS.password(match)), [],
  ["SECURITY"], ...(await REPORTS.security(match)), [],
  ["ACTIVITY"], ...(await REPORTS.activities(match)),
];

export const exportReport = async (req, res) => {
  try {
    const report = String(req.query.report || "activities");
    if (!REPORTS[report]) return res.status(400).json({ success: false, message: "Unknown report." });
    if (report === "subadmin" && !isId(req.query.adminId)) return res.status(400).json({ success: false, message: "Choose a Sub-Admin." });
    const { range, match } = filters(req.query);
    const body = await REPORTS[report](match);
    const rows = [
      ["IMS Engineering College – Sub-Admin Activity & Audit Report"],
      [`Report: ${report}`],
      [`Date range: ${range.from} to ${range.to} (Asia/Kolkata)`],
      [`Generated: ${fmt(new Date())}`],
      ["Confidential – Super Admin only. Super Admin activity is never recorded."],
      [],
      ...body,
    ];
    const sheet = XLSX.utils.aoa_to_sheet(rows);
    const file = `imsec-audit-${report}-${range.from}_to_${range.to}`;
    if (req.query.format === "xlsx") {
      const book = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(book, sheet, report.slice(0, 31));
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="${file}.xlsx"`);
      return res.send(XLSX.write(book, { type: "buffer", bookType: "xlsx" }));
    }
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${file}.csv"`);
    return res.send(`﻿${XLSX.utils.sheet_to_csv(sheet)}`);
  } catch (error) {
    fail(res, error, "export");
  }
};

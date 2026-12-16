import crypto from "crypto";
import { AsyncLocalStorage } from "async_hooks";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

/* =========================================================
   SUB-ADMIN AUDIT – CONTEXT & CENTRAL ELIGIBILITY CHECK

   RULE: Super Admin is NEVER audited. `isAuditEligible`
   is the single place that decides who is recorded, and it
   rejects "Super Admin" unconditionally (server side).

   A session id (`sid`) is added to the JWT only for eligible
   accounts. Requests without a valid audited `sid` get no
   audit context, so nothing about them is ever written.
========================================================= */

export const auditStorage = new AsyncLocalStorage();
export const getAuditContext = () => auditStorage.getStore() || null;

const lazyModels = async () => import("./auditModels.js");

export const isAuditEligible = async (admin) => {
  if (!admin?.role || admin.role === "Super Admin") return false;
  const { getAuditSettings } = await lazyModels();
  const settings = await getAuditSettings();
  return settings.auditedRoles.includes(admin.role);
};

/* ---------------- CLIENT INFO (no fingerprinting) ---------------- */
const maskIp = (ip, mode) => {
  const value = String(ip || "").replace(/^::ffff:/, "");
  if (!value || mode === "none") return "";
  if (mode === "full") return value;
  if (value.includes(".")) return value.split(".").slice(0, 3).join(".") + ".x";
  return value.split(":").slice(0, 3).join(":") + ":…";
};

export const clientInfo = async (req) => {
  const { getAuditSettings } = await lazyModels();
  const settings = await getAuditSettings();
  const ua = String(req.headers["user-agent"] || "");
  const rawIp = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket?.remoteAddress || "";

  let device = "Desktop";
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) device = "Tablet";
  else if (/mobi|iphone|ipod|android.*mobile|windows phone/i.test(ua)) device = "Mobile";

  const browsers = [
    ["Edge", /edg\/([\d.]+)/i],
    ["Opera", /opr\/([\d.]+)/i],
    ["Samsung Internet", /samsungbrowser\/([\d.]+)/i],
    ["Firefox", /(?:firefox|fxios)\/([\d.]+)/i],
    ["Chrome", /(?:chrome|crios)\/([\d.]+)/i],
    ["Safari", /version\/([\d.]+).*safari/i],
  ];
  let browser = "Other";
  let browserVersion = "";
  for (const [name, re] of browsers) {
    const m = ua.match(re);
    if (m) {
      browser = name;
      browserVersion = m[1].split(".").slice(0, 2).join(".");
      break;
    }
  }

  let os = "Other";
  if (/windows/i.test(ua)) os = "Windows";
  else if (/android/i.test(ua)) os = "Android";
  else if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
  else if (/mac os x/i.test(ua)) os = "macOS";
  else if (/linux/i.test(ua)) os = "Linux";

  return { ip: maskIp(rawIp, settings.ipMode), browser, browserVersion, os, device };
};

export const departmentLabel = (admin) => {
  const names = (admin?.permissions?.departments || [])
    .filter((d) => d?.enabled)
    .map((d) => d.name || d.slug)
    .filter(Boolean);
  return names.length ? names.join(", ") : admin?.department || "";
};

const actorOf = (admin) => ({
  adminId: admin?._id,
  name: admin?.name || "",
  email: admin?.email || "",
  role: admin?.role || "",
  department: departmentLabel(admin),
});

const maskEmail = (email) => {
  const [user, domain] = String(email || "").toLowerCase().split("@");
  if (!domain) return "";
  return `${user.slice(0, 2)}***@${domain}`;
};

const safe = async (label, fn) => {
  try {
    return await fn();
  } catch (error) {
    console.error(`Audit ${label} error:`, error.message);
    return null;
  }
};

/* ---------------- LOGIN / SESSION ---------------- */
export const TOKEN_LIFETIME_MS = 50 * 60 * 1000; // matches jwt expiresIn "50m"

/* Returns a new session id for eligible accounts, otherwise null. */
export const startAuditSession = (req, admin, method = "password") =>
  safe("session start", async () => {
    if (!(await isAuditEligible(admin))) return null;
    const { AuditSession, AuditLoginLog } = await lazyModels();
    const sessionId = crypto.randomBytes(16).toString("hex");
    const now = new Date();
    const client = await clientInfo(req);
    await AuditSession.create({
      sessionId,
      ...actorOf(admin),
      method,
      loginAt: now,
      expiresAt: new Date(now.getTime() + TOKEN_LIFETIME_MS),
      lastActivityAt: now,
      ...client,
    });
    await AuditLoginLog.create({ ...actorOf(admin), success: true, reason: "success", method, sessionId, ...client, ts: now });
    return sessionId;
  });

/* Failed login. `admin` may be null when the e-mail is unknown. */
export const recordLoginFailure = (req, admin, reason, email = "") =>
  safe("login failure", async () => {
    if (admin && !(await isAuditEligible(admin))) return;
    const { AuditLoginLog, AuditSecurityLog } = await lazyModels();
    const client = await clientInfo(req);
    const actor = admin ? actorOf(admin) : { email: maskEmail(email), name: "(unknown account)" };
    await AuditLoginLog.create({ ...actor, success: false, reason, ...client });
    await AuditSecurityLog.create({
      ...actor,
      category: "security",
      type: "failed_login",
      result: "failed",
      detail: reason,
      ...client,
    });
  });

/* Password events. Never pass passwords / OTPs / tokens here. */
export const recordPasswordEvent = (req, admin, type, result = "success", actorRole = "") =>
  safe("password event", async () => {
    if (!(await isAuditEligible(admin))) return;
    const { AuditSecurityLog } = await lazyModels();
    const client = actorRole && actorRole !== admin.role ? {} : await clientInfo(req);
    const ctx = getAuditContext();
    await AuditSecurityLog.create({
      ...actorOf(admin),
      category: "password",
      type,
      result,
      actorRole: actorRole || admin.role,
      sessionId: ctx?.sessionId || "",
      ...client,
    });
  });

export const recordSecurityEvent = (admin, type, detail = "", result = "info") =>
  safe("security event", async () => {
    if (!(await isAuditEligible(admin))) return;
    const { AuditSecurityLog } = await lazyModels();
    await AuditSecurityLog.create({ ...actorOf(admin), category: "security", type, result, detail });
  });

/* Ends all active sessions of an account (deactivated / deleted / forced). */
export const forceEndSessions = (adminId, reason) =>
  safe("force end", async () => {
    const { AuditSession } = await lazyModels();
    const now = new Date();
    const result = await AuditSession.updateMany(
      { adminId, status: { $in: ["active", "timed_out"] } },
      { $set: { status: "forced", endReason: reason, endedAt: now } },
    );
    sessionCache.clear();
    return result.modifiedCount;
  });

/* ---------------- REQUEST MIDDLEWARE ---------------- */
const sessionCache = new Map(); // sid -> { at, session, eligible }

export const invalidateAuditSession = (sid) => sessionCache.delete(sid);

const MODULE_NAMES = (path) =>
  (String(path).split("?")[0].replace(/^\/api\//, "").split("/")[0] || "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

export const moduleFromRoute = MODULE_NAMES;

const ENDED_BY_USER_OR_ADMIN = new Set(["logged_out", "forced"]);

export const auditRequestMiddleware = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) return next();

    let decoded;
    try {
      decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    } catch {
      return next(); // protect() will reject invalid tokens
    }
    if (!decoded?.sid || !decoded?.id) return next();

    const { AuditSession } = await lazyModels();
    let entry = sessionCache.get(decoded.sid);
    if (!entry || Date.now() - entry.at > 30_000) {
      const session = await AuditSession.findOne({ sessionId: decoded.sid }).lean();
      const admin = session
        ? await mongoose.model("Admin").findById(decoded.id).select("name email role department permissions isActive").lean()
        : null;
      const eligible = Boolean(session && admin && String(session.adminId) === String(decoded.id) && (await isAuditEligible(admin)));
      entry = { at: Date.now(), session, admin, eligible };
      sessionCache.set(decoded.sid, entry);
      if (sessionCache.size > 1000) sessionCache.delete(sessionCache.keys().next().value);
    }
    if (!entry.eligible) return next();

    // A session ended by logout or by the Super Admin cannot be reused.
    if (ENDED_BY_USER_OR_ADMIN.has(entry.session.status)) {
      return res.status(401).json({ success: false, message: "Your session has ended. Please log in again." });
    }

    const store = {
      requestId: crypto.randomBytes(8).toString("hex"),
      sessionId: decoded.sid,
      adminId: entry.admin._id,
      name: entry.admin.name,
      email: entry.admin.email,
      role: entry.admin.role,
      department: departmentLabel(entry.admin),
      method: req.method,
      route: String(req.originalUrl || "").split("?")[0].slice(0, 200),
    };
    req.auditContext = store;

    const mutating = !["GET", "HEAD", "OPTIONS"].includes(req.method);
    res.on("finish", () => {
      const isHeartbeat = store.route === "/api/audit/heartbeat";
      safe("request finish", async () => {
        const { AuditActivityLog, getAuditSettings } = await lazyModels();
        const settings = await getAuditSettings();
        const actor = { adminId: store.adminId, name: store.name, email: store.email, role: store.role, department: store.department };
        const base = { ...actor, sessionId: store.sessionId, requestId: store.requestId, method: store.method, route: store.route, module: MODULE_NAMES(store.route) };

        if (!isHeartbeat) {
          const now = new Date();
          await AuditSession.updateOne(
            { sessionId: store.sessionId },
            { $set: { lastActivityAt: now }, $inc: { requestCount: 1 } },
          );
        }

        if (!mutating || isHeartbeat) return;

        const files = [];
        if (req.file) files.push(req.file);
        if (Array.isArray(req.files)) files.push(...req.files);
        else if (req.files && typeof req.files === "object") Object.values(req.files).forEach((list) => files.push(...(list || [])));

        if (res.statusCode < 400 && files.length) {
          await AuditActivityLog.create({
            ...base,
            action: "file_uploaded",
            files: files.slice(0, 20).map((f) => ({ field: f.fieldname, name: String(f.originalname || "").slice(0, 150), type: f.mimetype, size: f.size })),
          });
        }

        if (res.statusCode >= 400 && settings.logFailedRequests) {
          await AuditActivityLog.create({ ...base, action: "failed_request", status: "failed", statusCode: res.statusCode });
          if (res.statusCode === 403) {
            const { AuditSecurityLog } = await lazyModels();
            await AuditSecurityLog.create({
              ...actor,
              category: "security",
              type: "permission_denied",
              result: "failed",
              detail: `${store.method} ${store.route}`,
              sessionId: store.sessionId,
            });
          }
        }
      });
    });

    return auditStorage.run(store, () => next());
  } catch (error) {
    console.error("Audit middleware error:", error.message);
    return next();
  }
};

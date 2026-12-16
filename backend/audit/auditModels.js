import mongoose from "mongoose";

/* =========================================================
   SUB-ADMIN ACTIVITY & AUDIT TRAIL – MODELS

   Only accounts that pass `isAuditEligible` (auditContext.js)
   are ever written here. Super Admin is never recorded.

   Login, activity and security records are append-only:
   update/delete queries on them are rejected. Old records are
   removed only by the retention job (direct collection call).
========================================================= */

const clientFields = {
  ip: { type: String, default: "" },
  browser: { type: String, default: "" },
  browserVersion: { type: String, default: "" },
  os: { type: String, default: "" },
  device: { type: String, default: "" },
};

const actorFields = {
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", index: true },
  name: { type: String, default: "" },
  email: { type: String, default: "" },
  role: { type: String, default: "" },
  department: { type: String, default: "" },
};

/* Blocks every update / delete query on an append-only model. */
const makeImmutable = (schema, label) => {
  const block = function () {
    throw new Error(`${label} records are immutable.`);
  };
  ["updateOne", "updateMany", "findOneAndUpdate", "findOneAndReplace", "replaceOne", "deleteOne", "deleteMany", "findOneAndDelete"].forEach(
    (op) => schema.pre(op, block),
  );
  schema.pre("save", function (next) {
    if (!this.isNew) return next(new Error(`${label} records are immutable.`));
    return next();
  });
};

/* ---------------- LOGIN ATTEMPTS ---------------- */
const loginSchema = new mongoose.Schema(
  {
    ...actorFields,
    success: { type: Boolean, required: true },
    reason: { type: String, default: "" }, // success | invalid_password | account_inactive | invalid_otp | unknown_account | locked
    method: { type: String, default: "password" },
    sessionId: { type: String, default: "" },
    ...clientFields,
    ts: { type: Date, default: Date.now },
  },
  { versionKey: false },
);
loginSchema.index({ ts: -1 });
loginSchema.index({ adminId: 1, ts: -1 });
makeImmutable(loginSchema, "Login log");

/* ---------------- SESSIONS ---------------- */
const sessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true },
    ...actorFields,
    method: { type: String, default: "password" },
    loginAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
    lastActivityAt: { type: Date, required: true },
    lastHeartbeatAt: { type: Date },
    currentPath: { type: String, default: "" },
    currentModule: { type: String, default: "" },
    status: {
      type: String,
      enum: ["active", "logged_out", "expired", "timed_out", "forced"],
      default: "active",
      index: true,
    },
    endReason: { type: String, default: "" },
    endedAt: { type: Date },
    activeSeconds: { type: Number, default: 0 },
    requestCount: { type: Number, default: 0 },
    resumedCount: { type: Number, default: 0 },
    ...clientFields,
  },
  { versionKey: false },
);
sessionSchema.index({ loginAt: -1 });
sessionSchema.index({ adminId: 1, loginAt: -1 });

/* ---------------- CONTENT / ACTION ACTIVITY ---------------- */
const changeSchema = new mongoose.Schema(
  { field: String, before: String, after: String },
  { _id: false },
);
const fileSchema = new mongoose.Schema(
  { field: String, name: String, type: String, size: Number },
  { _id: false },
);

const activitySchema = new mongoose.Schema(
  {
    ...actorFields,
    sessionId: { type: String, default: "" },
    requestId: { type: String, default: "" },
    method: { type: String, default: "" },
    route: { type: String, default: "" },
    module: { type: String, default: "" },
    model: { type: String, default: "" },
    action: { type: String, required: true }, // created | updated | deleted | file_uploaded | failed_request
    recordId: { type: String, default: "" },
    recordLabel: { type: String, default: "" },
    changes: { type: [changeSchema], default: undefined },
    files: { type: [fileSchema], default: undefined },
    status: { type: String, enum: ["success", "failed"], default: "success" },
    statusCode: { type: Number },
    ts: { type: Date, default: Date.now },
  },
  { versionKey: false },
);
activitySchema.index({ ts: -1 });
activitySchema.index({ adminId: 1, ts: -1 });
activitySchema.index({ module: 1, ts: -1 });
makeImmutable(activitySchema, "Activity log");

/* ---------------- SECURITY & PASSWORD EVENTS ---------------- */
const securitySchema = new mongoose.Schema(
  {
    ...actorFields,
    category: { type: String, enum: ["password", "security"], required: true },
    type: { type: String, required: true },
    result: { type: String, enum: ["success", "failed", "info"], default: "info" },
    detail: { type: String, default: "" },
    actorRole: { type: String, default: "" }, // who performed it (role label only)
    sessionId: { type: String, default: "" },
    ...clientFields,
    ts: { type: Date, default: Date.now },
  },
  { versionKey: false },
);
securitySchema.index({ ts: -1 });
securitySchema.index({ category: 1, ts: -1 });
securitySchema.index({ adminId: 1, ts: -1 });
makeImmutable(securitySchema, "Security log");

/* ---------------- SETTINGS ---------------- */
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    auditedRoles: { type: [String], default: ["Sub Admin"] },
    ipMode: { type: String, enum: ["masked", "full", "none"], default: "masked" },
    heartbeatSeconds: { type: Number, default: 15, min: 10, max: 120 },
    inactivityMinutes: { type: Number, default: 10, min: 2, max: 120 },
    retentionDays: { type: Number, default: 365, min: 30, max: 3650 },
    logFailedRequests: { type: Boolean, default: true },
  },
  { versionKey: false, timestamps: true },
);

export const AuditLoginLog = mongoose.model("AuditLoginLog", loginSchema, "subadminloginlogs");
export const AuditSession = mongoose.model("AuditSession", sessionSchema, "subadminsessionlogs");
export const AuditActivityLog = mongoose.model("AuditActivityLog", activitySchema, "subadminactivitylogs");
export const AuditSecurityLog = mongoose.model("AuditSecurityLog", securitySchema, "subadminsecuritylogs");
export const AuditSettings = mongoose.model("AuditSettings", settingsSchema, "subadminauditsettings");

let cached = null;
let cachedAt = 0;

export const getAuditSettings = async (force = false) => {
  if (!force && cached && Date.now() - cachedAt < 60_000) return cached;
  let doc = await AuditSettings.findOne({ key: "default" }).lean();
  if (!doc) doc = (await AuditSettings.create({ key: "default" })).toObject();
  // Super Admin can never be audited, whatever is stored.
  doc.auditedRoles = (doc.auditedRoles || []).filter((r) => r && r !== "Super Admin");
  cached = doc;
  cachedAt = Date.now();
  return doc;
};

export const clearAuditSettingsCache = () => {
  cached = null;
};

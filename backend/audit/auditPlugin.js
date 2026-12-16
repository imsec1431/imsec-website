import mongoose from "mongoose";
import { auditStorage, getAuditContext, moduleFromRoute } from "./auditContext.js";

/* =========================================================
   SUB-ADMIN AUDIT – MONGOOSE PLUGIN (registered globally)

   Runs only inside an audited request context (an eligible
   Sub-Admin session). Records created / updated / deleted
   documents with field-level before → after values.
   Sensitive fields are never stored.
========================================================= */

const SKIP_MODELS = /^(Audit|Analytics)/;
const SKIP_FIELDS = new Set(["_id", "__v", "createdAt", "updatedAt"]);
const SENSITIVE = /pass|otp|token|secret|hash|salt|apikey|api_key|credential/i;
const LABEL_FIELDS = ["title", "name", "heading", "organization", "eventTitle", "label", "slug", "email"];
const MAX_VALUE = 400;
const MAX_CHANGES = 40;

const display = (value) => {
  if (value === undefined || value === null || value === "") return "";
  if (value instanceof Date) return value.toISOString();
  if (value instanceof mongoose.Types.ObjectId) return String(value);
  if (typeof value === "object") {
    try {
      const json = JSON.stringify(value, (k, v) => (SENSITIVE.test(k) ? undefined : v));
      return json.length > MAX_VALUE ? `${json.slice(0, MAX_VALUE)}…` : json;
    } catch {
      return "[object]";
    }
  }
  const text = String(value);
  return text.length > MAX_VALUE ? `${text.slice(0, MAX_VALUE)}…` : text;
};

const diff = (before = {}, after = {}) => {
  const keys = new Set([...Object.keys(before || {}), ...Object.keys(after || {})]);
  const changes = [];
  for (const key of keys) {
    if (SKIP_FIELDS.has(key) || SENSITIVE.test(key)) continue;
    const a = display(before?.[key]);
    const b = display(after?.[key]);
    if (a !== b) changes.push({ field: key, before: a, after: b });
    if (changes.length >= MAX_CHANGES) break;
  }
  return changes;
};

const labelOf = (doc) => {
  for (const f of LABEL_FIELDS) if (doc?.[f] && typeof doc[f] === "string" && !SENSITIVE.test(f)) return doc[f].slice(0, 150);
  return "";
};

const friendly = (modelName) => modelName.replace(/([a-z])([A-Z])/g, "$1 $2");

const isTopLevel = (doc) => Boolean(doc?.constructor?.modelName) && !doc.$isSubdocument;

const write = async (ctx, modelName, action, doc, changes) => {
  try {
    if (!modelName) return;
    if (action === "updated" && (!changes || !changes.length)) return;
    // The same delete can fire document and query hooks: log it once.
    if (action === "deleted" && doc?._id) {
      ctx.auditSeen = ctx.auditSeen || new Set();
      const key = `${modelName}:${doc._id}`;
      if (ctx.auditSeen.has(key)) return;
      ctx.auditSeen.add(key);
    }
    const AuditActivityLog = mongoose.model("AuditActivityLog");
    await AuditActivityLog.create({
      adminId: ctx.adminId,
      name: ctx.name,
      email: ctx.email,
      role: ctx.role,
      department: ctx.department,
      sessionId: ctx.sessionId,
      requestId: ctx.requestId,
      method: ctx.method,
      route: ctx.route,
      module: friendly(modelName) || moduleFromRoute(ctx.route),
      model: modelName,
      action,
      recordId: doc?._id ? String(doc._id) : "",
      recordLabel: labelOf(doc),
      changes: changes && changes.length ? changes : undefined,
    });
  } catch (error) {
    console.error("Audit plugin write error:", error.message);
  }
};

const plain = (doc) => (doc?.toObject ? doc.toObject({ depopulate: true }) : doc);

export default function auditPlugin(schema) {
  /* ---------- document save (create / doc.save()) ---------- */
  schema.post("init", function () {
    if (!getAuditContext() || !isTopLevel(this)) return;
    const modelName = this.constructor?.modelName || "";
    if (SKIP_MODELS.test(modelName)) return;
    this.$locals.auditOriginal = plain(this);
  });

  schema.pre("save", function () {
    if (!getAuditContext() || !isTopLevel(this)) return;
    this.$locals.auditWasNew = this.isNew;
    // Without a loaded original, only the paths changed on this document are compared.
    this.$locals.auditModified = this.isNew || this.$locals.auditOriginal ? null : this.modifiedPaths();
  });

  schema.post("save", async function (doc) {
    const ctx = getAuditContext();
    const modelName = doc.constructor?.modelName || "";
    if (!ctx || !isTopLevel(doc) || SKIP_MODELS.test(modelName)) return;
    const after = plain(doc);
    if (doc.$locals.auditWasNew) {
      await write(ctx, modelName, "created", after, diff({}, after).slice(0, 15));
    } else {
      const modified = doc.$locals.auditModified;
      let changes = diff(doc.$locals.auditOriginal || {}, after);
      if (modified) changes = changes.filter((c) => modified.some((p) => c.field === p || c.field.startsWith(`${p}.`)));
      await write(ctx, modelName, "updated", after, changes);
    }
    doc.$locals.auditOriginal = after;
  });

  /* ---------- query updates / deletes ---------- */
  const UPDATE_OPS = ["findOneAndUpdate", "updateOne", "updateMany", "findOneAndReplace", "replaceOne"];
  const DELETE_OPS = ["findOneAndDelete", "deleteOne", "deleteMany"];

  schema.pre([...UPDATE_OPS, ...DELETE_OPS], { document: false, query: true }, async function () {
    const ctx = getAuditContext();
    if (!ctx || SKIP_MODELS.test(this.model?.modelName || "")) return;
    const many = this.op === "updateMany" || this.op === "deleteMany";
    const docs = await auditStorage.exit(() =>
      this.model.find(this.getFilter()).limit(many ? 50 : 1).lean(),
    );
    this._auditBefore = docs;
  });

  schema.post([...UPDATE_OPS, ...DELETE_OPS], { document: false, query: true }, async function () {
    const ctx = getAuditContext();
    const before = this._auditBefore;
    if (!ctx || !before?.length) return;
    const modelName = this.model.modelName;
    const isDelete = DELETE_OPS.includes(this.op);
    for (const old of before) {
      if (isDelete) {
        await write(ctx, modelName, "deleted", old, diff(old, {}).slice(0, 15));
      } else {
        const now = await auditStorage.exit(() => this.model.findById(old._id).lean());
        await write(ctx, modelName, "updated", now || old, diff(old, now || {}));
      }
    }
  });

  /* ---------- document deleteOne() ---------- */
  schema.post("deleteOne", { document: true, query: false }, async function (doc) {
    const ctx = getAuditContext();
    const modelName = doc?.constructor?.modelName || "";
    if (!ctx || !isTopLevel(doc) || SKIP_MODELS.test(modelName)) return;
    const old = plain(doc);
    await write(ctx, modelName, "deleted", old, diff(old, {}).slice(0, 15));
  });

  /* ---------- insertMany ---------- */
  schema.post("insertMany", async function (docs) {
    const ctx = getAuditContext();
    const modelName = this.modelName || "";
    if (!ctx || SKIP_MODELS.test(modelName)) return;
    for (const doc of (docs || []).slice(0, 50)) await write(ctx, modelName, "created", plain(doc), []);
  });
}

import { AuditActivityLog, AuditLoginLog, AuditSecurityLog, AuditSession, getAuditSettings } from "./auditModels.js";

/* =========================================================
   SESSION STATE + RETENTION JOB
   - token expired            -> "expired"   (endedAt = last evidence)
   - no heartbeat / activity  -> "timed_out" (browser closed, offline
     or idle – we do NOT claim a manual logout)
   - retention: removes records older than retentionDays
     (direct collection call; the models themselves are append-only)
========================================================= */

const closeSessions = async () => {
  const settings = await getAuditSettings();
  const now = new Date();
  const idleLimit = new Date(now.getTime() - settings.inactivityMinutes * 60 * 1000);

  await AuditSession.updateMany(
    { status: { $in: ["active", "timed_out"] }, expiresAt: { $lte: now } },
    [{ $set: { status: "expired", endReason: { $cond: [{ $eq: ["$status", "timed_out"] }, "$endReason", "token_expired"] }, endedAt: { $ifNull: ["$endedAt", "$lastActivityAt"] } } }],
  );

  await AuditSession.updateMany(
    { status: "active", lastActivityAt: { $lt: idleLimit } },
    [{ $set: { status: "timed_out", endReason: "inactivity_timeout (no heartbeat: browser closed, offline or idle)", endedAt: "$lastActivityAt" } }],
  );
};

const applyRetention = async () => {
  const settings = await getAuditSettings();
  const cutoff = new Date(Date.now() - settings.retentionDays * 86400_000);
  await Promise.all([
    AuditLoginLog.collection.deleteMany({ ts: { $lt: cutoff } }),
    AuditActivityLog.collection.deleteMany({ ts: { $lt: cutoff } }),
    AuditSecurityLog.collection.deleteMany({ ts: { $lt: cutoff } }),
    AuditSession.collection.deleteMany({ loginAt: { $lt: cutoff } }),
  ]);
};

let started = false;

export const startAuditJobs = () => {
  if (started) return;
  started = true;
  const run = (fn, label) => () => fn().catch((error) => console.error(`Audit ${label} job error:`, error.message));
  setInterval(run(closeSessions, "session"), 60_000).unref();
  setInterval(run(applyRetention, "retention"), 12 * 60 * 60 * 1000).unref();
  setTimeout(run(applyRetention, "retention"), 60_000).unref();
};

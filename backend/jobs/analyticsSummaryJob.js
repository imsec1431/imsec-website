import {
  AnalyticsDailySummary,
  AnalyticsEvent,
  AnalyticsPageView,
  AnalyticsSession,
  getAnalyticsSettings,
} from "../models/analytics/AnalyticsModels.js";
import { addDays, istDateKey, istMidnight } from "../utils/analytics/analyticsHelpers.js";

/* =========================================================
   DAILY SUMMARY JOB
   Pre-computes one document per day (Asia/Kolkata) so that
   trend charts never scan the raw collections.
   - every 15 min: today + yesterday
   - on start-up: fills missing days of the last 35 days
   Past days are marked `finalized` once the day is over.
========================================================= */

export const computeDailySummary = async (dateKey) => {
  const start = istMidnight(dateKey);
  const end = istMidnight(addDays(dateKey, 1));
  const settings = await getAnalyticsSettings();

  const [sessionAgg] = await AnalyticsSession.aggregate([
    { $match: { startedAt: { $gte: start, $lt: end } } },
    {
      $group: {
        _id: null,
        sessions: { $sum: 1 },
        engagedSessions: { $sum: { $cond: ["$isEngaged", 1, 0] } },
        engagementMs: { $sum: "$engagementMs" },
        users: { $addToSet: "$visitorId" },
        newUsers: { $addToSet: { $cond: ["$isNewVisitor", "$visitorId", "$$REMOVE"] } },
      },
    },
    {
      $project: {
        sessions: 1,
        engagedSessions: 1,
        engagementMs: 1,
        users: { $size: "$users" },
        newUsers: { $size: "$newUsers" },
      },
    },
  ]);

  const [pageViews, events, conversions] = await Promise.all([
    AnalyticsPageView.countDocuments({ ts: { $gte: start, $lt: end } }),
    AnalyticsEvent.countDocuments({ ts: { $gte: start, $lt: end } }),
    AnalyticsEvent.countDocuments({
      ts: { $gte: start, $lt: end },
      name: { $in: settings.conversionEvents || [] },
    }),
  ]);

  const users = sessionAgg?.users || 0;
  const newUsers = sessionAgg?.newUsers || 0;
  const doc = {
    date: dateKey,
    users,
    newUsers,
    returningUsers: Math.max(users - newUsers, 0),
    sessions: sessionAgg?.sessions || 0,
    engagedSessions: sessionAgg?.engagedSessions || 0,
    engagementMs: sessionAgg?.engagementMs || 0,
    pageViews,
    events,
    conversions,
    finalized: end.getTime() + 60 * 60 * 1000 < Date.now(),
    computedAt: new Date(),
  };

  await AnalyticsDailySummary.updateOne({ date: dateKey }, { $set: doc }, { upsert: true });
  return doc;
};

/* Makes sure every day in [fromKey, toKey] has a summary. */
export const ensureDailySummaries = async (fromKey, toKey, maxDays = 400) => {
  const existing = await AnalyticsDailySummary.find(
    { date: { $gte: fromKey, $lte: toKey } },
    { date: 1, finalized: 1 },
  ).lean();
  const done = new Set(existing.filter((d) => d.finalized).map((d) => d.date));
  const today = istDateKey(new Date());

  let key = fromKey;
  let computed = 0;
  while (key <= toKey && computed < maxDays) {
    if (!done.has(key) && key <= today) {
      await computeDailySummary(key);
      computed += 1;
    }
    key = addDays(key, 1);
  }
};

let started = false;

export const startAnalyticsSummaryJob = () => {
  if (started) return;
  started = true;

  const refreshRecent = async () => {
    try {
      const today = istDateKey(new Date());
      await computeDailySummary(addDays(today, -1));
      await computeDailySummary(today);
    } catch (error) {
      console.error("Analytics summary job error:", error.message);
    }
  };

  setTimeout(async () => {
    try {
      const today = istDateKey(new Date());
      await ensureDailySummaries(addDays(today, -35), today, 40);
    } catch (error) {
      console.error("Analytics summary backfill error:", error.message);
    }
  }, 20_000).unref();

  setInterval(refreshRecent, 15 * 60 * 1000).unref();
};

import { AnalyticsSettings, clearAnalyticsSettingsCache, getAnalyticsSettings } from "../models/analytics/AnalyticsModels.js";
import { getGa4Credentials, runRealtimeReport, runReport, toRows } from "../utils/analytics/ga4Client.js";
import { parseRange } from "../utils/analytics/analyticsHelpers.js";

/* =========================================================
   GA4 INTEGRATION – reported separately from first-party
   data, never added together (avoids double counting).
========================================================= */

const saveStatus = async (status) => {
  await AnalyticsSettings.updateOne(
    { key: "default" },
    { $set: { "ga4.lastStatus": status, ...(status === "Connected" ? { "ga4.lastSyncAt": new Date() } : {}) } },
  );
  clearAnalyticsSettingsCache();
};

const ready = async () => {
  const settings = await getAnalyticsSettings(true);
  const creds = getGa4Credentials();
  return { settings, creds, propertyId: settings.ga4?.propertyId || "" };
};

export const getGa4Status = async (req, res) => {
  try {
    const { settings, creds, propertyId } = await ready();
    res.json({
      success: true,
      data: {
        enabled: Boolean(settings.ga4?.enabled),
        propertyId,
        measurementId: settings.ga4?.measurementId || "",
        credentialsConfigured: Boolean(creds),
        serviceAccountEmail: creds?.email || "",
        lastSyncAt: settings.ga4?.lastSyncAt || null,
        lastStatus: settings.ga4?.lastStatus || "Not tested",
      },
    });
  } catch (error) {
    console.error("GA4 status error:", error);
    res.status(500).json({ success: false, message: "Failed to read GA4 status." });
  }
};

export const testGa4 = async (req, res) => {
  const { creds, propertyId } = await ready();
  if (!creds || !propertyId) {
    return res.status(400).json({ success: false, message: "Set GA4 Property ID and server credentials first." });
  }
  try {
    await runReport(propertyId, { dateRanges: [{ startDate: "yesterday", endDate: "today" }], metrics: [{ name: "activeUsers" }] });
    await saveStatus("Connected");
    res.json({ success: true, message: "Connected to Google Analytics 4." });
  } catch (error) {
    await saveStatus(`Error: ${error.message}`.slice(0, 300));
    res.status(502).json({ success: false, message: error.message });
  }
};

export const getGa4Report = async (req, res) => {
  const { settings, creds, propertyId } = await ready();
  if (!settings.ga4?.enabled || !creds || !propertyId) {
    return res.json({ success: true, data: { connected: false } });
  }
  try {
    const range = parseRange(req.query);
    const dateRanges = [{ startDate: range.from, endDate: range.to }];
    const [totals, channels, pages, countries, cities, realtime] = await Promise.all([
      runReport(propertyId, {
        dateRanges,
        metrics: ["activeUsers", "newUsers", "sessions", "screenPageViews", "engagementRate", "averageSessionDuration", "bounceRate"].map((name) => ({ name })),
      }),
      runReport(propertyId, {
        dateRanges,
        dimensions: [{ name: "sessionDefaultChannelGroup" }],
        metrics: [{ name: "sessions" }, { name: "activeUsers" }, { name: "engagementRate" }],
        orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
        limit: 20,
      }),
      runReport(propertyId, {
        dateRanges,
        dimensions: [{ name: "pagePath" }, { name: "pageTitle" }],
        metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }, { name: "userEngagementDuration" }],
        orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
        limit: 25,
      }),
      runReport(propertyId, {
        dateRanges,
        dimensions: [{ name: "country" }, { name: "region" }],
        metrics: [{ name: "activeUsers" }],
        orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
        limit: 50,
      }),
      runReport(propertyId, {
        dateRanges,
        dimensions: [{ name: "city" }],
        metrics: [{ name: "activeUsers" }],
        orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
        limit: 25,
      }),
      runRealtimeReport(propertyId, { metrics: [{ name: "activeUsers" }] }),
    ]);
    await saveStatus("Connected");
    res.json({
      success: true,
      data: {
        connected: true,
        totals: toRows(totals)[0] || {},
        channels: toRows(channels),
        pages: toRows(pages),
        regions: toRows(countries),
        cities: toRows(cities),
        realtimeActiveUsers: toRows(realtime)[0]?.activeUsers || 0,
        note: "GA4 realtime 'active users' covers the last 30 minutes.",
      },
    });
  } catch (error) {
    await saveStatus(`Error: ${error.message}`.slice(0, 300));
    res.status(502).json({ success: false, message: `GA4: ${error.message}` });
  }
};

import express from "express";
import { collect, getTrackingConfig } from "../controllers/analyticsCollectController.js";
import {
  exportReport,
  getAccess,
  getAcquisition,
  getAudience,
  getConversions,
  getDepartments,
  getEngagement,
  getEvents,
  getInsights,
  getOverview,
  getPages,
  getRealtime,
  getSettings,
  getTimeSeries,
  updateSettings,
} from "../controllers/analyticsAdminController.js";
import { getGa4Report, getGa4Status, testGa4 } from "../controllers/analyticsGa4Controller.js";
import { protect } from "../middleware/authMiddleware.js";
import { analyticsAccess } from "../middleware/analyticsAccess.js";

const router = express.Router();

/* ---------- Public tracking (website visitors) ----------
   sendBeacon posts text/plain, parsed here (max 32 KB). */
router.get("/config", getTrackingConfig);
router.post("/collect", express.text({ type: "text/plain", limit: "32kb" }), collect);

/* ---------- Admin (Website Analytics & Intelligence) ---------- */
const full = [protect, analyticsAccess("view")];
const dept = [protect, analyticsAccess("department")];
const manage = [protect, analyticsAccess("settings")];

router.get("/admin/access", dept, getAccess);
router.get("/admin/overview", full, getOverview);
router.get("/admin/timeseries", full, getTimeSeries);
router.get("/admin/realtime", full, getRealtime);
router.get("/admin/audience", full, getAudience);
router.get("/admin/engagement", full, getEngagement);
router.get("/admin/acquisition", full, getAcquisition);
router.get("/admin/events", full, getEvents);
router.get("/admin/conversions", full, getConversions);
router.get("/admin/insights", full, getInsights);
router.get("/admin/pages", dept, getPages);
router.get("/admin/departments", dept, getDepartments);
router.get("/admin/export", dept, exportReport);

router.get("/admin/settings", full, getSettings);
router.put("/admin/settings", manage, updateSettings);

router.get("/admin/ga4/status", full, getGa4Status);
router.post("/admin/ga4/test", manage, testGa4);
router.get("/admin/ga4/report", full, getGa4Report);

export default router;

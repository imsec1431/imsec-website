import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  activities,
  activityDetail,
  devices,
  exportReport,
  filterOptions,
  forceLogout,
  getSettings,
  heartbeat,
  logins,
  logout,
  overview,
  passwordEvents,
  realtime,
  securityEvents,
  sessions,
  subAdminProfile,
  subAdmins,
  updateSettings,
} from "./auditController.js";

const router = express.Router();

/* Only the Super Admin may read or manage audit data. */
const requireSuperAdmin = (req, res, next) => {
  if (req.admin?.role === "Super Admin") return next();
  return res.status(403).json({ success: false, message: "Only the Super Admin can access audit logs." });
};

/* Own session (records nothing unless the caller is audited) */
router.post("/heartbeat", protect, heartbeat);
router.post("/logout", protect, logout);

/* Super Admin – read only (no update/delete endpoints for logs) */
const sa = [protect, requireSuperAdmin];
router.get("/admin/overview", sa, overview);
router.get("/admin/realtime", sa, realtime);
router.get("/admin/logins", sa, logins);
router.get("/admin/sessions", sa, sessions);
router.get("/admin/devices", sa, devices);
router.get("/admin/password", sa, passwordEvents);
router.get("/admin/security", sa, securityEvents);
router.get("/admin/activities", sa, activities);
router.get("/admin/activities/:id", sa, activityDetail);
router.get("/admin/filters", sa, filterOptions);
router.get("/admin/subadmins", sa, subAdmins);
router.get("/admin/subadmins/:id", sa, subAdminProfile);
router.get("/admin/export", sa, exportReport);
router.post("/admin/sessions/:sessionId/force-logout", sa, forceLogout);
router.get("/admin/settings", sa, getSettings);
router.put("/admin/settings", sa, updateSettings);

export default router;

import Admin from "../models/Admin.js";
import Department from "../models/Department.js";
import { departmentKeyFromSlug } from "../utils/analytics/analyticsHelpers.js";

/* =========================================================
   WEBSITE ANALYTICS ACCESS
   - Super Admin / other non-Sub-Admin roles: full access.
   - Sub Admin with global "Website Analytics → Full Analytics":
     full access.
   - Sub Admin with department permission "Department Analytics":
     only their departments (req.analyticsScope = ["MCA", ...]).
   level "settings" needs "Website Analytics → Settings & GA4".
========================================================= */

const enabled = (module, subKey) => {
  if (!module) return false;
  const subs = Array.isArray(module.subModules) ? module.subModules : [];
  if (subKey) return subs.some((s) => s?.key === subKey && s?.enabled === true);
  return module.enabled === true || subs.some((s) => s?.enabled === true);
};

export const analyticsAccess = (level = "view") => async (req, res, next) => {
  try {
    if (!req.admin?._id) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }
    const admin = await Admin.findById(req.admin._id).lean();
    if (!admin) return res.status(401).json({ success: false, message: "Admin account not found." });

    if (admin.role !== "Sub Admin") {
      req.analyticsScope = null;
      req.analyticsCanManage = true;
      return next();
    }
    if (admin.isActive === false) {
      return res.status(403).json({ success: false, message: "Your account is inactive." });
    }

    const modules = admin.permissions?.modules || [];
    const wa = modules.find((m) => m?.key === "website-analytics");
    const full = enabled(wa, "overview");
    req.analyticsCanManage = enabled(wa, "settings");

    if (level === "settings") {
      if (req.analyticsCanManage) return next();
      return res.status(403).json({ success: false, message: "You do not have permission to manage analytics settings." });
    }

    if (full) {
      req.analyticsScope = null;
      return next();
    }

    if (level === "department") {
      const keys = [];
      for (const dept of admin.permissions?.departments || []) {
        if (!dept?.enabled) continue;
        const mod = (dept.modules || []).find((m) => m?.key === "analytics");
        if (!enabled(mod)) continue;
        let slug = dept.slug;
        if (!slug && dept.departmentId) {
          slug = (await Department.findById(dept.departmentId).select("slug").lean())?.slug;
        }
        const key = departmentKeyFromSlug(slug);
        if (key) keys.push(key);
      }
      if (keys.length) {
        req.analyticsScope = [...new Set(keys)];
        return next();
      }
    }

    return res.status(403).json({ success: false, message: "You do not have permission to view website analytics." });
  } catch (error) {
    console.error("Analytics access error:", error);
    return res.status(500).json({ success: false, message: "Permission verification failed." });
  }
};

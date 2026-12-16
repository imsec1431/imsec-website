import mongoose from "mongoose";

import Admin from "../models/Admin.js";
import Department from "../models/Department.js";
import DepartmentFaculty from "../models/DepartmentFaculty.js";
import DepartmentEvent from "../models/DepartmentEvent.js";
import CircularNotice from "../models/CircularNotice.js";
import Photo from "../models/Photo.js";
import DepartmentAlumni from "../models/DepartmentAlumni.js";
import Newsletter from "../models/Newsletter.js";
import DepartmentNewsletter from "../models/DepartmentNewsletter.js";
import ContactMessage from "../models/ContactMessage.js";
import AdmissionApplication from "../models/AdmissionApplication.js";
import CareerApplication from "../models/CareerApplication.js";
import {
  AnalyticsEvent,
  AnalyticsSession,
} from "../models/analytics/AnalyticsModels.js";
import { AuditActivityLog } from "../audit/auditModels.js";

/* =========================================================
   ADMIN DASHBOARD SUMMARY
   GET /api/dashboard/summary  (any logged-in admin)
   One request with real counts instead of many public lists.
========================================================= */

const DAY = 24 * 60 * 60 * 1000;

/* Start of today in Asia/Kolkata, as a UTC Date. */
const istTodayStart = () => {
  const key = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return new Date(`${key}T00:00:00+05:30`);
};

/* A failing count must not break the whole dashboard. */
const safe = (promise, fallback = 0) => promise.catch(() => fallback);

const RECENT_SOURCES = [
  { model: DepartmentEvent, type: "Event", field: "title", link: "/imsec-control-center/departments" },
  { model: CircularNotice, type: "Notice", field: "title", link: "/imsec-control-center/academics/circular-notice" },
  { model: DepartmentFaculty, type: "Faculty", field: "name", link: "/imsec-control-center/departments" },
  { model: Photo, type: "Gallery", field: "title", link: "/imsec-control-center/departments" },
  { model: Department, type: "Department", field: "name", link: "/imsec-control-center/departments" },
];

/* =========================================================
   SUB ADMIN / LIMITED ADMIN: only their own data
   - counts only for the departments and modules assigned to them
   - site-wide numbers only when that module is assigned
   - their own recent changes (from the audit trail)
========================================================= */

const isOn = (item) => item?.enabled === true;

const globalAllowed = (admin, moduleKey, subKey) => {
  const module = (admin.permissions?.modules || []).find((m) => m?.key === moduleKey);
  if (!isOn(module)) return false;
  if (!subKey) return true;
  return isOn((module.subModules || []).find((m) => m?.key === subKey));
};

/* Department ids where the given department module is enabled. */
const departmentsWith = (admin, moduleKey) =>
  (admin.permissions?.departments || [])
    .filter((d) => isOn(d) && (!moduleKey || isOn((d.modules || []).find((m) => m?.key === moduleKey))))
    .map((d) => d.departmentId)
    .filter((id) => mongoose.Types.ObjectId.isValid(String(id)))
    .map((id) => new mongoose.Types.ObjectId(String(id)));

const subAdminSummary = async (req, res) => {
  const admin = req.admin;
  const now = Date.now();
  const todayStart = istTodayStart();
  const last30 = new Date(now - 30 * DAY);
  const last7 = new Date(now - 7 * DAY);
  const activeSince = new Date(now - 5 * 60 * 1000);

  const allDepts = departmentsWith(admin);
  const facultyDepts = departmentsWith(admin, "faculty");
  const eventDepts = departmentsWith(admin, "department-events");
  const alumniDepts = departmentsWith(admin, "alumni");
  const newsletterDepts = departmentsWith(admin, "newsletter");

  const canNotices = globalAllowed(admin, "academics", "circular-notice");
  const canNewsletter = globalAllowed(admin, "website-content", "newsletter");
  const canTraffic = globalAllowed(admin, "website-analytics");
  const canMessages = globalAllowed(admin, "website-content", "contact-us");
  const canAdmissions = globalAllowed(admin, "admissions", "applications");
  const canCareers = globalAllowed(admin, "website-content", "careers");
  const isLimitedAdmin = admin.accountType === "admin";

  const when = (ok, run) => (ok ? safe(run()) : Promise.resolve(null));
  const inDepts = (field, ids) => ({ [field]: { $in: ids } });

  const [
    departments,
    faculty,
    events,
    alumni,
    deptNewsletters,
    collegeNewsletters,
    notices,
    visitorsToday,
    visitors30,
    activeNow,
    downloads30,
    messagesNew,
    messagesTotal,
    admissionsNew,
    admissionsWeek,
    careersWeek,
    subAdmins,
    changesToday,
    changes7,
    recentActivity,
    recentDepartments,
  ] = await Promise.all([
    Promise.resolve(allDepts.length),
    when(facultyDepts.length, () => DepartmentFaculty.countDocuments(inDepts("departmentId", facultyDepts))),
    when(eventDepts.length, () => DepartmentEvent.countDocuments(inDepts("departmentId", eventDepts))),
    when(alumniDepts.length, () => DepartmentAlumni.countDocuments(inDepts("department", alumniDepts))),
    when(newsletterDepts.length, () => DepartmentNewsletter.countDocuments(inDepts("department", newsletterDepts))),
    when(canNewsletter, () => Newsletter.countDocuments({})),
    when(canNotices, () => CircularNotice.countDocuments({})),
    when(canTraffic, () => AnalyticsSession.distinct("visitorId", { startedAt: { $gte: todayStart } }).then((v) => v.length)),
    when(canTraffic, () => AnalyticsSession.distinct("visitorId", { startedAt: { $gte: last30 } }).then((v) => v.length)),
    when(canTraffic, () => AnalyticsSession.countDocuments({ lastSeenAt: { $gte: activeSince } })),
    when(canTraffic, () => AnalyticsEvent.countDocuments({ name: "file_download", ts: { $gte: last30 } })),
    when(canMessages, () => ContactMessage.countDocuments({ status: "New" })),
    when(canMessages, () => ContactMessage.countDocuments({})),
    when(canAdmissions, () => AdmissionApplication.countDocuments({ status: "Submitted" })),
    when(canAdmissions, () => AdmissionApplication.countDocuments({ createdAt: { $gte: last7 } })),
    when(canCareers, () => CareerApplication.countDocuments({ createdAt: { $gte: last7 } })),
    when(isLimitedAdmin, () => Admin.countDocuments({ role: "Sub Admin", accountType: { $ne: "admin" } })),
    safe(AuditActivityLog.countDocuments({ adminId: admin._id, ts: { $gte: todayStart }, action: { $ne: "failed_request" } })),
    safe(AuditActivityLog.countDocuments({ adminId: admin._id, ts: { $gte: last7 }, action: { $ne: "failed_request" } })),
    safe(
      AuditActivityLog.find({ adminId: admin._id, action: { $in: ["created", "updated", "deleted", "file_uploaded"] } })
        .sort({ ts: -1 })
        .limit(8)
        .select("module action recordLabel recordId files ts")
        .lean(),
      [],
    ),
    allDepts.length
      ? safe(Department.find({ _id: { $in: allDepts } }).sort({ name: 1 }).select("name code slug status updatedAt").lean(), [])
      : Promise.resolve([]),
  ]);

  const anyNewsletter = deptNewsletters !== null || collegeNewsletters !== null;

  return res.json({
    success: true,
    data: {
      scope: "own",
      counts: {
        departments,
        activeDepartments: recentDepartments.filter((d) => d.status !== "Inactive").length,
        faculty,
        events,
        notices,
        gallery: null,
        alumni,
        newsletters: anyNewsletter ? (deptNewsletters || 0) + (collegeNewsletters || 0) : null,
      },
      traffic: canTraffic ? { visitorsToday, visitors30, activeNow, downloads30 } : null,
      inbox: canMessages || canAdmissions || canCareers
        ? { messagesNew, messagesTotal, admissionsNew, admissionsWeek, careersWeek }
        : null,
      admins: isLimitedAdmin ? { subAdmins, limitedAdmins: 0 } : null,
      mine: {
        changesToday,
        changes7,
        lastLogin: admin.lastLogin || null,
        lastPasswordChange: admin.lastPasswordChange || null,
      },
      recentUpdates: recentActivity.map((row) => ({
        _id: row._id,
        type: row.module || "Content",
        title: row.recordLabel || (row.files || []).map((f) => f.name).join(", ") || row.recordId || "(untitled)",
        updatedAt: row.ts,
        action: row.action,
        isNew: row.action === "created",
        link: "/imsec-control-center/dashboard",
      })),
      recentDepartments,
      system: {
        database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
        uptimeSec: Math.round(process.uptime()),
        serverTime: new Date(),
      },
    },
  });
};

export const getDashboardSummary = async (req, res) => {
  try {
    if (req.admin?.role === "Sub Admin") return await subAdminSummary(req, res);

    const now = Date.now();
    const todayStart = istTodayStart();
    const last30 = new Date(now - 30 * DAY);
    const last7 = new Date(now - 7 * DAY);
    const activeSince = new Date(now - 5 * 60 * 1000);
    const isMainAdmin = req.admin?.role !== "Sub Admin";

    const [
      departments,
      activeDepartments,
      faculty,
      departmentEvents,
      notices,
      gallery,
      alumni,
      newsletters,
      departmentNewsletters,
      messagesNew,
      messagesTotal,
      admissionsNew,
      admissionsWeek,
      careersWeek,
      visitorsToday,
      visitors30,
      activeNow,
      downloads30,
      subAdmins,
      limitedAdmins,
    ] = await Promise.all([
      safe(Department.countDocuments({})),
      safe(Department.countDocuments({ status: { $ne: "Inactive" } })),
      safe(DepartmentFaculty.countDocuments({})),
      safe(DepartmentEvent.countDocuments({})),
      safe(CircularNotice.countDocuments({})),
      safe(Photo.countDocuments({})),
      safe(DepartmentAlumni.countDocuments({})),
      safe(Newsletter.countDocuments({})),
      safe(DepartmentNewsletter.countDocuments({})),
      safe(ContactMessage.countDocuments({ status: "New" })),
      safe(ContactMessage.countDocuments({})),
      safe(AdmissionApplication.countDocuments({ status: "Submitted" })),
      safe(AdmissionApplication.countDocuments({ createdAt: { $gte: last7 } })),
      safe(CareerApplication.countDocuments({ createdAt: { $gte: last7 } })),
      safe(AnalyticsSession.distinct("visitorId", { startedAt: { $gte: todayStart } }).then((v) => v.length)),
      safe(AnalyticsSession.distinct("visitorId", { startedAt: { $gte: last30 } }).then((v) => v.length)),
      safe(AnalyticsSession.countDocuments({ lastSeenAt: { $gte: activeSince } })),
      safe(AnalyticsEvent.countDocuments({ name: "file_download", ts: { $gte: last30 } })),
      isMainAdmin ? safe(Admin.countDocuments({ role: "Sub Admin", accountType: { $ne: "admin" } })) : null,
      isMainAdmin ? safe(Admin.countDocuments({ role: "Sub Admin", accountType: "admin" })) : null,
    ]);

    /* Latest updated content across the main modules. */
    const recentLists = await Promise.all(
      RECENT_SOURCES.map(({ model, type, field, link }) =>
        safe(
          model
            .find({})
            .sort({ updatedAt: -1 })
            .limit(5)
            .select(`${field} updatedAt createdAt`)
            .lean()
            .then((rows) =>
              rows.map((row) => ({
                _id: row._id,
                type,
                title: row[field] || "(untitled)",
                updatedAt: row.updatedAt || row.createdAt || null,
                isNew:
                  row.createdAt &&
                  row.updatedAt &&
                  Math.abs(new Date(row.updatedAt) - new Date(row.createdAt)) < 2000,
                link,
              })),
            ),
          [],
        ),
      ),
    );

    const recentUpdates = recentLists
      .flat()
      .filter((row) => row.updatedAt)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 8);

    const recentDepartments = await safe(
      Department.find({})
        .sort({ updatedAt: -1 })
        .limit(6)
        .select("name code slug status updatedAt")
        .lean(),
      [],
    );

    return res.json({
      success: true,
      data: {
        counts: {
          departments,
          activeDepartments,
          faculty,
          events: departmentEvents,
          notices,
          gallery,
          alumni,
          newsletters: newsletters + departmentNewsletters,
        },
        traffic: {
          visitorsToday,
          visitors30,
          activeNow,
          downloads30,
        },
        inbox: {
          messagesNew,
          messagesTotal,
          admissionsNew,
          admissionsWeek,
          careersWeek,
        },
        admins: isMainAdmin ? { subAdmins, limitedAdmins } : null,
        recentUpdates,
        recentDepartments,
        system: {
          database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
          uptimeSec: Math.round(process.uptime()),
          serverTime: new Date(),
        },
      },
    });
  } catch (error) {
    console.error("Dashboard summary error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard information.",
    });
  }
};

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

export const getDashboardSummary = async (req, res) => {
  try {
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

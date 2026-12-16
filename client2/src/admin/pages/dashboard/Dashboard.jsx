import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBuilding,
  FaBullhorn,
  FaCalendarAlt,
  FaChartLine,
  FaCheckCircle,
  FaClock,
  FaDatabase,
  FaDownload,
  FaEnvelope,
  FaExclamationTriangle,
  FaEye,
  FaFileAlt,
  FaImages,
  FaNewspaper,
  FaSpinner,
  FaSyncAlt,
  FaUserGraduate,
  FaUserShield,
  FaUsers,
} from "react-icons/fa";

import DashboardSection from "../../components/ui/DashboardSection";
import { useAuth } from "../../context/AuthContext";
import { getConfiguredApiBase } from "../../utils/adminHttp";
import "./Dashboard.css";

/* =========================================================
   ADMIN DASHBOARD
   Real counts from GET /api/dashboard/summary
========================================================= */

const BASE = "/imsec-control-center";

const fmt = (n) => (n === null || n === undefined ? "—" : Number(n).toLocaleString("en-IN"));

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";

const fmtUptime = (sec) => {
  const s = Number(sec) || 0;
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m}m`;
  return `${m}m`;
};

const StatCard = ({ title, value, hint, icon, color, to, hidden }) => {
  if (hidden) return null;
  const body = (
    <>
      <div className="card-icon" style={{ color }}>{icon}</div>
      <h3>{value}</h3>
      <p>{title}</p>
      {hint && <small className="dashboard-card-hint">{hint}</small>}
    </>
  );
  return to ? (
    <Link to={to} className="dashboard-card dashboard-card-link" style={{ borderTop: `5px solid ${color}` }}>
      {body}
    </Link>
  ) : (
    <div className="dashboard-card" style={{ borderTop: `5px solid ${color}` }}>
      {body}
    </div>
  );
};

const Dashboard = () => {
  const { admin } = useAuth() || {};
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (silent = false) => {
    try {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError("");
      const response = await fetch(`${getConfiguredApiBase()}/api/dashboard/summary`);
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === false) {
        throw new Error(result.message || `Request failed (${response.status})`);
      }
      setData(result.data);
    } catch (err) {
      setError(err.message || "Unable to load dashboard information.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <FaSpinner className="dashboard-spinner" />
        <h3>Loading Dashboard...</h3>
        <p>Please wait while the latest website information is being loaded.</p>
      </div>
    );
  }

  const c = data?.counts || {};
  const t = data?.traffic;
  const inbox = data?.inbox;
  const mine = data?.mine;
  const isOwnScope = data?.scope === "own";
  const has = (v) => v !== null && v !== undefined;
  const online = data?.system?.database === "Connected";

  const quickActions = [
    { title: "Manage Departments", description: "Overview, faculty, events, alumni and more", path: `${BASE}/departments`, icon: <FaBuilding /> },
    { title: "Circulars & Notices", description: "Publish academic and campus notices", path: `${BASE}/academics/circular-notice`, icon: <FaBullhorn /> },
    { title: "News Ticker", description: "Update the scrolling news on the home page", path: `${BASE}/news-ticker`, icon: <FaNewspaper /> },
    { title: "Website Analytics", description: "Visitors, pages and downloads", path: `${BASE}/website-analytics`, icon: <FaChartLine /> },
  ];

  const visibleActions = isOwnScope
    ? [
        ...(data?.recentDepartments || []).slice(0, 4).map((d) => ({
          title: d.name,
          description: "Open your department",
          path: `${BASE}/departments/${d.slug || d._id}`,
          icon: <FaBuilding />,
        })),
        ...(t ? [quickActions[3]] : []),
      ]
    : quickActions;

  return (
    <div className="admin-dashboard">
      {/* HEADER */}
      <div className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">IMSEC CONTROL CENTER</span>
          <h1 className="page-title">Dashboard</h1>
          <p className="dashboard-subtitle">
            Welcome{admin?.name ? `, ${admin.name}` : ""}.{" "}
            {isOwnScope
              ? "This dashboard shows only the departments and modules assigned to you."
              : "Manage and monitor the IMS Engineering College website from one place."}
          </p>
        </div>

        <div className={`dashboard-status ${online ? "" : "is-down"}`}>
          {online ? <FaCheckCircle /> : <FaExclamationTriangle />}
          <div>
            <strong>{data ? (online ? "System Online" : "Database Offline") : "Status unknown"}</strong>
            <span>
              {data ? `Updated ${fmtDate(data.system.serverTime)}` : "Dashboard data could not be loaded"}
            </span>
          </div>
          <button type="button" className="dashboard-refresh" onClick={() => load(true)} disabled={refreshing} aria-label="Refresh dashboard" title="Refresh">
            <FaSyncAlt className={refreshing ? "is-spinning" : ""} />
          </button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="dashboard-alert">
          <FaExclamationTriangle />
          <div>
            <strong>Dashboard data could not be loaded.</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {data && (
        <>
          {/* WEBSITE CONTENT */}
          <section className="dashboard-statistics">
            <div className="dashboard-grid">
              <StatCard title={isOwnScope ? "My Departments" : "Departments"} value={fmt(c.departments)} hint={`${fmt(c.activeDepartments)} active`} icon={<FaBuilding />} color="#0A2E5C" to={`${BASE}/departments`} />
              <StatCard hidden={!has(c.faculty)} title="Faculty" value={fmt(c.faculty)} hint={isOwnScope ? "In your departments" : "All departments"} icon={<FaUsers />} color="#198754" to={`${BASE}/departments`} />
              <StatCard hidden={!has(c.events)} title="Department Events" value={fmt(c.events)} icon={<FaCalendarAlt />} color="#6f42c1" to={`${BASE}/departments`} />
              <StatCard hidden={!has(c.notices)} title="Notices" value={fmt(c.notices)} icon={<FaBullhorn />} color="#ffc107" to={`${BASE}/academics/circular-notice`} />
              <StatCard hidden={!has(c.gallery)} title="Gallery Images" value={fmt(c.gallery)} icon={<FaImages />} color="#0dcaf0" />
              <StatCard hidden={!has(c.alumni)} title="Alumni" value={fmt(c.alumni)} hint="Department alumni" icon={<FaUserGraduate />} color="#d63384" to={`${BASE}/departments`} />
              <StatCard hidden={!has(c.newsletters)} title="Newsletters" value={fmt(c.newsletters)} hint={isOwnScope ? "Assigned to you" : "College + departments"} icon={<FaNewspaper />} color="#fd7e14" to={`${BASE}/newsletter`} />
              {data.admins && (
                <StatCard
                  title="Sub Admins"
                  value={fmt(data.admins.subAdmins + data.admins.limitedAdmins)}
                  hint={isOwnScope ? "You can manage these" : `${fmt(data.admins.limitedAdmins)} Admin · ${fmt(data.admins.subAdmins)} Sub Admin`}
                  icon={<FaUserShield />}
                  color="#dc3545"
                  to={`${BASE}/sub-admins`}
                />
              )}
            </div>
          </section>

          {/* MY ACTIVITY (Sub Admin / Admin) */}
          {mine && (
            <DashboardSection title="My Activity">
              <div className="dashboard-grid">
                <StatCard title="My Changes Today" value={fmt(mine.changesToday)} icon={<FaClock />} color="#0A2E5C" />
                <StatCard title="My Changes (7 days)" value={fmt(mine.changes7)} icon={<FaChartLine />} color="#198754" />
                <StatCard title="Last Login" value={fmtDate(mine.lastLogin)} icon={<FaCheckCircle />} color="#2563eb" />
                <StatCard title="Password Last Changed" value={fmtDate(mine.lastPasswordChange)} icon={<FaUserShield />} color="#f58220" to={`${BASE}/change-password`} />
              </div>
            </DashboardSection>
          )}

          {/* TRAFFIC + INBOX */}
          {(t || inbox) && (
          <DashboardSection title={t && inbox ? "Website Traffic & Inbox" : t ? "Website Traffic" : "Inbox"}>
            <div className="dashboard-grid">
              {t && (<>
              <StatCard title="Visitors Today" value={fmt(t.visitorsToday)} hint={`${fmt(t.activeNow)} on the site now`} icon={<FaEye />} color="#2563eb" to={`${BASE}/website-analytics`} />
              <StatCard title="Visitors (30 days)" value={fmt(t.visitors30)} icon={<FaChartLine />} color="#0891b2" to={`${BASE}/website-analytics`} />
              <StatCard title="Downloads (30 days)" value={fmt(t.downloads30)} hint="PDF / file downloads" icon={<FaDownload />} color="#20c997" to={`${BASE}/website-analytics?tab=events`} />
              </>)}
              {inbox && (<>
              <StatCard hidden={!has(inbox.messagesNew)} title="New Messages" value={fmt(inbox.messagesNew)} hint={`${fmt(inbox.messagesTotal)} total`} icon={<FaEnvelope />} color="#f58220" to={`${BASE}/contact-us`} />
              <StatCard hidden={!has(inbox.admissionsNew)} title="New Admission Applications" value={fmt(inbox.admissionsNew)} hint={`${fmt(inbox.admissionsWeek)} in the last 7 days`} icon={<FaFileAlt />} color="#9333ea" to={`${BASE}/admissions/applications`} />
              <StatCard hidden={!has(inbox.careersWeek)} title="Career Applications" value={fmt(inbox.careersWeek)} hint="Last 7 days" icon={<FaUserGraduate />} color="#64748b" to={`${BASE}/careers`} />
              </>)}
            </div>
          </DashboardSection>
          )}

          {/* QUICK ACTIONS */}
          {visibleActions.length > 0 && (
          <DashboardSection title="Quick Actions">
            <div className="dashboard-quick-grid">
              {visibleActions.map((item) => (
                <Link to={item.path} className="dashboard-quick-card" key={item.title}>
                  <div className="dashboard-quick-icon">{item.icon}</div>
                  <div className="dashboard-quick-content">
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                  <FaArrowRight className="dashboard-quick-arrow" />
                </Link>
              ))}
            </div>
          </DashboardSection>
          )}

          {/* RECENT UPDATES */}
          <DashboardSection title={isOwnScope ? "My Recent Activity" : "Recently Updated Content"}>
            {data.recentUpdates.length === 0 ? (
              <div className="dashboard-empty">
                <FaClock />
                <h4>{isOwnScope ? "No activity yet" : "No recent updates"}</h4>
                <p>Content you add or edit will appear here.</p>
              </div>
            ) : (
              <div className="dashboard-department-list">
                {data.recentUpdates.map((item) => (
                  <div className="dashboard-department-item" key={`${item.type}-${item._id}`}>
                    <div className="dashboard-department-icon">
                      <FaClock />
                    </div>
                    <div className="dashboard-department-info">
                      <h4>{item.title}</h4>
                      <span>
                        {item.type} · {fmtDate(item.updatedAt)}
                      </span>
                    </div>
                    <span className={item.action === "deleted" ? "dashboard-badge inactive" : "dashboard-badge active"}>
                      {item.action === "deleted" ? "Deleted" : item.action === "file_uploaded" ? "Uploaded" : item.isNew ? "Added" : "Updated"}
                    </span>
                    {!isOwnScope && (
                      <Link to={item.link} className="dashboard-view-btn">
                        Open
                        <FaArrowRight />
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </DashboardSection>

          {/* DEPARTMENTS */}
          <DashboardSection title={isOwnScope ? "My Departments" : "Departments"}>
            {data.recentDepartments.length === 0 ? (
              <div className="dashboard-empty">
                <FaBuilding />
                <h4>No departments available</h4>
                <p>{isOwnScope ? "No department is assigned to your account." : "Add departments from Department Management."}</p>
                {!isOwnScope && (
                  <Link to={`${BASE}/departments`} className="dashboard-primary-btn">
                    Manage Departments
                  </Link>
                )}
              </div>
            ) : (
              <div className="dashboard-department-list">
                {data.recentDepartments.map((department) => (
                  <div className="dashboard-department-item" key={department._id}>
                    <div className="dashboard-department-icon">
                      <FaBuilding />
                    </div>
                    <div className="dashboard-department-info">
                      <h4>{department.name || "Department"}</h4>
                      <span>
                        {department.code || department.slug} · updated {fmtDate(department.updatedAt)}
                      </span>
                    </div>
                    <span className={department.status === "Inactive" ? "dashboard-badge inactive" : "dashboard-badge active"}>
                      {department.status || "Active"}
                    </span>
                    <Link to={`${BASE}/departments/${department.slug || department._id}`} className="dashboard-view-btn">
                      View
                      <FaArrowRight />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </DashboardSection>

          {/* SYSTEM */}
          <DashboardSection title="System Information">
            <div className="dashboard-system-grid">
              <div className="system-info-card">
                <div className={`system-info-icon ${online ? "online" : ""}`}>
                  <FaDatabase />
                </div>
                <div>
                  <span>Database</span>
                  <strong>{data.system.database}</strong>
                </div>
              </div>
              <div className="system-info-card">
                <div className="system-info-icon online">
                  <FaCheckCircle />
                </div>
                <div>
                  <span>API Server</span>
                  <strong>Running</strong>
                </div>
              </div>
              <div className="system-info-card">
                <div className="system-info-icon">
                  <FaClock />
                </div>
                <div>
                  <span>Server Uptime</span>
                  <strong>{fmtUptime(data.system.uptimeSec)}</strong>
                </div>
              </div>
              <div className="system-info-card">
                <div className="system-info-icon">
                  <FaUserShield />
                </div>
                <div>
                  <span>Signed in as</span>
                  <strong>{admin?.role === "Sub Admin" && admin?.accountType === "admin" ? "Admin" : admin?.role || "—"}</strong>
                </div>
              </div>
            </div>
          </DashboardSection>
        </>
      )}
    </div>
  );
};

export default Dashboard;

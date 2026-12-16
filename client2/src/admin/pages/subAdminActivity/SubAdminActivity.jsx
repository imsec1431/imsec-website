import React, { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  FaBolt,
  FaCog,
  FaDesktop,
  FaEdit,
  FaFileExport,
  FaKey,
  FaMoon,
  FaShieldAlt,
  FaSignInAlt,
  FaSun,
  FaThLarge,
  FaUserClock,
  FaUserShield,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { PRESETS, StateBox, presetRange } from "../websiteAnalytics/waCommon";
import { ActivityDrawer, useAudit } from "./saCommon";
import {
  ActivitiesSection,
  DevicesSection,
  ExportSection,
  LoginsSection,
  OverviewSection,
  PasswordSection,
  ProfilesSection,
  RealtimeSection,
  SecuritySection,
  SessionsSection,
  SettingsSection,
} from "./saSections";
import "../websiteAnalytics/website-analytics.css";
import "./sub-admin-activity.css";

/* =========================================================
   SUB-ADMIN ACTIVITY & AUDIT LOGS  (Super Admin only)
   /imsec-control-center/sub-admin-activity?tab=overview
========================================================= */

const SECTIONS = [
  { key: "overview", label: "Overview", icon: FaThLarge },
  { key: "realtime", label: "Real-Time Activity", icon: FaBolt, noFilters: true },
  { key: "logins", label: "Login & Logout History", icon: FaSignInAlt },
  { key: "sessions", label: "Session Monitoring", icon: FaUserClock },
  { key: "devices", label: "Device & Browser History", icon: FaDesktop },
  { key: "password", label: "Password Activity", icon: FaKey },
  { key: "activities", label: "Content Modification Logs", icon: FaEdit },
  { key: "security", label: "Security Events", icon: FaShieldAlt },
  { key: "profiles", label: "Individual Sub-Admin Reports", icon: FaUserShield },
  { key: "export", label: "Export Reports", icon: FaFileExport },
  { key: "settings", label: "Audit Settings", icon: FaCog, noFilters: true },
];

const THEME_KEY = "imsec_audit_theme";

export default function SubAdminActivity() {
  const { admin } = useAuth() || {};
  const isSuperAdmin = admin?.role === "Super Admin";
  const [params, setParams] = useSearchParams();
  const [preset, setPreset] = useState("7d");
  const [custom, setCustom] = useState(() => presetRange("7d"));
  const [adminId, setAdminId] = useState("");
  const [department, setDepartment] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [activityId, setActivityId] = useState("");
  const [dark, setDark] = useState(() => localStorage.getItem(THEME_KEY) === "dark");

  const { data: options } = useAudit("filters", {}, { enabled: isSuperAdmin });

  const active = SECTIONS.find((s) => s.key === params.get("tab")) || SECTIONS[0];
  const profileId = params.get("admin") || "";
  const openTab = (key) => setParams({ tab: key });
  const openProfile = useCallback((id) => setParams(id ? { tab: "profiles", admin: String(id) } : { tab: "profiles" }), [setParams]);
  const closeDrawer = useCallback(() => setActivityId(""), []);

  const base = preset === "custom" ? custom : presetRange(preset);
  const query = useMemo(
    () => ({ from: base.from, to: base.to, adminId, department, search }),
    [base.from, base.to, adminId, department, search],
  );

  const toggleTheme = () => {
    setDark((d) => {
      localStorage.setItem(THEME_KEY, d ? "light" : "dark");
      return !d;
    });
  };

  if (!isSuperAdmin) {
    return (
      <div className="wa-page">
        <StateBox type="error" message="Only the Super Admin can view Sub-Admin activity and audit logs." />
      </div>
    );
  }

  const props = { query, options, openProfile, openActivity: setActivityId, profileId };
  const showFilters = !active.noFilters;

  return (
    <div className={`wa-page sa-page ${dark ? "sa-dark" : ""}`}>
      <header className="wa-header">
        <div>
          <span className="wa-eyebrow">Sub-Admin Activity &amp; Audit Logs</span>
          <h1>{active.label}</h1>
          <p>Every Sub-Admin login, session, password and content change · Asia/Kolkata time · Super Admin activity is never recorded</p>
        </div>
        <button type="button" className="sa-themeBtn" onClick={toggleTheme} aria-label={dark ? "Light mode" : "Dark mode"}>
          {dark ? <FaSun /> : <FaMoon />} {dark ? "Light" : "Dark"}
        </button>
      </header>

      {showFilters && (
        <div className="sa-filterBar">
          <select value={preset} onChange={(e) => setPreset(e.target.value)} aria-label="Date range">
            {PRESETS.map(([key, text]) => (
              <option key={key} value={key}>{text}</option>
            ))}
          </select>
          {preset === "custom" && (
            <>
              <input type="date" value={custom.from} max={custom.to} onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))} aria-label="From" />
              <input type="date" value={custom.to} min={custom.from} onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))} aria-label="To" />
            </>
          )}
          {active.key !== "profiles" && (
            <select value={adminId} onChange={(e) => setAdminId(e.target.value)} aria-label="Sub-Admin">
              <option value="">All Sub-Admins</option>
              {(options?.admins || []).map((a) => (
                <option key={a._id} value={a._id}>{a.name}</option>
              ))}
            </select>
          )}
          <select value={department} onChange={(e) => setDepartment(e.target.value)} aria-label="Department">
            <option value="">All departments</option>
            {(options?.departments || []).map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearch(searchInput.trim());
            }}
          >
            <input type="search" placeholder="Search name, email, record…" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} onBlur={() => setSearch(searchInput.trim())} aria-label="Search" />
          </form>
        </div>
      )}

      <div className="wa-layout">
        <nav className="wa-nav" aria-label="Audit sections">
          {SECTIONS.map(({ key, label, icon: Icon }, idx) => (
            <button key={key} type="button" className={active.key === key ? "is-active" : ""} onClick={() => openTab(key)}>
              <span className="wa-navNum">{idx + 1}</span>
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
          <div className="wa-navNote">
            <FaShieldAlt /> Logs are read-only. Passwords, OTPs and tokens are never stored.
          </div>
        </nav>

        <main className="wa-main" key={active.key}>
          {active.key === "overview" && <OverviewSection {...props} />}
          {active.key === "realtime" && <RealtimeSection {...props} />}
          {active.key === "logins" && <LoginsSection {...props} />}
          {active.key === "sessions" && <SessionsSection {...props} />}
          {active.key === "devices" && <DevicesSection {...props} />}
          {active.key === "password" && <PasswordSection {...props} />}
          {active.key === "activities" && <ActivitiesSection {...props} />}
          {active.key === "security" && <SecuritySection {...props} />}
          {active.key === "profiles" && <ProfilesSection {...props} />}
          {active.key === "export" && <ExportSection {...props} />}
          {active.key === "settings" && <SettingsSection {...props} />}
        </main>
      </div>

      {activityId && <ActivityDrawer id={activityId} onClose={closeDrawer} />}
    </div>
  );
}

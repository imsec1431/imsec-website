import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  FaBolt,
  FaBullseye,
  FaChartPie,
  FaCog,
  FaFileExport,
  FaGlobeAsia,
  FaGoogle,
  FaHandPointer,
  FaLightbulb,
  FaMousePointer,
  FaRoute,
  FaSitemap,
  FaThLarge,
  FaUniversity,
  FaUsers,
} from "react-icons/fa";
import { ANALYTICS_API, PRESETS, StateBox, Skeleton, presetRange, shiftDate } from "./waCommon";
import { AudienceSection, EngagementSection, OverviewSection, PagesSection, RealtimeSection } from "./waSectionsMain";
import {
  AcquisitionSection,
  ConversionsSection,
  DepartmentsSection,
  EventsSection,
  Ga4Section,
  GeoSection,
  InsightsSection,
  ReportsSection,
  SettingsSection,
} from "./waSectionsMore";
import "./website-analytics.css";

/* =========================================================
   WEBSITE ANALYTICS & INTELLIGENCE
   /imsec-control-center/website-analytics?tab=overview
========================================================= */

const SECTIONS = [
  { key: "overview", label: "Overview", icon: FaThLarge, full: true },
  { key: "realtime", label: "Real-Time Analytics", icon: FaBolt, full: true, noRange: true },
  { key: "audience", label: "Audience Overview", icon: FaUsers, full: true },
  { key: "engagement", label: "User Engagement", icon: FaHandPointer, full: true },
  { key: "pages", label: "Pages & Screens", icon: FaSitemap },
  { key: "acquisition", label: "Traffic Acquisition", icon: FaRoute, full: true },
  { key: "events", label: "Events Tracking", icon: FaMousePointer, full: true },
  { key: "conversions", label: "Conversions", icon: FaBullseye, full: true },
  { key: "geo", label: "Geographic Analytics", icon: FaGlobeAsia, full: true },
  { key: "departments", label: "Department Analytics", icon: FaUniversity },
  { key: "insights", label: "AI Insights", icon: FaLightbulb, full: true },
  { key: "reports", label: "Reports & Export", icon: FaFileExport },
  { key: "ga4", label: "GA4 Integration", icon: FaGoogle, full: true },
  { key: "settings", label: "Analytics Settings", icon: FaCog, full: true, noRange: true },
];

export default function WebsiteAnalytics() {
  const [params, setParams] = useSearchParams();
  const [access, setAccess] = useState(null);
  const [accessError, setAccessError] = useState("");
  const [preset, setPreset] = useState("30d");
  const [custom, setCustom] = useState(() => presetRange("30d"));
  const [compareMode, setCompareMode] = useState("previous");
  const [compare, setCompare] = useState(() => {
    const r = presetRange("30d");
    return { from: shiftDate(r.from, -30), to: shiftDate(r.from, -1) };
  });

  useEffect(() => {
    fetch(`${ANALYTICS_API}/admin/access`)
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "You do not have access to Website Analytics.");
        setAccess(result.data);
      })
      .catch((err) => setAccessError(err.message));
  }, []);

  const sections = useMemo(() => (access ? SECTIONS.filter((s) => access.full || !s.full) : []), [access]);
  const requested = params.get("tab");
  const active = sections.find((s) => s.key === requested) || sections[0];
  const openTab = (key) => setParams({ tab: key }, { replace: false });

  const base = preset === "custom" ? custom : presetRange(preset);
  const range = useMemo(
    () => ({
      from: base.from,
      to: base.to,
      ...(compareMode === "custom" ? { compareFrom: compare.from, compareTo: compare.to } : {}),
    }),
    [base.from, base.to, compareMode, compare.from, compare.to],
  );

  if (accessError) {
    return (
      <div className="wa-page">
        <StateBox type="error" message={accessError} />
      </div>
    );
  }
  if (!access) {
    return (
      <div className="wa-page">
        <Skeleton rows={6} />
      </div>
    );
  }

  const props = { range, access, onOpenSettings: () => openTab("settings") };

  return (
    <div className="wa-page">
      <header className="wa-header">
        <div>
          <span className="wa-eyebrow">Website Analytics &amp; Intelligence</span>
          <h1>{active.label}</h1>
          <p>
            First-party analytics for the IMSEC website · Asia/Kolkata time
            {!access.full && ` · Your access: ${access.departments.map((d) => d.key).join(", ")}`}
          </p>
        </div>

        {!active.noRange && (
          <div className="wa-dateBar">
            <select value={preset} onChange={(e) => setPreset(e.target.value)} aria-label="Date range">
              {PRESETS.map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            {preset === "custom" && (
              <>
                <input type="date" value={custom.from} max={custom.to} onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))} aria-label="From" />
                <input type="date" value={custom.to} min={custom.from} onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))} aria-label="To" />
              </>
            )}
            <select value={compareMode} onChange={(e) => setCompareMode(e.target.value)} aria-label="Compare with">
              <option value="previous">vs previous period</option>
              <option value="custom">vs custom range</option>
            </select>
            {compareMode === "custom" && (
              <>
                <input type="date" value={compare.from} max={compare.to} onChange={(e) => setCompare((c) => ({ ...c, from: e.target.value }))} aria-label="Compare from" />
                <input type="date" value={compare.to} min={compare.from} onChange={(e) => setCompare((c) => ({ ...c, to: e.target.value }))} aria-label="Compare to" />
              </>
            )}
          </div>
        )}
      </header>

      <div className="wa-layout">
        <nav className="wa-nav" aria-label="Analytics sections">
          {sections.map(({ key, label, icon: Icon }, idx) => (
            <button key={key} type="button" className={active.key === key ? "is-active" : ""} onClick={() => openTab(key)}>
              <span className="wa-navNum">{idx + 1}</span>
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
          <div className="wa-navNote">
            <FaChartPie /> Data source: IMSEC first-party tracking{access.full ? " + GA4 (separate)" : ""}
          </div>
        </nav>

        <main className="wa-main" key={active.key}>
          {active.key === "overview" && <OverviewSection {...props} />}
          {active.key === "realtime" && <RealtimeSection {...props} />}
          {active.key === "audience" && <AudienceSection {...props} />}
          {active.key === "engagement" && <EngagementSection {...props} />}
          {active.key === "pages" && <PagesSection {...props} initialDepartment={access.full ? "" : access.departments[0]?.key} />}
          {active.key === "acquisition" && <AcquisitionSection {...props} />}
          {active.key === "events" && <EventsSection {...props} />}
          {active.key === "conversions" && <ConversionsSection {...props} />}
          {active.key === "geo" && <GeoSection {...props} />}
          {active.key === "departments" && <DepartmentsSection {...props} />}
          {active.key === "insights" && <InsightsSection {...props} />}
          {active.key === "reports" && <ReportsSection {...props} />}
          {active.key === "ga4" && <Ga4Section {...props} />}
          {active.key === "settings" && <SettingsSection {...props} />}
        </main>
      </div>
    </div>
  );
}

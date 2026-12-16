import React, { useEffect, useState } from "react";
import { FaCheckCircle, FaDownload, FaFileExcel, FaFilePdf, FaLightbulb, FaPlug, FaSave, FaTimesCircle } from "react-icons/fa";
import {
  ANALYTICS_API,
  BarChart,
  Card,
  DataTable,
  DonutChart,
  Guard,
  LineChart,
  PALETTE,
  ShareBars,
  StateBox,
  downloadReport,
  fmtDateTime,
  fmtDuration,
  fmtNum,
  fmtPct,
  useAnalytics,
} from "./waCommon";
import { KpiGrid, PagesSection } from "./waSectionsMain";

const channelColumns = (first) => [
  first,
  { key: "sessions", label: "Sessions", num: true, render: (r) => fmtNum(r.sessions) },
  { key: "users", label: "Users", num: true, render: (r) => fmtNum(r.users) },
  { key: "engagementRate", label: "Engagement", num: true, render: (r) => fmtPct(r.engagementRate) },
  { key: "avgEngagementSec", label: "Avg time", num: true, render: (r) => fmtDuration(r.avgEngagementSec) },
  { key: "conversions", label: "Conversions", num: true, render: (r) => fmtNum(r.conversions) },
];

/* ===================== 6. TRAFFIC ACQUISITION ===================== */
export function AcquisitionSection({ range }) {
  const a = useAnalytics("acquisition", range);
  const d = a.data;
  return (
    <Guard loading={a.loading} error={a.error} empty={d && !d.channels.length} rows={6}>
      {d && (
        <>
          <div className="wa-grid2">
            <Card title="Sessions by channel">
              <DonutChart labels={d.channels.map((c) => c.name)} data={d.channels.map((c) => c.sessions)} />
            </Card>
            <Card title="Channels">
              <DataTable rows={d.channels} columns={channelColumns({ key: "name", label: "Channel" })} />
            </Card>
          </div>
          <Card title="Source / medium">
            <DataTable rows={d.sourceMedium} columns={channelColumns({ key: "source", label: "Source / medium", render: (r) => `${r.source} / ${r.medium}` })} />
          </Card>
          <div className="wa-grid2">
            <Card title="Campaigns (UTM)" subtitle="utm_source, utm_medium, utm_campaign, utm_term, utm_content">
              <DataTable
                rows={d.campaigns}
                empty="No UTM campaigns yet. Add ?utm_source=…&utm_medium=…&utm_campaign=… to shared links."
                columns={channelColumns({ key: "campaign", label: "Campaign", render: (r) => (
                  <div className="wa-pageCell"><strong>{r.campaign}</strong><small>{[r.source, r.medium, r.term, r.content].filter(Boolean).join(" · ")}</small></div>
                ) })}
              />
            </Card>
            <Card title="Referring websites">
              <DataTable rows={d.referrers} columns={channelColumns({ key: "name", label: "Referrer" })} />
            </Card>
          </div>
        </>
      )}
    </Guard>
  );
}

/* ===================== 7. EVENTS ===================== */
export function EventsSection({ range }) {
  const [name, setName] = useState("");
  const e = useAnalytics("events", { ...range, name });
  const d = e.data;
  const dates = d ? [...new Set(d.trend.map((t) => t.date))] : [];
  const names = d ? [...new Set(d.trend.map((t) => t.name))] : [];
  return (
    <Guard loading={e.loading} error={e.error} empty={d && !d.names.length} rows={6}>
      {d && (
        <>
          <Card title="Event trend" subtitle={name ? `Showing: ${name}` : "Top events"}
            actions={name && <button type="button" className="wa-btn is-ghost" onClick={() => setName("")}>Show all events</button>}>
            <LineChart
              labels={dates}
              series={names.map((n, i) => ({ label: n, data: dates.map((dt) => d.trend.find((t) => t.date === dt && t.name === n)?.count || 0), color: PALETTE[i] }))}
            />
          </Card>
          <div className="wa-grid2">
            <Card title="All events" subtitle="Click an event to see details">
              <DataTable
                rows={d.names}
                columns={[
                  { key: "name", label: "Event", render: (r) => (
                    <button type="button" className="wa-linkBtn" onClick={() => setName(r.name)}>
                      {r.name} {r.isConversion && <span className="wa-pill">conversion</span>}
                    </button>
                  ) },
                  { key: "count", label: "Count", num: true, render: (r) => fmtNum(r.count) },
                  { key: "users", label: "Unique users", num: true, render: (r) => fmtNum(r.users) },
                ]}
              />
            </Card>
            <Card title={name ? `Labels for ${name}` : "Recent events"}>
              {name ? (
                <DataTable rows={d.labels} columns={[
                  { key: "label", label: "Label", render: (r) => r.label || "(none)" },
                  { key: "count", label: "Count", num: true },
                  { key: "users", label: "Users", num: true },
                ]} />
              ) : (
                <DataTable rows={d.recent} pageSize={8} columns={[
                  { key: "ts", label: "Time", render: (r) => fmtDateTime(r.ts) },
                  { key: "name", label: "Event" },
                  { key: "label", label: "Label" },
                  { key: "path", label: "Page" },
                ]} />
              )}
            </Card>
          </div>
        </>
      )}
    </Guard>
  );
}

/* ===================== 8. CONVERSIONS ===================== */
export function ConversionsSection({ range, onOpenSettings }) {
  const c = useAnalytics("conversions", range);
  const d = c.data;
  return (
    <Guard loading={c.loading} error={c.error} rows={6}>
      {d && (
        <>
          <div className="wa-statRow">
            <div><span>Total conversions</span><strong>{fmtNum(d.total)}</strong></div>
            <div><span>Conversion rate (sessions)</span><strong>{fmtPct(d.conversionRate)}</strong></div>
            <div className="is-wide">
              <span>Events counted as conversions</span>
              <strong className="wa-pills">{d.conversionEvents.map((n) => <span key={n} className="wa-pill">{n}</span>)}</strong>
              <button type="button" className="wa-linkBtn" onClick={onOpenSettings}>Change in Analytics Settings</button>
            </div>
          </div>
          {!d.total ? (
            <StateBox message="No conversions in this period." />
          ) : (
            <>
              <Card title="Conversion trend">
                <LineChart labels={d.trend.map((t) => t.date)} series={[{ label: "Conversions", data: d.trend.map((t) => t.count), color: "#16a34a" }]} />
              </Card>
              <div className="wa-grid3">
                <Card title="By conversion event"><ShareBars rows={d.byName} valueKey="count" /></Card>
                <Card title="By channel"><ShareBars rows={d.byChannel} valueKey="count" /></Card>
                <Card title="By device"><ShareBars rows={d.byDevice} valueKey="count" /></Card>
              </div>
              <div className="wa-grid2">
                <Card title="By source / medium"><ShareBars rows={d.bySource} valueKey="count" /></Card>
                <Card title="By landing page"><ShareBars rows={d.byLanding} valueKey="count" /></Card>
              </div>
            </>
          )}
        </>
      )}
    </Guard>
  );
}

/* ===================== 9. GEOGRAPHIC ===================== */
export function GeoSection({ range }) {
  const a = useAnalytics("audience", range);
  const ga = useAnalytics("ga4/report", range);
  const total = a.data?.countries.reduce((s, r) => s + r.users, 0) || 0;
  return (
    <>
      <Card title="Visitors by country (first-party, approximate)" subtitle={a.data?.locationNote}>
        <Guard loading={a.loading} error={a.error} empty={a.data && !a.data.countries.length}>
          {a.data && (
            <div className="wa-grid2 is-flat">
              <div className="wa-geoTiles">
                {a.data.countries.slice(0, 12).map((c, i) => (
                  <div key={c.name} className="wa-geoTile" style={{ "--wa-share": `${c.share}%`, "--wa-color": PALETTE[i % PALETTE.length] }}>
                    <strong>{c.name}</strong>
                    <span>{fmtNum(c.users)} users · {c.share}%</span>
                  </div>
                ))}
              </div>
              <DataTable rows={a.data.countries} columns={[
                { key: "name", label: "Country" },
                { key: "users", label: "Users", num: true, render: (r) => fmtNum(r.users) },
                { key: "sessions", label: "Sessions", num: true, render: (r) => fmtNum(r.sessions) },
                { key: "share", label: "Share", num: true, render: (r) => fmtPct(total ? r.share : 0) },
              ]} />
            </div>
          )}
        </Guard>
      </Card>
      <Card title="State & city (Google Analytics 4)" subtitle="Reported by GA4 – shown separately, not added to first-party numbers">
        <Guard loading={ga.loading} error={ga.error}>
          {ga.data?.connected ? (
            <div className="wa-grid2 is-flat">
              <DataTable rows={ga.data.regions} columns={[
                { key: "country", label: "Country" },
                { key: "region", label: "State / region" },
                { key: "activeUsers", label: "Users", num: true },
              ]} />
              <DataTable rows={ga.data.cities} columns={[
                { key: "city", label: "City" },
                { key: "activeUsers", label: "Users", num: true },
              ]} />
            </div>
          ) : (
            <StateBox message="Connect GA4 (GA4 Integration tab) to see state and city data." />
          )}
        </Guard>
      </Card>
    </>
  );
}

/* ===================== 10. DEPARTMENTS ===================== */
export function DepartmentsSection({ range, access }) {
  const [selected, setSelected] = useState(access.full ? "" : access.departments[0]?.key || "");
  const dep = useAnalytics("departments", { ...range, department: selected });
  const d = dep.data;
  return (
    <>
      <Guard loading={dep.loading} error={dep.error} rows={5}>
        {d && (
          <>
            <div className="wa-grid2">
              <Card title="Department-wise traffic">
                <BarChart horizontal height={Math.max(220, d.rows.length * 32)} labels={d.rows.map((r) => r.key)} series={[{ label: "Page views", data: d.rows.map((r) => r.views) }]} />
              </Card>
              <Card title="Departments" subtitle="Click a department for details">
                <DataTable rows={d.rows} pageSize={12} columns={[
                  { key: "name", label: "Department", render: (r) => (
                    <button type="button" className={`wa-linkBtn ${selected === r.key ? "is-active" : ""}`} onClick={() => setSelected(r.key)}>{r.name}</button>
                  ) },
                  { key: "views", label: "Views", num: true, render: (r) => fmtNum(r.views) },
                  { key: "visitors", label: "Visitors", num: true, render: (r) => fmtNum(r.visitors) },
                  { key: "avgTimeSec", label: "Avg time", num: true, render: (r) => fmtDuration(r.avgTimeSec) },
                  { key: "share", label: "Share", num: true, render: (r) => fmtPct(r.share) },
                  { key: "change", label: "vs prev.", num: true, render: (r) => (r.change === null ? "new" : `${r.change > 0 ? "+" : ""}${r.change}%`) },
                ]} />
              </Card>
            </div>
            <div className="wa-grid2">
              <Card title={selected ? `${selected} – daily views` : "Select a department"}>
                {selected ? (
                  <LineChart labels={d.trend.map((t) => t.date)} series={[
                    { label: "Views", data: d.trend.map((t) => t.views) },
                    { label: "Visitors", data: d.trend.map((t) => t.visitors) },
                  ]} />
                ) : (
                  <StateBox message="Choose a department from the table." />
                )}
              </Card>
              <Card title={`Most used department tabs${selected ? ` – ${selected}` : ""}`}>
                <ShareBars rows={d.tabs.map((t) => ({ name: selected ? t.tab : `${t.department} · ${t.tab}`, count: t.clicks }))} valueKey="count" />
              </Card>
            </div>
          </>
        )}
      </Guard>
      {selected && <PagesSection key={selected} range={range} access={{ ...access, departments: access.departments.filter((x) => x.key === selected) }} initialDepartment={selected} />}
    </>
  );
}

/* ===================== 11. INSIGHTS ===================== */
export function InsightsSection({ range }) {
  const i = useAnalytics("insights", range);
  return (
    <Guard loading={i.loading} error={i.error} rows={5}>
      {i.data && (
        <>
          <p className="wa-note">
            Automated insights for {i.data.period}. Every statement is calculated from the tracked data – nothing is estimated or invented.
          </p>
          <div className="wa-insights">
            {i.data.insights.map((x, idx) => (
              <article key={idx} className={`wa-insight is-${x.severity}`}>
                <span className="wa-insightIcon"><FaLightbulb /></span>
                <div>
                  <small>{x.category}</small>
                  <h4>{x.title}</h4>
                  <p>{x.text}</p>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </Guard>
  );
}

/* ===================== 12. REPORTS & EXPORT ===================== */
const REPORTS = [
  ["overview", "Summary (KPIs)"],
  ["timeseries", "Daily trend"],
  ["pages", "Page-wise"],
  ["departments", "Department-wise"],
  ["acquisition", "Traffic acquisition"],
  ["events", "Events"],
  ["conversions", "Conversions"],
  ["audience", "Audience"],
];

export function ReportsSection({ range, access }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const overview = useAnalytics("overview", range, { enabled: access.full });
  const pages = useAnalytics("pages", { ...range, limit: 10 });
  const depts = useAnalytics("departments", range);
  const acq = useAnalytics("acquisition", range, { enabled: access.full });
  const reports = access.full ? REPORTS : REPORTS.filter(([k]) => ["pages", "departments"].includes(k));

  const run = async (report, format) => {
    setBusy(`${report}-${format}`);
    setError("");
    try {
      await downloadReport({ report, format, from: range.from, to: range.to });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <>
      <Card title="Download reports" subtitle={`Date range ${range.from} → ${range.to} (Asia/Kolkata). Use the date filter above for daily, weekly, monthly, quarterly, annual or custom reports.`}>
        {error && <StateBox type="error" message={error} />}
        <div className="wa-reportGrid">
          {reports.map(([key, label]) => (
            <div key={key} className="wa-reportItem">
              <strong>{label}</strong>
              <div>
                <button type="button" className="wa-btn is-ghost" disabled={!!busy} onClick={() => run(key, "csv")}>
                  <FaDownload /> {busy === `${key}-csv` ? "…" : "CSV"}
                </button>
                <button type="button" className="wa-btn" disabled={!!busy} onClick={() => run(key, "xlsx")}>
                  <FaFileExcel /> {busy === `${key}-xlsx` ? "…" : "Excel"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card
        title="Printable report (PDF)"
        subtitle="Opens the print dialog – choose “Save as PDF”."
        actions={<button type="button" className="wa-btn" onClick={() => window.print()}><FaFilePdf /> Download PDF</button>}
        className="wa-printArea"
      >
        <div className="wa-printHeader">
          <h2>IMS Engineering College, Ghaziabad</h2>
          <p>Website Analytics Report · {range.from} to {range.to} · Generated {fmtDateTime(new Date())}</p>
        </div>
        {access.full && overview.data && <KpiGrid data={overview.data} keys={["totalUsers", "totalSessions", "totalPageViews", "avgSessionDurationSec", "engagementRate", "bounceRate", "newVisitors", "returningVisitors"]} />}
        <div className="wa-grid2">
          {access.full && acq.data && (
            <Card title="Traffic channels">
              <ShareBars rows={acq.data.channels} valueKey="sessions" />
            </Card>
          )}
          {depts.data && (
            <Card title="Departments">
              <ShareBars rows={depts.data.rows.map((r) => ({ name: r.name, views: r.views }))} valueKey="views" max={12} />
            </Card>
          )}
        </div>
        {pages.data && (
          <Card title="Top pages">
            <DataTable rows={pages.data.rows} pageSize={10} columns={[
              { key: "path", label: "Page" },
              { key: "views", label: "Views", num: true },
              { key: "visitors", label: "Visitors", num: true },
              { key: "avgTimeOnPageSec", label: "Avg time", num: true, render: (r) => fmtDuration(r.avgTimeOnPageSec) },
            ]} />
          </Card>
        )}
      </Card>
    </>
  );
}

/* ===================== 13. GA4 ===================== */
export function Ga4Section({ range, access }) {
  const status = useAnalytics("ga4/status", {});
  const report = useAnalytics("ga4/report", range);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState("");
  const s = status.data;

  const test = async () => {
    setTesting(true);
    setMessage("");
    try {
      const response = await fetch(`${ANALYTICS_API}/admin/ga4/test`, { method: "POST" });
      const result = await response.json();
      setMessage(result.message);
      status.reload(true);
      report.reload(true);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setTesting(false);
    }
  };

  return (
    <>
      <Card title="Connection" actions={access.canManageSettings && <button type="button" className="wa-btn" onClick={test} disabled={testing}><FaPlug /> {testing ? "Testing…" : "Test connection"}</button>}>
        <Guard loading={status.loading} error={status.error}>
          {s && (
            <div className="wa-statusGrid">
              <div><span>Status</span><strong className={s.lastStatus === "Connected" ? "is-ok" : ""}>{s.lastStatus === "Connected" ? <FaCheckCircle /> : <FaTimesCircle />} {s.lastStatus}</strong></div>
              <div><span>Enabled</span><strong>{s.enabled ? "Yes" : "No"}</strong></div>
              <div><span>Property ID</span><strong>{s.propertyId || "—"}</strong></div>
              <div><span>Measurement ID</span><strong>{s.measurementId || "—"}</strong></div>
              <div><span>Server credentials</span><strong>{s.credentialsConfigured ? `Configured (${s.serviceAccountEmail})` : "Not configured"}</strong></div>
              <div><span>Last sync</span><strong>{fmtDateTime(s.lastSyncAt)}</strong></div>
            </div>
          )}
          {message && <p className="wa-note">{message}</p>}
          <details className="wa-help">
            <summary>How to connect GA4</summary>
            <ol>
              <li>Create a GA4 property and a Web data stream for the website. Copy the <b>Property ID</b> and <b>Measurement ID</b> (G-XXXX).</li>
              <li>In Google Cloud, enable the <b>Google Analytics Data API</b> and create a <b>service account</b> with a JSON key.</li>
              <li>In GA4 Admin → Property access management, add the service-account e-mail as <b>Viewer</b>.</li>
              <li>On the server, set <code>GA4_CREDENTIALS_FILE=/path/key.json</code> (or <code>GA4_CLIENT_EMAIL</code> + <code>GA4_PRIVATE_KEY</code>) in <code>backend/.env</code> and restart the backend. Keys are never sent to the browser.</li>
              <li>Enter the IDs in Analytics Settings, turn GA4 on and press “Test connection”.</li>
            </ol>
          </details>
        </Guard>
      </Card>

      <Guard loading={report.loading} error={report.error}>
        {report.data?.connected ? (
          <>
            <p className="wa-note">GA4-reported metrics (Google's own counting). They are shown separately and are never added to first-party numbers.</p>
            <div className="wa-statRow">
              <div><span>GA4 active users (30 min)</span><strong>{fmtNum(report.data.realtimeActiveUsers)}</strong></div>
              <div><span>Active users</span><strong>{fmtNum(report.data.totals.activeUsers)}</strong></div>
              <div><span>Sessions</span><strong>{fmtNum(report.data.totals.sessions)}</strong></div>
              <div><span>Page views</span><strong>{fmtNum(report.data.totals.screenPageViews)}</strong></div>
              <div><span>Engagement rate</span><strong>{fmtPct(Math.round((report.data.totals.engagementRate || 0) * 1000) / 10)}</strong></div>
              <div><span>Avg session</span><strong>{fmtDuration(report.data.totals.averageSessionDuration)}</strong></div>
            </div>
            <div className="wa-grid2">
              <Card title="GA4 channels">
                <DataTable rows={report.data.channels} columns={[
                  { key: "sessionDefaultChannelGroup", label: "Channel" },
                  { key: "sessions", label: "Sessions", num: true },
                  { key: "activeUsers", label: "Users", num: true },
                ]} />
              </Card>
              <Card title="GA4 top pages">
                <DataTable rows={report.data.pages} columns={[
                  { key: "pagePath", label: "Page" },
                  { key: "screenPageViews", label: "Views", num: true },
                  { key: "activeUsers", label: "Users", num: true },
                ]} />
              </Card>
            </div>
          </>
        ) : (
          <StateBox message="GA4 is not connected yet. First-party analytics work without it." />
        )}
      </Guard>
    </>
  );
}

/* ===================== 14. SETTINGS ===================== */
export function SettingsSection({ access }) {
  const st = useAnalytics("settings", {});
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (st.data) {
      setForm({
        ...st.data,
        conversionEvents: (st.data.conversionEvents || []).join(", "),
        excludedPaths: (st.data.excludedPaths || []).join(", "),
        ga4: { enabled: false, propertyId: "", measurementId: "", ...(st.data.ga4 || {}) },
      });
    }
  }, [st.data]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setGa = (key, value) => setForm((f) => ({ ...f, ga4: { ...f.ga4, [key]: value } }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch(`${ANALYTICS_API}/admin/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trackingEnabled: form.trackingEnabled,
          heartbeatSeconds: Number(form.heartbeatSeconds),
          activeWindowSeconds: Number(form.activeWindowSeconds),
          sessionTimeoutMinutes: Number(form.sessionTimeoutMinutes),
          requireConsent: form.requireConsent,
          respectDoNotTrack: form.respectDoNotTrack,
          conversionEvents: form.conversionEvents,
          excludedPaths: form.excludedPaths,
          ga4: { enabled: form.ga4.enabled, propertyId: form.ga4.propertyId, measurementId: form.ga4.measurementId },
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Save failed.");
      setMessage("Settings saved. Website visitors pick up changes within about 5 minutes.");
      st.reload(true);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const readOnly = !access.canManageSettings;

  return (
    <Guard loading={st.loading || !form} error={st.error} rows={6}>
      {form && (
        <form className="wa-settings" onSubmit={save}>
          {readOnly && <p className="wa-note">You can view these settings. Changing them needs the “Analytics Settings & GA4” permission.</p>}
          <fieldset disabled={readOnly || saving}>
            <Card title="Tracking">
              <label className="wa-check"><input type="checkbox" checked={form.trackingEnabled} onChange={(e) => set("trackingEnabled", e.target.checked)} /> Tracking enabled</label>
              <div className="wa-formGrid">
                <label>Heartbeat interval (seconds)<input type="number" min="5" max="120" value={form.heartbeatSeconds} onChange={(e) => set("heartbeatSeconds", e.target.value)} /></label>
                <label>"Active now" window (seconds)<input type="number" min="15" max="600" value={form.activeWindowSeconds} onChange={(e) => set("activeWindowSeconds", e.target.value)} /></label>
                <label>Session timeout (minutes)<input type="number" min="5" max="240" value={form.sessionTimeoutMinutes} onChange={(e) => set("sessionTimeoutMinutes", e.target.value)} /></label>
              </div>
              <label>Excluded paths (comma separated)<input type="text" value={form.excludedPaths} onChange={(e) => set("excludedPaths", e.target.value)} /></label>
            </Card>
            <Card title="Privacy">
              <label className="wa-check"><input type="checkbox" checked={form.requireConsent} onChange={(e) => set("requireConsent", e.target.checked)} /> Ask visitors for consent before tracking (shows a banner)</label>
              <label className="wa-check"><input type="checkbox" checked={form.respectDoNotTrack} onChange={(e) => set("respectDoNotTrack", e.target.checked)} /> Respect browser “Do Not Track” / Global Privacy Control</label>
              <p className="wa-note">No IP addresses, form values, passwords or search text are stored. Raw records are deleted automatically after 400 days; daily summaries are kept.</p>
            </Card>
            <Card title="Conversions" subtitle="Event names that count as conversions">
              <label>Conversion events (comma separated)
                <input type="text" value={form.conversionEvents} onChange={(e) => set("conversionEvents", e.target.value)} />
              </label>
              <p className="wa-note">Available automatic events: form_submit, enquiry_submit, contact_submit, prospectus_download, brochure_download, notice_download, pdf_download, file_download, cta_click, outbound_click, phone_click, email_click.</p>
            </Card>
            <Card title="Google Analytics 4">
              <label className="wa-check"><input type="checkbox" checked={form.ga4.enabled} onChange={(e) => setGa("enabled", e.target.checked)} /> Enable GA4 (adds the GA4 tag to the website and reads GA4 reports)</label>
              <div className="wa-formGrid">
                <label>GA4 Property ID<input type="text" placeholder="412345678" value={form.ga4.propertyId} onChange={(e) => setGa("propertyId", e.target.value)} /></label>
                <label>Measurement ID<input type="text" placeholder="G-XXXXXXXXXX" value={form.ga4.measurementId} onChange={(e) => setGa("measurementId", e.target.value)} /></label>
              </div>
              <p className="wa-note">API credentials are set on the server (backend/.env) – see the GA4 Integration tab.</p>
            </Card>
          </fieldset>
          {!readOnly && (
            <div className="wa-saveBar">
              {message && <span>{message}</span>}
              <button type="submit" className="wa-btn" disabled={saving}><FaSave /> {saving ? "Saving…" : "Save settings"}</button>
            </div>
          )}
        </form>
      )}
    </Guard>
  );
}

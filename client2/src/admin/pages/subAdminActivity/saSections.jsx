import React, { useEffect, useMemo, useState } from "react";
import {
  FaBolt,
  FaClock,
  FaDoorOpen,
  FaEdit,
  FaExclamationTriangle,
  FaFileCsv,
  FaFileExcel,
  FaFilePdf,
  FaKey,
  FaSave,
  FaSignInAlt,
  FaSignOutAlt,
  FaUserClock,
  FaUserShield,
  FaUsers,
} from "react-icons/fa";
import {
  BarChart,
  Card,
  DataTable,
  DonutChart,
  Guard,
  KpiCard,
  LineChart,
  StateBox,
  fmtDateTime,
  fmtNum,
  fmtTime,
} from "../websiteAnalytics/waCommon";
import {
  Badge,
  ServerTable,
  Who,
  auditFetch,
  deviceText,
  exportAudit,
  fmtDuration,
  label,
  sessionEnd,
  useAudit,
} from "./saCommon";

/* =========================================================
   1. OVERVIEW
========================================================= */
export const OverviewSection = ({ query, openProfile }) => {
  const { data: d, loading, error } = useAudit("overview", query, { refreshMs: 60000 });
  return (
    <Guard loading={loading && !d} error={error} rows={8}>
      {d && (
        <>
          <div className="wa-kpiGrid">
            <KpiCard icon={FaUsers} label="Total Sub-Admins" value={fmtNum(d.kpis.totalSubAdmins)} />
            <KpiCard icon={FaBolt} label="Active right now" value={fmtNum(d.kpis.activeNow)} live />
            <KpiCard icon={FaSignInAlt} label="Today's logins" value={fmtNum(d.kpis.todaysLogins)} />
            <KpiCard icon={FaSignOutAlt} label="Today's logouts / session ends" value={fmtNum(d.kpis.todaysLogouts)} />
            <KpiCard icon={FaDoorOpen} label="Sessions (period)" value={fmtNum(d.kpis.totalSessions)} />
            <KpiCard icon={FaClock} label="Avg. session duration" value={fmtDuration(d.kpis.avgSessionSec)} />
            <KpiCard icon={FaUserClock} label="Avg. active time" value={fmtDuration(d.kpis.avgActiveSec)} hint="Time with the admin tab open and visible" />
            <KpiCard icon={FaKey} label="Password events" value={fmtNum(d.kpis.passwordChanges)} />
            <KpiCard icon={FaExclamationTriangle} label="Failed logins" value={fmtNum(d.kpis.failedLogins)} />
            <KpiCard icon={FaUserShield} label="Security events" value={fmtNum(d.kpis.securityEvents)} />
            <KpiCard icon={FaEdit} label="Activities today" value={fmtNum(d.kpis.activitiesToday)} />
          </div>
          <div className="wa-grid2">
            <Card title="Logins per day" subtitle="Successful vs failed">
              {d.loginsByDay.length ? (
                <LineChart
                  labels={d.loginsByDay.map((r) => r.date.slice(5))}
                  series={[
                    { label: "Successful", data: d.loginsByDay.map((r) => r.success), color: "#16a34a" },
                    { label: "Failed", data: d.loginsByDay.map((r) => r.failed), color: "#dc2626" },
                  ]}
                />
              ) : (
                <StateBox message="No logins in this period." />
              )}
            </Card>
            <Card title="Content activity per day">
              {d.activityByDay.length ? (
                <BarChart labels={d.activityByDay.map((r) => r.date.slice(5))} series={[{ label: "Activities", data: d.activityByDay.map((r) => r.count) }]} />
              ) : (
                <StateBox message="No content changes in this period." />
              )}
            </Card>
            <Card title="Most edited modules">
              {d.byModule.length ? (
                <BarChart horizontal labels={d.byModule.map((r) => r.name)} series={[{ label: "Changes", data: d.byModule.map((r) => r.count), color: "#f58220" }]} />
              ) : (
                <StateBox message="No content changes in this period." />
              )}
            </Card>
            <Card title="Most active Sub-Admins">
              <DataTable
                rows={d.topAdmins}
                pageSize={10}
                columns={[
                  { key: "name", label: "Sub-Admin", render: (r) => <Who row={r} onOpen={openProfile} /> },
                  { key: "count", label: "Activities", num: true },
                ]}
                empty="No activity in this period."
              />
            </Card>
          </div>
        </>
      )}
    </Guard>
  );
};

/* =========================================================
   2. REAL-TIME ACTIVITY
========================================================= */
export const RealtimeSection = ({ openProfile }) => {
  const { data: d, loading, error, reload } = useAudit("realtime", {}, { refreshMs: 15000 });
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const forceLogout = async (s) => {
    if (!window.confirm(`Log out ${s.name} now? Their current session will end immediately.`)) return;
    setBusy(s.sessionId);
    try {
      const result = await auditFetch(`sessions/${s.sessionId}/force-logout`, { method: "POST" });
      setMessage(result.message);
      reload(true);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <Guard loading={loading && !d} error={error} rows={8}>
      {d && (
        <>
          <div className="wa-kpiGrid">
            <KpiCard icon={FaBolt} label="Sub-Admins online" value={fmtNum(d.sessions.length)} live />
            <KpiCard icon={FaEdit} label="Changes in the last hour" value={fmtNum(d.feed.length)} />
          </div>
          {message && <p className="wa-note">{message}</p>}
          <Card title="Online now" subtitle={`Active in the last ${d.activeWindowSeconds}s · refreshes every 15s · updated ${fmtTime(d.serverTime)}`}>
            <DataTable
              rows={d.sessions}
              pageSize={20}
              empty="No Sub-Admin is online right now."
              columns={[
                { key: "name", label: "Sub-Admin", render: (r) => <Who row={r} onOpen={openProfile} /> },
                { key: "currentModule", label: "Current module", render: (r) => <span className="sa-cap">{r.currentModule || "—"}</span> },
                { key: "currentPath", label: "Page", render: (r) => <code className="sa-path">{r.currentPath || "—"}</code> },
                { key: "loginAt", label: "Login", render: (r) => fmtTime(r.loginAt) },
                { key: "durationSec", label: "Session", num: true, render: (r) => fmtDuration(r.durationSec) },
                { key: "lastActivityAt", label: "Last activity", render: (r) => fmtTime(r.lastActivityAt) },
                { key: "device", label: "Device / browser", render: deviceText },
                { key: "ip", label: "IP", render: (r) => r.ip || "—" },
                {
                  key: "action",
                  label: "",
                  sortable: false,
                  render: (r) => (
                    <button type="button" className="wa-btn is-ghost sa-danger" disabled={busy === r.sessionId} onClick={() => forceLogout(r)}>
                      Force logout
                    </button>
                  ),
                },
              ]}
            />
          </Card>
          <Card title="Live activity feed" subtitle="Last 60 minutes">
            {d.feed.length ? (
              <ul className="sa-timeline">
                {d.feed.map((f) => (
                  <li key={f._id} className={`is-${f.action}`}>
                    <time>{fmtTime(f.ts)}</time>
                    <div>
                      <strong>{f.name}</strong> <Badge value={f.action} /> {f.module} {f.recordLabel && <>· <em>{f.recordLabel}</em></>}
                      <small>{f.department}</small>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <StateBox message="No Sub-Admin changes in the last hour." />
            )}
          </Card>
        </>
      )}
    </Guard>
  );
};

/* =========================================================
   3. LOGIN & LOGOUT HISTORY
========================================================= */
export const LoginsSection = ({ query, openProfile, options }) => {
  const [status, setStatus] = useState("");
  const [browser, setBrowser] = useState("");
  return (
    <Card
      title="Login & logout history"
      subtitle="Logout reasons come from the server: manual logout, token expiry, inactivity, or forced."
      actions={
        <div className="wa-filters">
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Result">
            <option value="">All results</option>
            <option value="success">Successful</option>
            <option value="failed">Failed</option>
          </select>
          <select value={browser} onChange={(e) => setBrowser(e.target.value)} aria-label="Browser">
            <option value="">All browsers</option>
            {(options?.browsers || []).map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
      }
    >
      <ServerTable
        endpoint="logins"
        query={query}
        extra={{ status, browser }}
        columns={[
          { key: "ts", label: "Login time", render: (r) => fmtDateTime(r.ts) },
          { key: "name", label: "Sub-Admin", render: (r) => <Who row={r} onOpen={openProfile} /> },
          { key: "success", label: "Result", render: (r) => (r.success ? <Badge value="success" /> : <Badge value="failed">{label(r.reason)}</Badge>) },
          { key: "method", label: "Method", render: (r) => (r.success ? label(r.method) : "—") },
          { key: "logout", label: "Logout / end", render: (r) => (r.success ? sessionEnd(r.session) : "—") },
          { key: "duration", label: "Duration", render: (r) => (r.session ? fmtDuration(r.session.durationSec) : "—") },
          { key: "device", label: "Device / browser", render: deviceText },
          { key: "ip", label: "IP", render: (r) => r.ip || "—" },
        ]}
      />
    </Card>
  );
};

/* =========================================================
   4. SESSION MONITORING
========================================================= */
export const SessionsSection = ({ query, openProfile }) => {
  const [status, setStatus] = useState("");
  return (
    <Card
      title="Sessions"
      subtitle="Active time counts only while the admin tab is open and visible (heartbeat)."
      actions={
        <div className="wa-filters">
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            <option value="">All statuses</option>
            {["active", "logged_out", "expired", "timed_out", "forced"].map((s) => (
              <option key={s} value={s}>{label(s)}</option>
            ))}
          </select>
        </div>
      }
    >
      <ServerTable
        endpoint="sessions"
        query={query}
        extra={{ status }}
        render={(data) =>
          data.byStatus?.length ? (
            <div className="sa-chips">
              {data.byStatus.map((s) => (
                <span key={s.name}>
                  <Badge value={s.name} /> {fmtNum(s.count)} · avg {fmtDuration(s.avgSec)}
                </span>
              ))}
            </div>
          ) : null
        }
        columns={[
          { key: "loginAt", label: "Login", render: (r) => fmtDateTime(r.loginAt) },
          { key: "name", label: "Sub-Admin", render: (r) => <Who row={r} onOpen={openProfile} /> },
          { key: "status", label: "Status", render: (r) => <Badge value={r.status} /> },
          { key: "endedAt", label: "Ended", render: (r) => (r.status === "active" ? "—" : fmtDateTime(r.endedAt)) },
          { key: "endReason", label: "End reason", render: (r) => (r.endReason ? label(r.endReason) : "—") },
          { key: "durationSec", label: "Duration", render: (r) => fmtDuration(r.durationSec) },
          { key: "activeSeconds", label: "Active time", render: (r) => fmtDuration(r.activeSeconds) },
          { key: "requestCount", label: "Requests", render: (r) => fmtNum(r.requestCount || 0) },
          { key: "lastActivityAt", label: "Last activity", render: (r) => fmtDateTime(r.lastActivityAt) },
          { key: "device", label: "Device / browser", render: deviceText },
        ]}
      />
    </Card>
  );
};

/* =========================================================
   5. DEVICE & BROWSER HISTORY
========================================================= */
export const DevicesSection = ({ query, openProfile }) => {
  const { data: d, loading, error } = useAudit("devices", query);
  return (
    <Guard loading={loading && !d} error={error} rows={8}>
      {d && (
        <>
          <div className="wa-grid3">
            {[
              ["Devices", d.devices],
              ["Browsers", d.browsers],
              ["Operating systems", d.os],
            ].map(([title, rows]) => (
              <Card key={title} title={title}>
                {rows.length ? <DonutChart labels={rows.map((r) => r.name || "Unknown")} data={rows.map((r) => r.logins)} /> : <StateBox message="No logins in this period." />}
              </Card>
            ))}
          </div>
          <Card title="Devices used by each Sub-Admin" subtitle={d.locationNote}>
            <DataTable
              rows={d.perAdmin}
              pageSize={15}
              initialSort={{ key: "last", dir: -1 }}
              columns={[
                { key: "name", label: "Sub-Admin", render: (r) => <Who row={r} onOpen={openProfile} /> },
                { key: "device", label: "Device" },
                { key: "browser", label: "Browser" },
                { key: "os", label: "OS" },
                { key: "ip", label: "IP", render: (r) => r.ip || "—" },
                { key: "logins", label: "Logins", num: true },
                { key: "first", label: "First seen", render: (r) => fmtDateTime(r.first), sortValue: (r) => new Date(r.first).getTime() },
                { key: "last", label: "Last seen", render: (r) => fmtDateTime(r.last), sortValue: (r) => new Date(r.last).getTime() },
              ]}
            />
          </Card>
        </>
      )}
    </Guard>
  );
};

/* =========================================================
   6. PASSWORD ACTIVITY  /  8. SECURITY EVENTS
========================================================= */
const EventsList = ({ endpoint, title, subtitle, query, openProfile, types }) => {
  const [type, setType] = useState("");
  const [result, setResult] = useState("");
  return (
    <Card
      title={title}
      subtitle={subtitle}
      actions={
        <div className="wa-filters">
          <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Event">
            <option value="">All events</option>
            {types.map((t) => <option key={t} value={t}>{label(t)}</option>)}
          </select>
          <select value={result} onChange={(e) => setResult(e.target.value)} aria-label="Result">
            <option value="">All results</option>
            {["success", "failed", "info"].map((t) => <option key={t} value={t}>{label(t)}</option>)}
          </select>
        </div>
      }
    >
      <ServerTable
        endpoint={endpoint}
        query={query}
        extra={{ type, result }}
        render={(data) =>
          data.byType?.length ? (
            <div className="sa-chips">
              {data.byType.map((t) => (
                <span key={`${t.type}-${t.result}`}>
                  <Badge value={t.result}>{label(t.type)}</Badge> {fmtNum(t.count)}
                </span>
              ))}
            </div>
          ) : null
        }
        columns={[
          { key: "ts", label: "Time", render: (r) => fmtDateTime(r.ts) },
          { key: "name", label: "Sub-Admin", render: (r) => <Who row={r} onOpen={openProfile} /> },
          { key: "type", label: "Event", render: (r) => label(r.type) },
          { key: "result", label: "Result", render: (r) => <Badge value={r.result} /> },
          { key: "detail", label: "Detail / performed by", render: (r) => [r.detail && label(r.detail), r.actorRole && r.actorRole !== r.role ? `by ${r.actorRole}` : ""].filter(Boolean).join(" · ") || "—" },
          { key: "device", label: "Device / browser", render: (r) => (r.device ? deviceText(r) : "—") },
          { key: "ip", label: "IP", render: (r) => r.ip || "—" },
        ]}
      />
    </Card>
  );
};

export const PasswordSection = (props) => (
  <EventsList
    {...props}
    endpoint="password"
    title="Password activity"
    subtitle="Passwords, OTPs and reset tokens are never stored – only that an event happened."
    types={["changed_by_user", "reset_requested", "reset_via_forgot_password", "reset_by_admin"]}
  />
);

export const SecuritySection = (props) => (
  <EventsList
    {...props}
    endpoint="security"
    title="Security events"
    subtitle="Failed logins, permission denials, forced logouts and account changes."
    types={["failed_login", "permission_denied", "forced_logout", "account_deactivated", "account_activated", "account_deleted"]}
  />
);

/* =========================================================
   7. CONTENT MODIFICATION LOGS
========================================================= */
export const ActivitiesSection = ({ query, openProfile, openActivity, options }) => {
  const [module, setModule] = useState("");
  const [action, setAction] = useState("");
  const [status, setStatus] = useState("");
  return (
    <Card
      title="Content modification logs"
      subtitle="Click a row to see the before / after values. Sensitive fields are never recorded."
      actions={
        <div className="wa-filters">
          <select value={module} onChange={(e) => setModule(e.target.value)} aria-label="Module">
            <option value="">All modules</option>
            {(options?.modules || []).map((m) => <option key={m}>{m}</option>)}
          </select>
          <select value={action} onChange={(e) => setAction(e.target.value)} aria-label="Action">
            <option value="">All actions</option>
            {["created", "updated", "deleted", "file_uploaded", "failed_request"].map((a) => <option key={a} value={a}>{label(a)}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            <option value="">Any status</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      }
    >
      <ServerTable
        endpoint="activities"
        query={query}
        extra={{ module, action, status }}
        onRowClick={(r) => openActivity(r._id)}
        columns={[
          { key: "ts", label: "Time", render: (r) => fmtDateTime(r.ts) },
          { key: "name", label: "Sub-Admin", render: (r) => <Who row={r} onOpen={openProfile} /> },
          { key: "module", label: "Module" },
          { key: "action", label: "Action", render: (r) => <Badge value={r.action} /> },
          { key: "recordLabel", label: "Record", render: (r) => r.recordLabel || (r.files?.length ? r.files.map((f) => f.name).join(", ") : "—") },
          { key: "changes", label: "Fields", render: (r) => (r.changes?.length ? r.changes.slice(0, 3).map((c) => c.field).join(", ") + (r.changes.length > 3 ? ` +${r.changes.length - 3}` : "") : "—") },
          { key: "status", label: "Status", render: (r) => <Badge value={r.status} /> },
        ]}
      />
    </Card>
  );
};

/* =========================================================
   9. INDIVIDUAL SUB-ADMIN REPORTS
========================================================= */
export const ProfilesSection = ({ query, profileId, openProfile, openActivity }) => {
  if (profileId) return <Profile id={profileId} query={query} openProfile={openProfile} openActivity={openActivity} />;
  return <ProfileList query={query} openProfile={openProfile} />;
};

const ProfileList = ({ query, openProfile }) => {
  const { data, loading, error } = useAudit("subadmins", query);
  return (
    <Card title="Sub-Admins" subtitle="Click a name for the full activity report.">
      <Guard loading={loading && !data} error={error} rows={8}>
        <DataTable
          rows={data || []}
          pageSize={20}
          initialSort={{ key: "activities", dir: -1 }}
          empty="No audited accounts found."
          columns={[
            { key: "name", label: "Sub-Admin", render: (r) => <Who row={{ ...r, adminId: r._id }} onOpen={openProfile} /> },
            { key: "online", label: "Status", render: (r) => (r.online ? <Badge value="active">Online</Badge> : r.isActive ? <Badge value="logged_out">Offline</Badge> : <Badge value="failed">Inactive account</Badge>) },
            { key: "lastLogin", label: "Last login", render: (r) => fmtDateTime(r.lastLogin), sortValue: (r) => new Date(r.lastLogin || 0).getTime() },
            { key: "lastLogout", label: "Last logout", render: (r) => fmtDateTime(r.lastLogout), sortValue: (r) => new Date(r.lastLogout || 0).getTime() },
            { key: "logins", label: "Logins", num: true },
            { key: "failedLogins", label: "Failed", num: true },
            { key: "sessions", label: "Sessions", num: true },
            { key: "avgSessionSec", label: "Avg. session", num: true, render: (r) => fmtDuration(r.avgSessionSec) },
            { key: "activities", label: "Activities", num: true },
          ]}
        />
      </Guard>
    </Card>
  );
};

const Profile = ({ id, query, openProfile, openActivity }) => {
  const { data: d, loading, error } = useAudit(`subadmins/${id}`, { from: query.from, to: query.to });
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const timeline = useMemo(() => {
    if (!d) return [];
    return [
      ...d.logins.map((r) => ({ ts: r.ts, kind: r.success ? "login" : "failed", text: r.success ? `Logged in (${label(r.method)})` : `Failed login – ${label(r.reason)}`, sub: deviceText(r) })),
      ...d.sessions.filter((s) => s.endedAt).map((s) => ({ ts: s.endedAt, kind: "logout", text: `Session ended – ${label(s.endReason || s.status)}`, sub: `Duration ${fmtDuration(s.durationSec)}` })),
      ...d.password.map((r) => ({ ts: r.ts, kind: "password", text: `Password: ${label(r.type)}`, sub: label(r.result) })),
      ...d.security.map((r) => ({ ts: r.ts, kind: "security", text: label(r.type), sub: r.detail ? label(r.detail) : "" })),
      ...d.activities.map((r) => ({ ts: r.ts, kind: r.action, text: `${label(r.action)} · ${r.module}`, sub: r.recordLabel, id: r._id })),
      ...d.files.map((r) => ({ ts: r.ts, kind: "file_uploaded", text: `Uploaded ${(r.files || []).length} file(s)`, sub: (r.files || []).map((f) => f.name).join(", "), id: r._id })),
    ]
      .sort((a, b) => new Date(b.ts) - new Date(a.ts))
      .slice(0, 150);
  }, [d]);

  const run = async (format) => {
    setBusy(format);
    setMessage("");
    try {
      await exportAudit({ report: "subadmin", format, adminId: id, from: query.from, to: query.to });
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <Guard loading={loading && !d} error={error} rows={10}>
      {d && (
        <>
          <div className="sa-profileHead">
            <button type="button" className="wa-btn is-ghost" onClick={() => openProfile("")}>← All Sub-Admins</button>
            <div className="sa-profileId">
              <h2>{d.account.name}</h2>
              <p>
                {d.account.email} · {d.account.role} · {d.account.department || "No department"} ·{" "}
                {d.account.isActive === false ? <Badge value="failed">Inactive account</Badge> : <Badge value="active">Active account</Badge>}
              </p>
            </div>
            <div className="wa-cardActions">
              <button type="button" className="wa-btn is-ghost" disabled={!!busy} onClick={() => run("csv")}><FaFileCsv /> CSV</button>
              <button type="button" className="wa-btn is-ghost" disabled={!!busy} onClick={() => run("xlsx")}><FaFileExcel /> Excel</button>
              <button type="button" className="wa-btn is-ghost" disabled={!!busy} onClick={() => run("pdf")}><FaFilePdf /> PDF</button>
            </div>
          </div>
          {message && <p className="wa-note">{message}</p>}
          <div className="wa-kpiGrid">
            <KpiCard icon={FaSignInAlt} label="Total logins (all time)" value={fmtNum(d.account.totalLogins)} />
            <KpiCard icon={FaExclamationTriangle} label="Failed logins (all time)" value={fmtNum(d.account.totalFailedLogins)} />
            <KpiCard icon={FaDoorOpen} label="Sessions (period)" value={fmtNum(d.stats.sessions)} />
            <KpiCard icon={FaClock} label="Total session time" value={fmtDuration(d.stats.totalSessionSec)} />
            <KpiCard icon={FaClock} label="Avg. session" value={fmtDuration(d.stats.avgSessionSec)} />
            <KpiCard icon={FaUserClock} label="Active time" value={fmtDuration(d.stats.activeSec)} />
          </div>
          <div className="wa-grid2">
            <Card title="Account">
              <dl className="sa-dl">
                <dt>Created</dt><dd>{fmtDateTime(d.account.createdAt)}</dd>
                <dt>Last login</dt><dd>{fmtDateTime(d.account.lastLogin)}</dd>
                <dt>Last logout</dt><dd>{fmtDateTime(d.account.lastLogout)}</dd>
                <dt>Last password change</dt><dd>{fmtDateTime(d.account.lastPasswordChange)}</dd>
              </dl>
            </Card>
            <Card title="Devices & browsers">
              <DataTable
                rows={d.devices}
                pageSize={6}
                empty="No logins in this period."
                columns={[
                  { key: "device", label: "Device" },
                  { key: "browser", label: "Browser" },
                  { key: "os", label: "OS" },
                  { key: "ip", label: "IP", render: (r) => r.ip || "—" },
                  { key: "logins", label: "Logins", num: true },
                  { key: "last", label: "Last used", render: (r) => fmtDateTime(r.last) },
                ]}
              />
            </Card>
          </div>
          <Card title="Activity timeline" subtitle="Logins, logouts, password, security and content events (latest 150)">
            {timeline.length ? (
              <ul className="sa-timeline">
                {timeline.map((t, i) => (
                  <li key={i} className={`is-${t.kind}`}>
                    <time>{fmtDateTime(t.ts)}</time>
                    <div>
                      {t.id ? (
                        <button type="button" className="wa-linkBtn" onClick={() => openActivity(t.id)}>{t.text}</button>
                      ) : (
                        <strong>{t.text}</strong>
                      )}
                      {t.sub && <small>{t.sub}</small>}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <StateBox message="Nothing recorded in this period." />
            )}
          </Card>
          <Card title="Sessions">
            <DataTable
              rows={d.sessions}
              pageSize={10}
              empty="No sessions in this period."
              columns={[
                { key: "loginAt", label: "Login", render: (r) => fmtDateTime(r.loginAt), sortValue: (r) => new Date(r.loginAt).getTime() },
                { key: "status", label: "Status", render: (r) => <Badge value={r.status} /> },
                { key: "endedAt", label: "Ended", render: (r) => (r.status === "active" ? "—" : fmtDateTime(r.endedAt)) },
                { key: "endReason", label: "Reason", render: (r) => (r.endReason ? label(r.endReason) : "—") },
                { key: "durationSec", label: "Duration", num: true, render: (r) => fmtDuration(r.durationSec) },
                { key: "activeSeconds", label: "Active", num: true, render: (r) => fmtDuration(r.activeSeconds) },
                { key: "device", label: "Device / browser", render: deviceText },
              ]}
            />
          </Card>
          <Card title="Uploaded files" subtitle="File details only – contents are not stored in the log.">
            <DataTable
              rows={d.files.flatMap((r) => (r.files || []).map((f, i) => ({ ...f, ts: r.ts, module: r.module, _key: `${r._id}-${i}` })))}
              pageSize={10}
              empty="No uploads in this period."
              columns={[
                { key: "ts", label: "Time", render: (r) => fmtDateTime(r.ts), sortValue: (r) => new Date(r.ts).getTime() },
                { key: "name", label: "File" },
                { key: "type", label: "Type" },
                { key: "size", label: "Size", num: true, render: (r) => `${(Number(r.size || 0) / 1024).toFixed(1)} KB` },
                { key: "module", label: "Module" },
              ]}
            />
          </Card>
        </>
      )}
    </Guard>
  );
};

/* =========================================================
   10. EXPORT REPORTS
========================================================= */
const REPORTS = [
  ["daily", "Daily activity report"],
  ["monthly", "Monthly activity report"],
  ["department", "Department-wise report"],
  ["logins", "Login / logout report"],
  ["sessions", "Session report"],
  ["password", "Password activity report"],
  ["security", "Security events report"],
  ["activities", "Content modification report"],
  ["complete", "Complete audit report"],
];

export const ExportSection = ({ query, options }) => {
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [adminId, setAdminId] = useState(query.adminId || "");
  useEffect(() => setAdminId(query.adminId || ""), [query.adminId]);

  const run = async (report, format) => {
    setBusy(`${report}-${format}`);
    setMessage("");
    try {
      await exportAudit({ ...query, adminId: report === "subadmin" ? adminId : query.adminId, report, format });
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy("");
    }
  };

  const buttons = (key) => (
    <div>
      <button type="button" className="wa-btn is-ghost" disabled={!!busy} onClick={() => run(key, "csv")}><FaFileCsv /> CSV</button>
      <button type="button" className="wa-btn is-ghost" disabled={!!busy} onClick={() => run(key, "xlsx")}><FaFileExcel /> Excel</button>
      <button type="button" className="wa-btn is-ghost" disabled={!!busy} onClick={() => run(key, "pdf")}><FaFilePdf /> PDF</button>
    </div>
  );

  return (
    <Card title="Export reports" subtitle={`Uses the selected date range (${query.from} to ${query.to}) and filters. PDF opens a print view – choose “Save as PDF”.`}>
      {message && <p className="wa-note">{message}</p>}
      <div className="wa-reportGrid">
        {REPORTS.map(([key, title]) => (
          <div key={key} className="wa-reportItem">
            <strong>{title}</strong>
            {buttons(key)}
          </div>
        ))}
        <div className="wa-reportItem">
          <strong>Sub-Admin individual report</strong>
          <select value={adminId} onChange={(e) => setAdminId(e.target.value)} aria-label="Sub-Admin">
            <option value="">Choose a Sub-Admin…</option>
            {(options?.admins || []).map((a) => <option key={a._id} value={a._id}>{a.name} ({a.email})</option>)}
          </select>
          {buttons("subadmin")}
        </div>
      </div>
    </Card>
  );
};

/* =========================================================
   11. AUDIT SETTINGS
========================================================= */
export const SettingsSection = () => {
  const { data, loading, error } = useAudit("settings", {});
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (data) setForm(data);
  }, [data]);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const result = await auditFetch("settings", {
        method: "PUT",
        body: JSON.stringify({
          auditedRoles: form.auditedRoles,
          ipMode: form.ipMode,
          heartbeatSeconds: Number(form.heartbeatSeconds),
          inactivityMinutes: Number(form.inactivityMinutes),
          retentionDays: Number(form.retentionDays),
          logFailedRequests: form.logFailedRequests,
        }),
      });
      setForm(result.data);
      setMessage(result.message);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Guard loading={loading || !form} error={error} rows={8}>
      {form && (
        <form className="wa-settings" onSubmit={save}>
          <fieldset disabled={saving}>
            <Card title="Who is audited" subtitle="Super Admin is always excluded and can never be selected.">
              {(form.roleOptions || []).map((role) => (
                <label key={role} className="wa-check">
                  <input
                    type="checkbox"
                    checked={form.auditedRoles.includes(role)}
                    onChange={(e) => set("auditedRoles", e.target.checked ? [...form.auditedRoles, role] : form.auditedRoles.filter((r) => r !== role))}
                  />{" "}
                  {role}
                </label>
              ))}
              <p className="wa-note">A role added here is tracked from its next login.</p>
            </Card>
            <Card title="Sessions & privacy">
              <div className="wa-formGrid">
                <label>
                  Heartbeat interval (seconds)
                  <input type="number" min="10" max="120" value={form.heartbeatSeconds} onChange={(e) => set("heartbeatSeconds", e.target.value)} />
                </label>
                <label>
                  Mark session idle after (minutes)
                  <input type="number" min="2" max="120" value={form.inactivityMinutes} onChange={(e) => set("inactivityMinutes", e.target.value)} />
                </label>
                <label>
                  Keep logs for (days)
                  <input type="number" min="30" max="3650" value={form.retentionDays} onChange={(e) => set("retentionDays", e.target.value)} />
                </label>
                <label>
                  IP address storage
                  <select value={form.ipMode} onChange={(e) => set("ipMode", e.target.value)}>
                    <option value="masked">Masked (last part hidden)</option>
                    <option value="full">Full IP</option>
                    <option value="none">Do not store</option>
                  </select>
                </label>
              </div>
              <label className="wa-check">
                <input type="checkbox" checked={form.logFailedRequests} onChange={(e) => set("logFailedRequests", e.target.checked)} /> Record failed requests and permission denials
              </label>
              <p className="wa-note">
                Passwords, OTPs, tokens and secrets are never recorded. Logs cannot be edited or deleted by Sub-Admins; records older than the retention period are removed automatically.
              </p>
            </Card>
            <div className="wa-saveBar">
              {message && <span>{message}</span>}
              <button type="submit" className="wa-btn" disabled={saving}><FaSave /> {saving ? "Saving…" : "Save settings"}</button>
            </div>
          </fieldset>
        </form>
      )}
    </Guard>
  );
};


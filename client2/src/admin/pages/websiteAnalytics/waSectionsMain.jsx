import React, { useMemo, useState } from "react";
import {
  FaBolt,
  FaClock,
  FaEye,
  FaFingerprint,
  FaHourglassHalf,
  FaLayerGroup,
  FaRedo,
  FaSignOutAlt,
  FaUserClock,
  FaUserPlus,
  FaUsers,
  FaHandPointer,
} from "react-icons/fa";
import {
  BarChart,
  Card,
  DataTable,
  DonutChart,
  Guard,
  KpiCard,
  LineChart,
  ShareBars,
  fmtDuration,
  fmtNum,
  fmtPct,
  fmtTime,
  useAnalytics,
} from "./waCommon";

const GRANULARITIES = [
  ["hour", "Hourly"],
  ["day", "Daily"],
  ["week", "Weekly"],
  ["month", "Monthly"],
  ["quarter", "Quarterly"],
  ["year", "Yearly"],
];

export const GranularityPicker = ({ value, onChange }) => (
  <div className="wa-segment" role="group" aria-label="Granularity">
    {GRANULARITIES.map(([key, label]) => (
      <button key={key} type="button" className={value === key ? "is-active" : ""} onClick={() => onChange(key)}>
        {label}
      </button>
    ))}
  </div>
);

/* ===================== 1. OVERVIEW ===================== */
const KPI_DEFS = [
  ["totalUsers", "Total Users", FaUsers, fmtNum],
  ["activeNow", "Active Users Now", FaBolt, fmtNum, "live"],
  ["last30Minutes", "Users in Last 30 Minutes", FaUserClock, fmtNum, "live"],
  ["totalSessions", "Total Sessions", FaLayerGroup, fmtNum],
  ["totalPageViews", "Total Page Views", FaEye, fmtNum],
  ["uniqueVisitors", "Unique Visitors", FaFingerprint, fmtNum],
  ["avgSessionDurationSec", "Avg Session Duration", FaClock, fmtDuration],
  ["avgEngagementTimeSec", "Avg Engagement Time / User", FaHourglassHalf, fmtDuration],
  ["bounceRate", "Bounce Rate", FaSignOutAlt, fmtPct, "invert"],
  ["engagementRate", "Engagement Rate", FaHandPointer, fmtPct],
  ["newVisitors", "New Visitors", FaUserPlus, fmtNum],
  ["returningVisitors", "Returning Visitors", FaRedo, fmtNum],
];

export const KpiGrid = ({ data, keys }) => (
  <div className="wa-kpiGrid">
    {KPI_DEFS.filter(([k]) => !keys || keys.includes(k)).map(([key, label, icon, fmt, flag]) =>
      flag === "live" ? (
        <KpiCard
          key={key}
          icon={icon}
          label={label}
          live
          value={fmt(data.active?.[key])}
          hint={key === "activeNow" ? `Heartbeat in the last ${data.active?.activeWindowSeconds}s` : "Any activity in the last 30 minutes"}
        />
      ) : (
        <KpiCard
          key={key}
          icon={icon}
          label={label}
          value={fmt(data.current[key])}
          previous={fmt(data.previous[key])}
          change={data.changes[key]}
          invert={flag === "invert"}
        />
      ),
    )}
  </div>
);

export function OverviewSection({ range }) {
  const [granularity, setGranularity] = useState("day");
  const overview = useAnalytics("overview", range, { refreshMs: 60_000 });
  const series = useAnalytics("timeseries", { ...range, granularity });
  const acquisition = useAnalytics("acquisition", range);
  const pages = useAnalytics("pages", { ...range, limit: 8 });
  const points = series.data?.points || [];

  return (
    <>
      <Guard loading={overview.loading} error={overview.error} rows={6}>
        {overview.data && <KpiGrid data={overview.data} />}
      </Guard>

      <Card
        title="Visitors over time"
        subtitle={overview.data ? `Comparing with ${overview.data.range.compare.from} → ${overview.data.range.compare.to}` : ""}
        actions={<GranularityPicker value={granularity} onChange={setGranularity} />}
      >
        <Guard loading={series.loading} error={series.error} empty={!points.length}>
          <LineChart
            labels={points.map((p) => p.key)}
            series={[
              { label: "Users", data: points.map((p) => p.users) },
              { label: "Sessions", data: points.map((p) => p.sessions) },
              { label: "Page views", data: points.map((p) => p.pageViews) },
            ]}
          />
        </Guard>
      </Card>

      <div className="wa-grid2">
        <Card title="New vs returning users">
          <Guard loading={series.loading} error={series.error} empty={!points.length}>
            <BarChart
              stacked
              labels={points.map((p) => p.key)}
              series={[
                { label: "New", data: points.map((p) => p.newUsers) },
                { label: "Returning", data: points.map((p) => p.returningUsers), color: "#f58220" },
              ]}
            />
          </Guard>
        </Card>
        <Card title="Traffic channels">
          <Guard loading={acquisition.loading} error={acquisition.error} empty={!acquisition.data?.channels?.length}>
            {acquisition.data && (
              <DonutChart labels={acquisition.data.channels.map((c) => c.name)} data={acquisition.data.channels.map((c) => c.sessions)} />
            )}
          </Guard>
        </Card>
      </div>

      <div className="wa-grid2">
        <Card title="Engagement & growth trend">
          <Guard loading={series.loading} error={series.error} empty={!points.length}>
            <LineChart
              labels={points.map((p) => p.key)}
              series={[
                { label: "Engagement rate %", data: points.map((p) => p.engagementRate ?? 0), color: "#16a34a" },
                { label: "Users growth %", data: points.map((p) => p.growth ?? 0), color: "#9333ea", dashed: true },
              ]}
            />
          </Guard>
        </Card>
        <Card title="Top pages">
          <Guard loading={pages.loading} error={pages.error} empty={!pages.data?.rows?.length}>
            <ShareBars rows={pages.data?.rows || []} valueKey="views" labelKey="path" max={8} />
          </Guard>
        </Card>
      </div>
    </>
  );
}

/* ===================== 2. REAL-TIME ===================== */
export function RealtimeSection() {
  const rt = useAnalytics("realtime", {}, { refreshMs: 12_000 });
  const d = rt.data;
  return (
    <Guard loading={rt.loading && !d} error={rt.error && !d ? rt.error : ""} rows={6}>
      {d && (
        <>
          <div className="wa-kpiGrid is-compact">
            <KpiCard icon={FaBolt} live label="Active users now" value={fmtNum(d.activeNow)} hint={`Visitors with a heartbeat in the last ${d.activeWindowSeconds}s`} />
            <KpiCard icon={FaUserClock} live label="Users in last 30 minutes" value={fmtNum(d.last30Minutes)} hint="Same window as GA4 real-time 'active users'" />
            <KpiCard icon={FaEye} live label="Page views (30 min)" value={fmtNum(d.perMinute.reduce((s, p) => s + p.views, 0))} />
            <KpiCard icon={FaLayerGroup} live label="Active pages" value={fmtNum(d.activePages.length)} />
          </div>
          <p className="wa-note">
            <strong>Active now</strong> = a visitor whose tab is open and visible with a heartbeat in the last {d.activeWindowSeconds} seconds.{" "}
            <strong>Last 30 minutes</strong> = any activity in 30 minutes (comparable to GA4 real-time). Auto-refresh every 12 s · updated {fmtTime(d.serverTime)}
          </p>

          <div className="wa-grid2">
            <Card title="Page views per minute (last 30 min)">
              <BarChart labels={d.perMinute.map((p) => p._id)} series={[{ label: "Views", data: d.perMinute.map((p) => p.views), color: "#f58220" }]} height={220} />
            </Card>
            <Card title="Pages being viewed now">
              <ShareBars rows={d.activePages} valueKey="count" labelKey="name" />
              {d.activeDepartments.length > 0 && (
                <>
                  <h4 className="wa-subhead">Departments</h4>
                  <ShareBars rows={d.activeDepartments} valueKey="count" labelKey="name" />
                </>
              )}
            </Card>
          </div>

          <Card title="Active sessions" subtitle="Anonymous identifiers only">
            <DataTable
              rows={d.sessions}
              pageSize={10}
              empty="No visitors are active right now."
              columns={[
                { key: "session", label: "Session" },
                { key: "page", label: "Current page", render: (r) => <span title={r.title}>{r.page || "—"}</span> },
                { key: "department", label: "Dept" },
                { key: "device", label: "Device" },
                { key: "browser", label: "Browser / OS", render: (r) => `${r.browser} · ${r.os}` },
                { key: "country", label: "Country" },
                { key: "startedAt", label: "Session start", render: (r) => fmtTime(r.startedAt) },
                { key: "onPageSec", label: "On page", num: true, render: (r) => fmtDuration(r.onPageSec) },
                { key: "pageViews", label: "Views", num: true },
              ]}
            />
          </Card>

          <div className="wa-grid2">
            <Card title="Live activity feed">
              {d.feed.length ? (
                <ul className="wa-feed">
                  {d.feed.map((f, i) => (
                    <li key={i} className={f.type === "event" ? "is-event" : ""}>
                      <time>{fmtTime(f.ts)}</time>
                      <span className="wa-feedTag">{f.type === "event" ? f.name : "page_view"}</span>
                      <span className="wa-feedText">{f.type === "event" ? f.label || f.path : f.path}</span>
                      <small>{f.session}</small>
                    </li>
                  ))}
                </ul>
              ) : (
                <Guard empty />
              )}
            </Card>
            <Card title="Last 30 minutes">
              <h4 className="wa-subhead">Devices</h4>
              <ShareBars rows={d.devices30} valueKey="count" />
              <h4 className="wa-subhead">Channels</h4>
              <ShareBars rows={d.channels30} valueKey="count" />
            </Card>
          </div>
        </>
      )}
    </Guard>
  );
}

/* ===================== 3. AUDIENCE ===================== */
export function AudienceSection({ range }) {
  const a = useAnalytics("audience", range);
  const d = a.data;
  return (
    <Guard loading={a.loading} error={a.error} empty={d && !d.devices.length} rows={6}>
      {d && (
        <>
          <div className="wa-grid3">
            <Card title="Devices">
              <DonutChart labels={d.devices.map((r) => r.name)} data={d.devices.map((r) => r.users)} />
            </Card>
            <Card title="New vs returning">
              <DonutChart labels={d.visitorType.map((r) => r.name)} data={d.visitorType.map((r) => r.users)} />
            </Card>
            <Card title="Operating systems">
              <ShareBars rows={d.os} />
            </Card>
          </div>
          <div className="wa-grid2">
            <Card title="Browsers">
              <BarChart horizontal labels={d.browsers.map((r) => r.name)} series={[{ label: "Users", data: d.browsers.map((r) => r.users) }]} />
            </Card>
            <Card title="Countries (approximate)" subtitle={d.locationNote}>
              <ShareBars rows={d.countries} />
            </Card>
          </div>
          <Card title="Device details">
            <DataTable
              rows={[...d.devices.map((r) => ({ ...r, type: "Device" })), ...d.browsers.map((r) => ({ ...r, type: "Browser" })), ...d.os.map((r) => ({ ...r, type: "OS" })), ...d.languages.map((r) => ({ ...r, type: "Language" }))]}
              columns={[
                { key: "type", label: "Dimension" },
                { key: "name", label: "Value" },
                { key: "users", label: "Users", num: true, render: (r) => fmtNum(r.users) },
                { key: "sessions", label: "Sessions", num: true, render: (r) => fmtNum(r.sessions) },
                { key: "share", label: "Share", num: true, render: (r) => fmtPct(r.share) },
                { key: "engagementRate", label: "Engagement", num: true, render: (r) => fmtPct(r.engagementRate) },
              ]}
            />
          </Card>
        </>
      )}
    </Guard>
  );
}

/* ===================== 4. ENGAGEMENT ===================== */
export function EngagementSection({ range }) {
  const e = useAnalytics("engagement", range);
  const overview = useAnalytics("overview", range);
  const series = useAnalytics("timeseries", { ...range, granularity: "day" });
  const k = e.data?.kpis;
  const points = series.data?.points || [];
  return (
    <>
      <Guard loading={overview.loading} error={overview.error} rows={3}>
        {overview.data && (
          <KpiGrid data={overview.data} keys={["avgSessionDurationSec", "avgEngagementTimeSec", "engagementRate", "bounceRate", "totalSessions", "newVisitors"]} />
        )}
      </Guard>
      {k && (
        <div className="wa-statRow">
          <div><span>Engaged sessions</span><strong>{fmtNum(k.engagedSessions)}</strong></div>
          <div><span>Total engagement time</span><strong>{fmtDuration(k.totalEngagementSec)}</strong></div>
          <div><span>Pages per session</span><strong>{k.pagesPerSession}</strong></div>
          <div><span>Page views</span><strong>{fmtNum(k.totalPageViews)}</strong></div>
        </div>
      )}
      <Card title="Engagement trend" subtitle="Engaged session = 10+ seconds of active time, 2+ page views or a conversion">
        <Guard loading={series.loading} error={series.error} empty={!points.length}>
          <LineChart
            labels={points.map((p) => p.key)}
            series={[
              { label: "Engagement rate %", data: points.map((p) => p.engagementRate), color: "#16a34a" },
              { label: "Avg engagement / session (s)", data: points.map((p) => (p.sessions ? Math.round(p.engagementSec / p.sessions) : 0)), color: "#2563eb" },
            ]}
          />
        </Guard>
      </Card>
      <Guard loading={e.loading} error={e.error}>
        {e.data && (
          <div className="wa-grid3">
            <Card title="Session duration (active time)">
              <BarChart labels={e.data.durationBuckets.map((b) => b.name)} series={[{ label: "Sessions", data: e.data.durationBuckets.map((b) => b.sessions) }]} />
            </Card>
            <Card title="Pages per session">
              <BarChart labels={e.data.pagesPerSession.map((b) => b.name)} series={[{ label: "Sessions", data: e.data.pagesPerSession.map((b) => b.sessions), color: "#f58220" }]} />
            </Card>
            <Card title="Scroll depth">
              <BarChart labels={e.data.scrollDepth.map((b) => b.name)} series={[{ label: "Page views reaching", data: e.data.scrollDepth.map((b) => b.count), color: "#9333ea" }]} />
            </Card>
          </div>
        )}
      </Guard>
    </>
  );
}

/* ===================== 5. PAGES & SCREENS ===================== */
export function PagesSection({ range, access, initialDepartment = "" }) {
  const [department, setDepartment] = useState(initialDepartment);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("views");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const params = useMemo(() => ({ ...range, department, search: query, sort, order, page, limit: 20 }), [range, department, query, sort, order, page]);
  const p = useAnalytics("pages", params);
  const d = p.data;

  const sortBy = (key) => {
    setOrder(sort === key && order === "desc" ? "asc" : "desc");
    setSort(key);
    setPage(1);
  };
  const th = (key, label) => (
    <th className="is-num is-sortable" onClick={() => sortBy(key)}>
      {label}
      {sort === key && <span className="wa-sortMark">{order === "asc" ? "▲" : "▼"}</span>}
    </th>
  );
  const pages = d ? Math.max(1, Math.ceil(d.total / d.limit)) : 1;

  return (
    <>
      <Card
        title="Pages & screens"
        subtitle="Bounce and engagement rate are for sessions that started on the page"
        actions={
          <div className="wa-filters">
            <select value={department} onChange={(e) => { setDepartment(e.target.value); setPage(1); }} aria-label="Department filter">
              {access.full && <option value="">All pages</option>}
              {access.departments.map((dpt) => (
                <option key={dpt.key} value={dpt.key}>{dpt.name}</option>
              ))}
            </select>
            <form onSubmit={(e) => { e.preventDefault(); setQuery(search); setPage(1); }}>
              <input type="search" placeholder="Search URL or title" value={search} onChange={(e) => setSearch(e.target.value)} />
            </form>
          </div>
        }
      >
        <Guard loading={p.loading} error={p.error} empty={d && !d.rows.length}>
          {d && (
            <div className="wa-tableWrap">
              <table className="wa-table">
                <thead>
                  <tr>
                    <th>Page</th>
                    {th("views", "Views")}
                    {th("visitors", "Visitors")}
                    {th("sessions", "Sessions")}
                    {th("avgTimeOnPageSec", "Avg time")}
                    {th("entrances", "Entrances")}
                    {th("exits", "Exits")}
                    {th("bounceRate", "Bounce")}
                    {th("exitRate", "Exit rate")}
                    {th("change", "vs prev.")}
                  </tr>
                </thead>
                <tbody>
                  {d.rows.map((r) => (
                    <tr key={r.path}>
                      <td>
                        <div className="wa-pageCell">
                          <strong>{r.title}</strong>
                          <small>{r.path}{r.department ? ` · ${r.department}` : ""}</small>
                        </div>
                      </td>
                      <td className="is-num">{fmtNum(r.views)}</td>
                      <td className="is-num">{fmtNum(r.visitors)}</td>
                      <td className="is-num">{fmtNum(r.sessions)}</td>
                      <td className="is-num">{fmtDuration(r.avgTimeOnPageSec)}</td>
                      <td className="is-num">{fmtNum(r.entrances)}</td>
                      <td className="is-num">{fmtNum(r.exits)}</td>
                      <td className="is-num">{r.bounceRate === null ? "—" : fmtPct(r.bounceRate)}</td>
                      <td className="is-num">{fmtPct(r.exitRate)}</td>
                      <td className="is-num">{r.change === null ? "new" : `${r.change > 0 ? "+" : ""}${r.change}%`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="wa-pager">
                <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>Prev</button>
                <span>Page {page} of {pages} · {d.total} pages</span>
                <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
              </div>
            </div>
          )}
        </Guard>
      </Card>

      {d && d.rows.length > 0 && (
        <div className="wa-grid3">
          <Card title="Top landing pages">
            <ShareBars rows={d.topLanding} valueKey="entrances" labelKey="path" />
          </Card>
          <Card title="Top exit pages">
            <ShareBars rows={d.topExit} valueKey="exits" labelKey="path" />
          </Card>
          <Card title="Least visited pages">
            <ShareBars rows={d.leastVisited} valueKey="views" labelKey="path" />
          </Card>
        </div>
      )}
    </>
  );
}

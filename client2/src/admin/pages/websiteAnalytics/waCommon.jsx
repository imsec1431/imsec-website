import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { FaArrowDown, FaArrowUp, FaExclamationTriangle, FaInbox, FaMinus } from "react-icons/fa";

ChartJS.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip);

export const API_BASE = (process.env.REACT_APP_API_URL || "http://localhost:5000").replace(/\/+$/, "");
export const ANALYTICS_API = `${API_BASE}/api/analytics`;

export const PALETTE = ["#002147", "#f58220", "#2563eb", "#16a34a", "#fdb913", "#9333ea", "#0891b2", "#dc2626", "#64748b", "#db2777"];

/* ---------------- DATES (Asia/Kolkata) ---------------- */
export const istToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export const shiftDate = (key, days) => {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export const PRESETS = [
  ["today", "Today"],
  ["yesterday", "Yesterday"],
  ["7d", "Last 7 days"],
  ["30d", "Last 30 days"],
  ["90d", "Last 90 days"],
  ["thisWeek", "This week"],
  ["thisMonth", "This month"],
  ["lastMonth", "Last month"],
  ["thisYear", "This year"],
  ["lastYear", "Last year"],
  ["custom", "Custom range"],
];

export const presetRange = (preset) => {
  const t = istToday();
  const [y, m] = t.split("-").map(Number);
  const pad = (n) => String(n).padStart(2, "0");
  const lastDayOf = (yy, mm) => new Date(Date.UTC(yy, mm, 0)).getUTCDate();
  switch (preset) {
    case "today":
      return { from: t, to: t };
    case "yesterday":
      return { from: shiftDate(t, -1), to: shiftDate(t, -1) };
    case "7d":
      return { from: shiftDate(t, -6), to: t };
    case "90d":
      return { from: shiftDate(t, -89), to: t };
    case "thisWeek": {
      const dow = (new Date(`${t}T00:00:00Z`).getUTCDay() + 6) % 7;
      return { from: shiftDate(t, -dow), to: t };
    }
    case "thisMonth":
      return { from: `${y}-${pad(m)}-01`, to: t };
    case "lastMonth": {
      const ly = m === 1 ? y - 1 : y;
      const lm = m === 1 ? 12 : m - 1;
      return { from: `${ly}-${pad(lm)}-01`, to: `${ly}-${pad(lm)}-${lastDayOf(ly, lm)}` };
    }
    case "thisYear":
      return { from: `${y}-01-01`, to: t };
    case "lastYear":
      return { from: `${y - 1}-01-01`, to: `${y - 1}-12-31` };
    default:
      return { from: shiftDate(t, -29), to: t };
  }
};

/* ---------------- FORMATTERS ---------------- */
export const fmtNum = (n) => (n === null || n === undefined ? "—" : Number(n).toLocaleString("en-IN"));
export const fmtPct = (n) => (n === null || n === undefined ? "—" : `${n}%`);
export const fmtDuration = (sec) => {
  const s = Math.round(Number(sec) || 0);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
};
export const fmtTime = (d) =>
  d ? new Date(d).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "—";
export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) : "—";

/* ---------------- DATA HOOK ---------------- */
export const buildQuery = (params = {}) =>
  new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")).toString();

export const useAnalytics = (endpoint, params, { refreshMs = 0, enabled = true, base = ANALYTICS_API } = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const query = buildQuery(params);
  const first = useRef(true);

  const load = useCallback(
    async (silent = false) => {
      if (!enabled) return;
      try {
        if (!silent) setLoading(true);
        const response = await fetch(`${base}/admin/${endpoint}?${query}`);
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.success === false) throw new Error(result.message || `Request failed (${response.status})`);
        setData(result.data);
        setError("");
      } catch (err) {
        setError(err.message || "Failed to load data.");
      } finally {
        setLoading(false);
      }
    },
    [endpoint, query, enabled, base],
  );

  useEffect(() => {
    first.current = true;
    load(false);
    if (!refreshMs) return undefined;
    const timer = setInterval(() => load(true), refreshMs);
    return () => clearInterval(timer);
  }, [load, refreshMs]);

  return { data, loading, error, reload: load };
};

/* ---------------- UI PIECES ---------------- */
export const Skeleton = ({ rows = 3 }) => (
  <div className="wa-skeleton" aria-busy="true" aria-label="Loading">
    {Array.from({ length: rows }).map((_, i) => (
      <span key={i} style={{ width: `${90 - i * 12}%` }} />
    ))}
  </div>
);

export const StateBox = ({ type = "empty", message }) => (
  <div className={`wa-state ${type === "error" ? "is-error" : ""}`}>
    {type === "error" ? <FaExclamationTriangle /> : <FaInbox />}
    <p>{message || (type === "error" ? "Something went wrong." : "No data for the selected period.")}</p>
  </div>
);

export const Guard = ({ loading, error, empty, children, rows = 4 }) => {
  if (loading) return <Skeleton rows={rows} />;
  if (error) return <StateBox type="error" message={error} />;
  if (empty) return <StateBox />;
  return children;
};

export const Card = ({ title, subtitle, actions, children, className = "" }) => (
  <section className={`wa-card ${className}`}>
    {(title || actions) && (
      <header className="wa-cardHead">
        <div>
          {title && <h3>{title}</h3>}
          {subtitle && <p>{subtitle}</p>}
        </div>
        {actions && <div className="wa-cardActions">{actions}</div>}
      </header>
    )}
    {children}
  </section>
);

export const Change = ({ value, invert = false }) => {
  if (value === null) return <span className="wa-change is-up">new</span>;
  if (value === undefined || value === 0) {
    return (
      <span className="wa-change">
        <FaMinus /> 0%
      </span>
    );
  }
  const good = invert ? value < 0 : value > 0;
  return (
    <span className={`wa-change ${good ? "is-up" : "is-down"}`}>
      {value > 0 ? <FaArrowUp /> : <FaArrowDown />} {Math.abs(value)}%
    </span>
  );
};

export const KpiCard = ({ icon: Icon, label, value, change, previous, invert, hint, live }) => (
  <div className={`wa-kpi ${live ? "is-live" : ""}`} title={hint}>
    <div className="wa-kpiTop">
      <span className="wa-kpiIcon">{Icon && <Icon />}</span>
      {live ? <span className="wa-liveDot">LIVE</span> : <Change value={change} invert={invert} />}
    </div>
    <div className="wa-kpiValue">{value}</div>
    <div className="wa-kpiLabel">{label}</div>
    {previous !== undefined && <div className="wa-kpiPrev">Previous: {previous}</div>}
  </div>
);

/* Generic sortable / paginated table (client side). */
export const DataTable = ({ columns, rows, pageSize = 10, empty = "No data for the selected period.", initialSort }) => {
  const [sort, setSort] = useState(initialSort || null);
  const [page, setPage] = useState(1);
  const sorted = React.useMemo(() => {
    if (!sort) return rows || [];
    const col = columns.find((c) => c.key === sort.key);
    const get = col?.sortValue || ((r) => r[sort.key]);
    return [...(rows || [])].sort((a, b) => {
      const x = get(a);
      const y = get(b);
      if (typeof x === "number" && typeof y === "number") return (x - y) * sort.dir;
      return String(x ?? "").localeCompare(String(y ?? "")) * sort.dir;
    });
  }, [rows, sort, columns]);
  useEffect(() => setPage(1), [rows]);
  if (!rows || !rows.length) return <StateBox message={empty} />;
  const pages = Math.ceil(sorted.length / pageSize);
  const visible = sorted.slice((page - 1) * pageSize, page * pageSize);
  return (
    <div className="wa-tableWrap">
      <table className="wa-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                className={`${c.num ? "is-num" : ""} ${c.sortable === false ? "" : "is-sortable"}`}
                onClick={() => c.sortable !== false && setSort((s) => ({ key: c.key, dir: s?.key === c.key ? -s.dir : -1 }))}
              >
                {c.label}
                {sort?.key === c.key && <span className="wa-sortMark">{sort.dir === 1 ? "▲" : "▼"}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((row, i) => (
            <tr key={row._key || i}>
              {columns.map((c) => (
                <td key={c.key} className={c.num ? "is-num" : ""}>
                  {c.render ? c.render(row) : row[c.key] ?? "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {pages > 1 && (
        <div className="wa-pager">
          <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>
            Prev
          </button>
          <span>
            Page {page} of {pages} · {sorted.length} rows
          </span>
          <button type="button" disabled={page === pages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  );
};

/* Horizontal share bars – lightweight alternative to a chart. */
export const ShareBars = ({ rows, valueKey = "users", labelKey = "name", max = 10 }) => {
  if (!rows?.length) return <StateBox />;
  const total = rows.reduce((s, r) => s + (r[valueKey] || 0), 0) || 1;
  return (
    <ul className="wa-bars">
      {rows.slice(0, max).map((r, i) => {
        const pct = Math.round(((r[valueKey] || 0) / total) * 1000) / 10;
        return (
          <li key={r[labelKey] || i}>
            <div className="wa-barsTop">
              <span>{r[labelKey] || "(not set)"}</span>
              <strong>
                {fmtNum(r[valueKey])} <small>({pct}%)</small>
              </strong>
            </div>
            <div className="wa-barsTrack">
              <span style={{ width: `${pct}%`, background: PALETTE[i % PALETTE.length] }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
};

/* ---------------- CHARTS ---------------- */
const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: "index", intersect: false },
  plugins: { legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 12 } } } },
  scales: {
    x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 12 } },
    y: { beginAtZero: true, grid: { color: "rgba(148,163,184,0.18)" }, ticks: { precision: 0 } },
  },
};

export const LineChart = ({ labels, series, height = 280 }) => (
  <div style={{ height }}>
    <Line
      options={baseOptions}
      data={{
        labels,
        datasets: series.map((s, i) => ({
          label: s.label,
          data: s.data,
          borderColor: s.color || PALETTE[i],
          backgroundColor: `${s.color || PALETTE[i]}22`,
          fill: i === 0,
          tension: 0.35,
          pointRadius: labels.length > 40 ? 0 : 3,
          borderWidth: 2,
          borderDash: s.dashed ? [6, 4] : undefined,
        })),
      }}
    />
  </div>
);

export const BarChart = ({ labels, series, height = 260, horizontal = false, stacked = false }) => (
  <div style={{ height }}>
    <Bar
      options={{
        ...baseOptions,
        indexAxis: horizontal ? "y" : "x",
        scales: {
          x: { ...baseOptions.scales.x, stacked, beginAtZero: true },
          y: { ...baseOptions.scales.y, stacked, grid: { display: !horizontal } },
        },
        plugins: { ...baseOptions.plugins, legend: { display: series.length > 1, position: "bottom" } },
      }}
      data={{
        labels,
        datasets: series.map((s, i) => ({
          label: s.label,
          data: s.data,
          backgroundColor: s.color || PALETTE[i],
          borderRadius: 6,
          maxBarThickness: 38,
        })),
      }}
    />
  </div>
);

export const DonutChart = ({ labels, data, height = 240 }) => (
  <div style={{ height }}>
    <Doughnut
      options={{ responsive: true, maintainAspectRatio: false, cutout: "64%", plugins: { legend: { position: "bottom", labels: { boxWidth: 12 } } } }}
      data={{ labels, datasets: [{ data, backgroundColor: PALETTE, borderWidth: 2, borderColor: "#ffffff" }] }}
    />
  </div>
);

/* Authenticated file download (CSV / XLSX). */
export const downloadReport = async (params) => {
  const response = await fetch(`${ANALYTICS_API}/admin/export?${buildQuery(params)}`);
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || "Export failed.");
  }
  const blob = await response.blob();
  const name =
    (response.headers.get("Content-Disposition") || "").match(/filename="([^"]+)"/)?.[1] ||
    `imsec-analytics-${params.report}-${params.from}_to_${params.to}.${params.format}`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

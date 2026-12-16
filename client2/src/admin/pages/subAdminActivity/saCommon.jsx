import React, { useEffect, useState } from "react";
import { FaTimes } from "react-icons/fa";
import { API_BASE, Guard, StateBox, buildQuery, fmtDateTime, fmtDuration, useAnalytics } from "../websiteAnalytics/waCommon";

/* =========================================================
   SUB-ADMIN ACTIVITY – shared pieces
========================================================= */

export const AUDIT_API = `${API_BASE}/api/audit`;

export const useAudit = (endpoint, params, options = {}) => useAnalytics(endpoint, params, { ...options, base: AUDIT_API });

export const auditFetch = async (path, options = {}) => {
  const response = await fetch(`${AUDIT_API}/admin/${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.success === false) throw new Error(result.message || `Request failed (${response.status})`);
  return result;
};

/* ---------------- LABELS ---------------- */
const LABELS = {
  success: "Success",
  failed: "Failed",
  info: "Info",
  active: "Active",
  logged_out: "Logged out",
  expired: "Expired",
  timed_out: "Timed out",
  forced: "Forced logout",
  manual_logout: "Manual logout",
  token_expired: "Token expired",
  forced_by_super_admin: "Forced by Super Admin",
  account_deactivated: "Account deactivated",
  account_deleted: "Account deleted",
  unknown_account: "Unknown account",
  account_inactive: "Account inactive",
  invalid_password: "Wrong password",
  invalid_otp: "Wrong OTP",
  changed_by_user: "Changed by Sub-Admin",
  reset_requested: "Reset requested (forgot password)",
  reset_via_forgot_password: "Reset via forgot password",
  reset_by_admin: "Reset by Admin",
  failed_login: "Failed login",
  permission_denied: "Permission denied",
  forced_logout: "Forced logout",
  account_activated: "Account activated",
  created: "Created",
  updated: "Updated",
  deleted: "Deleted",
  file_uploaded: "File uploaded",
  failed_request: "Failed request",
  password: "Password",
  "password+otp": "Password + OTP",
};

export const label = (value) => {
  const v = String(value ?? "");
  if (LABELS[v]) return LABELS[v];
  if (v.startsWith("inactivity_timeout")) return "Inactivity timeout";
  return v.replace(/_/g, " ") || "—";
};

const TONE = {
  success: "ok", active: "ok", created: "ok", logged_out: "muted", info: "info", updated: "info", file_uploaded: "info",
  failed: "bad", deleted: "bad", forced: "bad", failed_request: "bad", failed_login: "bad", permission_denied: "bad",
  expired: "warn", timed_out: "warn",
};

export const Badge = ({ value, children }) => (
  <span className={`sa-badge is-${TONE[value] || "muted"}`}>{children || label(value)}</span>
);

export const Who = ({ row, onOpen }) => (
  <div className="sa-who">
    {onOpen && row.adminId ? (
      <button type="button" className="wa-linkBtn" onClick={() => onOpen(row.adminId)}>
        {row.name || "—"}
      </button>
    ) : (
      <strong>{row.name || "—"}</strong>
    )}
    <small>{row.department || row.email || ""}</small>
  </div>
);

export const deviceText = (r) => [r.device, `${r.browser || ""} ${r.browserVersion || ""}`.trim(), r.os].filter(Boolean).join(" · ") || "—";

export const sessionEnd = (s) => {
  if (!s) return "—";
  if (s.status === "active") return <Badge value="active">Still active</Badge>;
  return (
    <span>
      {fmtDateTime(s.endedAt)} <small className="sa-muted">({label(s.endReason || s.status)})</small>
    </span>
  );
};

export { fmtDuration };

/* ---------------- SERVER-SIDE TABLE ---------------- */
export const ServerTable = ({ endpoint, query, columns, extra = {}, onRowClick, empty, refreshMs = 0, render }) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [order, setOrder] = useState("desc");
  const key = buildQuery({ ...query, ...extra });
  useEffect(() => setPage(1), [key]);
  const { data, loading, error } = useAudit(endpoint, { ...query, ...extra, page, limit, order }, { refreshMs });
  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;
  return (
    <>
      {render && data && render(data)}
      <Guard loading={loading && !data} error={error} rows={6}>
        {!data?.rows?.length ? (
          <StateBox message={empty || "No records for the selected filters."} />
        ) : (
          <div className="wa-tableWrap">
            <table className="wa-table sa-table">
              <thead>
                <tr>
                  {columns.map((c, i) => (
                    <th
                      key={c.key}
                      className={i === 0 ? "is-sortable" : ""}
                      onClick={i === 0 ? () => setOrder((o) => (o === "desc" ? "asc" : "desc")) : undefined}
                      title={i === 0 ? "Sort by time" : undefined}
                    >
                      {c.label}
                      {i === 0 && <span className="wa-sortMark">{order === "desc" ? "▼" : "▲"}</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row, i) => (
                  <tr key={row._id || i} className={onRowClick ? "is-clickable" : ""} onClick={onRowClick ? () => onRowClick(row) : undefined}>
                    {columns.map((c) => (
                      <td key={c.key}>{c.render ? c.render(row) : row[c.key] ?? "—"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="wa-pager">
              <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>
                Prev
              </button>
              <span>
                Page {page} of {pages} · {data.total.toLocaleString("en-IN")} records
              </span>
              <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}>
                Next
              </button>
              <select value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }} aria-label="Rows per page">
                {[25, 50, 100].map((n) => (
                  <option key={n} value={n}>{n} / page</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Guard>
    </>
  );
};

/* ---------------- BEFORE / AFTER ---------------- */
export const ChangesTable = ({ changes, files }) => (
  <>
    {changes?.length ? (
      <div className="wa-tableWrap">
        <table className="wa-table sa-diff">
          <thead>
            <tr>
              <th>Field</th>
              <th>Before</th>
              <th>After</th>
            </tr>
          </thead>
          <tbody>
            {changes.map((c, i) => (
              <tr key={i}>
                <td><code>{c.field}</code></td>
                <td className="sa-before">{c.before === "" ? <em>empty</em> : c.before}</td>
                <td className="sa-after">{c.after === "" ? <em>empty</em> : c.after}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : null}
    {files?.length ? (
      <ul className="sa-files">
        {files.map((f, i) => (
          <li key={i}>
            <strong>{f.name}</strong> <small>{f.type} · {(Number(f.size || 0) / 1024).toFixed(1)} KB · field “{f.field}”</small>
          </li>
        ))}
      </ul>
    ) : null}
    {!changes?.length && !files?.length && <p className="sa-muted">No field-level changes recorded.</p>}
  </>
);

/* ---------------- ACTIVITY DRAWER ---------------- */
export const ActivityDrawer = ({ id, onClose }) => {
  const { data, loading, error } = useAudit(`activities/${id}`, {}, { enabled: Boolean(id) });
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  if (!id) return null;
  return (
    <div className="sa-drawerBack" onClick={onClose} role="presentation">
      <aside className="sa-drawer" onClick={(e) => e.stopPropagation()} aria-label="Activity details">
        <header>
          <h3>Activity details</h3>
          <button type="button" onClick={onClose} aria-label="Close"><FaTimes /></button>
        </header>
        <Guard loading={loading} error={error} rows={8}>
          {data && (
            <div className="sa-drawerBody">
              <dl className="sa-dl">
                <dt>Sub-Admin</dt><dd>{data.name} <small>{data.email}</small></dd>
                <dt>Department</dt><dd>{data.department || "—"}</dd>
                <dt>Time</dt><dd>{fmtDateTime(data.ts)}</dd>
                <dt>Module</dt><dd>{data.module || "—"}</dd>
                <dt>Action</dt><dd><Badge value={data.action} /> <Badge value={data.status} /></dd>
                <dt>Record</dt><dd>{data.recordLabel || "—"} {data.recordId && <small><code>{data.recordId}</code></small>}</dd>
                <dt>Request</dt><dd><code>{data.method} {data.route}</code>{data.statusCode ? ` → ${data.statusCode}` : ""}</dd>
                <dt>Session</dt><dd><code>{data.sessionId ? `${data.sessionId.slice(0, 10)}…` : "—"}</code></dd>
              </dl>
              <h4>Before / after</h4>
              <ChangesTable changes={data.changes} files={data.files} />
              {data.related?.length > 0 && (
                <>
                  <h4>Same request</h4>
                  <ul className="sa-related">
                    {data.related.map((r) => (
                      <li key={r._id}>
                        <Badge value={r.action} /> {r.module} · {r.recordLabel || r.recordId || "—"}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </Guard>
      </aside>
    </div>
  );
};

/* ---------------- EXPORT ---------------- */
const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (ch !== "\r") cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
};

const escapeHtml = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export const exportAudit = async (params) => {
  const format = params.format === "pdf" ? "csv" : params.format;
  const response = await fetch(`${AUDIT_API}/admin/export?${buildQuery({ ...params, format })}`);
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || "Export failed.");
  }
  if (params.format === "pdf") {
    // Opens a print-ready page; choose “Save as PDF” in the print dialog.
    const rows = parseCsv((await response.text()).replace(/^﻿/, ""));
    const head = rows.slice(0, 5).map((r) => `<p>${escapeHtml(r[0])}</p>`).join("");
    const body = rows
      .slice(6)
      .map((r) => (r.filter(Boolean).length === 1 ? `<tr class="sec"><td colspan="20">${escapeHtml(r[0])}</td></tr>` : `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`))
      .join("");
    const win = window.open("", "_blank");
    if (!win) throw new Error("Allow pop-ups to create the PDF.");
    win.document.write(`<!doctype html><html><head><title>IMSEC audit report</title><style>
      body{font-family:Segoe UI,Arial,sans-serif;color:#0f172a;margin:24px}
      .top{border-bottom:3px solid #fdb913;margin-bottom:12px} .top p{margin:2px 0;font-size:12px} .top p:first-child{font-size:18px;font-weight:700;color:#002147}
      table{border-collapse:collapse;width:100%;font-size:10px} td{border:1px solid #cbd5e1;padding:4px;vertical-align:top}
      tr:first-child td,tr.sec td{background:#002147;color:#fff;font-weight:600} @page{size:landscape;margin:12mm}
    </style></head><body><div class="top">${head}</div><table>${body}</table></body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
    return;
  }
  const blob = await response.blob();
  const name = (response.headers.get("Content-Disposition") || "").match(/filename="([^"]+)"/)?.[1] || `imsec-audit-${params.report}.${format}`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

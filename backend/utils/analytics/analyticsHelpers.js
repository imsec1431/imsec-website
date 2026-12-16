/* =========================================================
   WEBSITE ANALYTICS – SHARED HELPERS
   (user agent, traffic source, department, dates)
========================================================= */

/* ---------------- DEPARTMENTS ----------------
   Public URL key  ->  Department slug in MongoDB  */
export const DEPARTMENTS = [
  { key: "CSE", name: "Computer Science & Engineering", slug: "computer-science-engineering" },
  { key: "CS", name: "Computer Science", slug: "computer-science" },
  { key: "CSE-AIML", name: "CSE (AI & ML)", slug: "computer-science-and-engineering-ai-and-ml" },
  { key: "CSD", name: "Computer Science & Design", slug: "computer-science-and-design" },
  { key: "IT", name: "Information Technology", slug: "information-technology" },
  { key: "ECE", name: "Electronics & Communication", slug: "electronics-and-communication" },
  { key: "BT", name: "Biotechnology", slug: "biotechnology" },
  { key: "ASH", name: "Applied Science & Humanities", slug: "applied-science-and-humanities" },
  { key: "MCA", name: "Computer Application (MCA)", slug: "master-of-computer-application" },
  { key: "MBA", name: "Business Administration (MBA)", slug: "master-of-business-administration" },
  { key: "MTECH", name: "M.Tech", slug: "master-of-technology" },
];

const DEPT_BY_KEY = new Map(DEPARTMENTS.map((d) => [d.key.toUpperCase(), d]));
const DEPT_BY_SLUG = new Map(DEPARTMENTS.map((d) => [d.slug, d]));

export const departmentKeyFromSlug = (slug) => DEPT_BY_SLUG.get(slug)?.key || "";
export const departmentName = (key) => DEPT_BY_KEY.get(String(key).toUpperCase())?.name || key;

/* "/Departments/MCA" -> "MCA" */
export const departmentFromPath = (path) => {
  const m = String(path || "").match(/^\/departments\/([^/?#]+)/i);
  if (!m) return "";
  return DEPT_BY_KEY.get(m[1].toUpperCase())?.key || "";
};

/* Website section from the first path segment. */
export const sectionFromPath = (path) => {
  const seg = String(path || "/").split("/")[1] || "";
  if (!seg) return "Home";
  if (/^departments$/i.test(seg)) return "Departments";
  return decodeURIComponent(seg).replace(/[-_]+/g, " ").slice(0, 60);
};

/* ---------------- USER AGENT (no fingerprinting) ---------------- */
export const BOT_PATTERN =
  /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|headless|lighthouse|pingdom|uptime|monitor|curl|wget|python-requests|axios|node-fetch|postman/i;

export const parseUserAgent = (ua = "") => {
  const s = String(ua);
  let device = "Desktop";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(s)) device = "Tablet";
  else if (/mobi|iphone|ipod|android.*mobile|windows phone|blackberry|opera mini/i.test(s)) device = "Mobile";

  let browser = "Other";
  if (/edg\//i.test(s)) browser = "Edge";
  else if (/opr\/|opera/i.test(s)) browser = "Opera";
  else if (/samsungbrowser/i.test(s)) browser = "Samsung Internet";
  else if (/firefox|fxios/i.test(s)) browser = "Firefox";
  else if (/chrome|crios/i.test(s)) browser = "Chrome";
  else if (/safari/i.test(s)) browser = "Safari";

  let os = "Other";
  if (/windows/i.test(s)) os = "Windows";
  else if (/android/i.test(s)) os = "Android";
  else if (/iphone|ipad|ipod/i.test(s)) os = "iOS";
  else if (/mac os x|macintosh/i.test(s)) os = "macOS";
  else if (/cros/i.test(s)) os = "ChromeOS";
  else if (/linux/i.test(s)) os = "Linux";

  return { device, browser, os };
};

/* ---------------- APPROXIMATE LOCATION ----------------
   Country comes from a CDN header when one is present,
   otherwise from the browser time zone. No IP lookup.   */
const TZ_COUNTRY = {
  "Asia/Kolkata": "India", "Asia/Calcutta": "India",
  "Asia/Dubai": "United Arab Emirates", "Asia/Muscat": "Oman", "Asia/Qatar": "Qatar",
  "Asia/Riyadh": "Saudi Arabia", "Asia/Kuwait": "Kuwait", "Asia/Bahrain": "Bahrain",
  "Asia/Kathmandu": "Nepal", "Asia/Katmandu": "Nepal", "Asia/Dhaka": "Bangladesh",
  "Asia/Colombo": "Sri Lanka", "Asia/Karachi": "Pakistan", "Asia/Thimphu": "Bhutan",
  "Asia/Singapore": "Singapore", "Asia/Kuala_Lumpur": "Malaysia", "Asia/Bangkok": "Thailand",
  "Asia/Jakarta": "Indonesia", "Asia/Manila": "Philippines", "Asia/Shanghai": "China",
  "Asia/Hong_Kong": "Hong Kong", "Asia/Tokyo": "Japan", "Asia/Seoul": "South Korea",
  "Europe/London": "United Kingdom", "Europe/Dublin": "Ireland", "Europe/Paris": "France",
  "Europe/Berlin": "Germany", "Europe/Amsterdam": "Netherlands", "Europe/Rome": "Italy",
  "Europe/Madrid": "Spain", "Europe/Moscow": "Russia", "Europe/Stockholm": "Sweden",
  "Europe/Zurich": "Switzerland", "Europe/Warsaw": "Poland",
  "America/New_York": "United States", "America/Chicago": "United States",
  "America/Denver": "United States", "America/Los_Angeles": "United States",
  "America/Phoenix": "United States", "America/Toronto": "Canada", "America/Vancouver": "Canada",
  "America/Sao_Paulo": "Brazil", "America/Mexico_City": "Mexico",
  "Australia/Sydney": "Australia", "Australia/Melbourne": "Australia", "Australia/Perth": "Australia",
  "Pacific/Auckland": "New Zealand", "Africa/Johannesburg": "South Africa",
  "Africa/Lagos": "Nigeria", "Africa/Nairobi": "Kenya", "Africa/Cairo": "Egypt",
};

export const countryFrom = ({ cdnCountry, timezone }) => {
  if (cdnCountry && /^[A-Z]{2}$/.test(cdnCountry) && cdnCountry !== "XX") {
    try {
      return new Intl.DisplayNames(["en"], { type: "region" }).of(cdnCountry) || cdnCountry;
    } catch {
      return cdnCountry;
    }
  }
  if (timezone && TZ_COUNTRY[timezone]) return TZ_COUNTRY[timezone];
  if (timezone && timezone.includes("/")) return `Other (${timezone.split("/")[0]})`;
  return "Unknown";
};

/* ---------------- TRAFFIC SOURCE ---------------- */
const SEARCH = /(^|\.)(google|bing|yahoo|duckduckgo|baidu|yandex|ecosia|ask)\./i;
const SOCIAL =
  /(^|\.)(facebook|fb|instagram|linkedin|lnkd|twitter|t\.co|x\.com|youtube|youtu\.be|whatsapp|wa\.me|telegram|t\.me|reddit|pinterest|quora|snapchat|threads)\b/i;
const EMAIL = /(mail\.google|outlook\.|mail\.yahoo|webmail|mail\.)/i;

export const classifyTraffic = ({ referrer, utm = {}, siteHost }) => {
  const clean = (v) => String(v || "").trim().toLowerCase().slice(0, 100);
  const source = clean(utm.source);
  const medium = clean(utm.medium);
  const base = {
    campaign: clean(utm.campaign),
    term: clean(utm.term),
    content: clean(utm.content),
  };

  let refHost = "";
  try {
    refHost = referrer ? new URL(referrer).hostname.replace(/^www\./, "") : "";
  } catch {
    refHost = "";
  }
  if (refHost && siteHost && refHost === siteHost.replace(/^www\./, "")) refHost = "";

  if (source || medium) {
    let channel = "Other Campaigns";
    if (/^(cpc|ppc|paid|paidsearch|paid_search|sem)$/.test(medium)) channel = "Paid Search";
    else if (/^(email|e-mail|newsletter)$/.test(medium)) channel = "Email";
    else if (/social|sm|social-network|social-media/.test(medium) || SOCIAL.test(source)) channel = "Social Media";
    else if (medium === "organic") channel = "Organic Search";
    else if (medium === "referral") channel = "Referral";
    return { channel, source: source || "(not set)", medium: medium || "(not set)", referrerHost: refHost, ...base };
  }

  if (!refHost) return { channel: "Direct", source: "(direct)", medium: "(none)", referrerHost: "", ...base };
  if (SEARCH.test(refHost)) return { channel: "Organic Search", source: refHost.split(".")[0], medium: "organic", referrerHost: refHost, ...base };
  if (SOCIAL.test(refHost)) return { channel: "Social Media", source: refHost, medium: "social", referrerHost: refHost, ...base };
  if (EMAIL.test(refHost)) return { channel: "Email", source: refHost, medium: "email", referrerHost: refHost, ...base };
  return { channel: "Referral", source: refHost, medium: "referral", referrerHost: refHost, ...base };
};

/* ---------------- DATES (Asia/Kolkata) ---------------- */
export const REPORT_TZ = "Asia/Kolkata";
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/* Date -> "YYYY-MM-DD" in IST */
export const istDateKey = (date) =>
  new Date(new Date(date).getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);

/* "YYYY-MM-DD" (IST) -> UTC Date at IST midnight */
export const istMidnight = (key) => new Date(new Date(`${key}T00:00:00Z`).getTime() - IST_OFFSET_MS);

export const addDays = (key, n) => {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

const isDateKey = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ""));

/* Parses ?from=YYYY-MM-DD&to=YYYY-MM-DD (inclusive, IST).
   Defaults to the last 30 days. Also returns the previous
   period of equal length (or ?compareFrom/compareTo).     */
export const parseRange = (query = {}) => {
  const today = istDateKey(new Date());
  let to = isDateKey(query.to) ? query.to : today;
  let from = isDateKey(query.from) ? query.from : addDays(to, -29);
  if (from > to) [from, to] = [to, from];

  const days = Math.round((istMidnight(to) - istMidnight(from)) / 86400000) + 1;
  if (days > 1100) from = addDays(to, -1099);

  let cFrom;
  let cTo;
  if (isDateKey(query.compareFrom) && isDateKey(query.compareTo)) {
    cFrom = query.compareFrom;
    cTo = query.compareTo;
  } else {
    cTo = addDays(from, -1);
    cFrom = addDays(cTo, -(Math.min(days, 1100) - 1));
  }

  return {
    from,
    to,
    days: Math.min(days, 1100),
    start: istMidnight(from),
    end: istMidnight(addDays(to, 1)),
    compare: { from: cFrom, to: cTo, start: istMidnight(cFrom), end: istMidnight(addDays(cTo, 1)) },
  };
};

export const pctChange = (current, previous) => {
  if (!previous) return current ? null : 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
};

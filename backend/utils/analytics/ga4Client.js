import crypto from "crypto";
import fs from "fs";

/* =========================================================
   GOOGLE ANALYTICS 4 – DATA API CLIENT (server side only)

   Credentials are read ONLY from environment variables:
     GA4_CREDENTIALS_FILE = /path/to/service-account.json
   or
     GA4_CLIENT_EMAIL     = xxx@project.iam.gserviceaccount.com
     GA4_PRIVATE_KEY      = "-----BEGIN PRIVATE KEY-----\n..."

   The service account e-mail must be added as a "Viewer"
   on the GA4 property (Admin → Property access management).
========================================================= */

const SCOPE = "https://www.googleapis.com/auth/analytics.readonly";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API = "https://analyticsdata.googleapis.com/v1beta";

let credentialsCache;

export const getGa4Credentials = () => {
  if (credentialsCache !== undefined) return credentialsCache;
  try {
    if (process.env.GA4_CREDENTIALS_FILE) {
      const json = JSON.parse(fs.readFileSync(process.env.GA4_CREDENTIALS_FILE, "utf8"));
      credentialsCache = { email: json.client_email, key: json.private_key };
    } else if (process.env.GA4_CLIENT_EMAIL && process.env.GA4_PRIVATE_KEY) {
      credentialsCache = {
        email: process.env.GA4_CLIENT_EMAIL,
        key: process.env.GA4_PRIVATE_KEY.replace(/\\n/g, "\n"),
      };
    } else {
      credentialsCache = null;
    }
  } catch (error) {
    console.error("GA4 credentials could not be read:", error.message);
    credentialsCache = null;
  }
  return credentialsCache;
};

const b64url = (input) => Buffer.from(input).toString("base64url");

let tokenCache = { token: "", expiresAt: 0 };

const getAccessToken = async () => {
  if (tokenCache.token && tokenCache.expiresAt > Date.now() + 60_000) return tokenCache.token;
  const creds = getGa4Credentials();
  if (!creds) throw new Error("GA4 credentials are not configured on the server.");

  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(JSON.stringify({ iss: creds.email, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 }));
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  const assertion = `${header}.${claims}.${signer.sign(creds.key).toString("base64url")}`;

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error_description || result.error || "Google token request failed.");
  tokenCache = { token: result.access_token, expiresAt: Date.now() + result.expires_in * 1000 };
  return tokenCache.token;
};

/* Results are cached for 5 minutes to protect the API quota. */
const cache = new Map();

const callApi = async (propertyId, method, body) => {
  const cacheKey = `${propertyId}:${method}:${JSON.stringify(body)}`;
  const hit = cache.get(cacheKey);
  const ttl = method === "runRealtimeReport" ? 30_000 : 5 * 60_000;
  if (hit && hit.at > Date.now() - ttl) return hit.data;

  const token = await getAccessToken();
  const response = await fetch(`${API}/properties/${propertyId}:${method}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) {
    const message = data?.error?.message || `GA4 API error ${response.status}`;
    const error = new Error(response.status === 429 ? `GA4 quota exceeded: ${message}` : message);
    error.status = response.status;
    throw error;
  }
  cache.set(cacheKey, { at: Date.now(), data });
  if (cache.size > 200) cache.delete(cache.keys().next().value);
  return data;
};

/* Converts a GA4 report response to plain rows. */
export const toRows = (report) => {
  const dims = (report.dimensionHeaders || []).map((h) => h.name);
  const mets = (report.metricHeaders || []).map((h) => h.name);
  return (report.rows || []).map((row) => {
    const out = {};
    dims.forEach((d, i) => (out[d] = row.dimensionValues?.[i]?.value ?? ""));
    mets.forEach((m, i) => (out[m] = Number(row.metricValues?.[i]?.value ?? 0)));
    return out;
  });
};

export const runReport = (propertyId, body) => callApi(propertyId, "runReport", body);
export const runRealtimeReport = (propertyId, body) => callApi(propertyId, "runRealtimeReport", body);

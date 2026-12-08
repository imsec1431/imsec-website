import axios from "axios";

/* =========================================================
   API URL
========================================================= */

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const API_URL = `${API_BASE_URL}/api/government-scholarship-policy`;

/* =========================================================
   GET PUBLIC GOVERNMENT SCHOLARSHIP POLICY
========================================================= */

export const getPublicGovernmentScholarshipPolicy = async () => {
  const response = await axios.get(`${API_URL}/public`);

  return response.data;
};

/* =========================================================
   GET PDF URLS
========================================================= */

const extractGoogleDriveFileId = (url) => {
  const match =
    url.match(/drive\.google\.com\/file\/d\/([^/]+)/i) ||
    url.match(/drive\.google\.com\/open\?id=([^&]+)/i) ||
    url.match(/drive\.google\.com\/uc\?(?:.*&)?id=([^&]+)/i);

  return match ? match[1] : "";
};

export const getGovernmentScholarshipPdfUrl = (pdfUrl) => {
  if (!pdfUrl || typeof pdfUrl !== "string") {
    return "";
  }

  const trimmed = pdfUrl.trim();
  if (!trimmed) {
    return "";
  }

  if (trimmed.startsWith("/")) {
    return `${API_BASE_URL}${trimmed}`;
  }

  return trimmed;
};

export const getGovernmentScholarshipEmbedUrl = (pdfUrl) => {
  const resolved = getGovernmentScholarshipPdfUrl(pdfUrl);
  if (!resolved) {
    return "";
  }

  const driveId = extractGoogleDriveFileId(resolved);
  if (driveId) {
    return `https://drive.google.com/file/d/${driveId}/preview`;
  }

  return resolved;
};

export const getGovernmentScholarshipDownloadUrl = (pdfUrl) => {
  const resolved = getGovernmentScholarshipPdfUrl(pdfUrl);
  if (!resolved) {
    return "";
  }

  const driveId = extractGoogleDriveFileId(resolved);
  if (driveId) {
    return `https://drive.google.com/uc?export=download&id=${driveId}`;
  }

  return resolved;
};

/* =========================================================
   DEFAULT EXPORT
========================================================= */

const governmentScholarshipPolicyService = {
  getPublicGovernmentScholarshipPolicy,
  getGovernmentScholarshipPdfUrl,
  getGovernmentScholarshipEmbedUrl,
  getGovernmentScholarshipDownloadUrl,
};

export default governmentScholarshipPolicyService;

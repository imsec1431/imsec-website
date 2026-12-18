import React, { useEffect, useState } from "react";
import { Alert, Button, Spinner } from "react-bootstrap";
import {
  FaDownload,
  FaExternalLinkAlt,
  FaFilePdf,
  FaSyncAlt,
} from "react-icons/fa";

import {
  getPublicGovernmentScholarshipPolicy,
  getGovernmentScholarshipPdfUrl,
  getGovernmentScholarshipDownloadUrl,
} from "../../services/governmentScholarshipPolicyService.js";

import DepartmentSubHero from "../Departments/shared/DepartmentSubHero";
import "./GovernmentScholarshipPolicy.css";
import "./admissionHero.css";

const GovernmentScholarshipPolicy = () => {
  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const loadPolicy = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublicGovernmentScholarshipPolicy();

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to load government scholarship policy."
        );
      }

      setPolicy(response?.data || null);
    } catch (err) {
      console.error("Public Government Scholarship Policy Error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load government scholarship policy."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPolicy();
  }, []);

  const rawPdfUrl = getGovernmentScholarshipPdfUrl(policy?.pdfUrl);
  const downloadPdfUrl = getGovernmentScholarshipDownloadUrl(policy?.pdfUrl);

  const safeFileName = `${(
    policy?.title || "Government-Scholarship-Policy"
  )
    .trim()
    .replace(/[^a-z0-9-_]+/gi, "-")
    .replace(/^-+|-+$/g, "")}.pdf`;

  const handleViewPdf = () => {
    if (!rawPdfUrl) {
      setError("Government scholarship policy PDF is not available.");
      return;
    }

    window.open(rawPdfUrl, "_blank", "noopener,noreferrer");
  };

  const handleDownloadPdf = async () => {
    if (!downloadPdfUrl) {
      setError("Government scholarship policy PDF is not available.");
      return;
    }

    try {
      setDownloading(true);
      const response = await fetch(downloadPdfUrl);

      if (!response.ok) {
        throw new Error("Download failed");
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = safeFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      const link = document.createElement("a");
      link.href = downloadPdfUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.download = safeFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="government-scholarship-public-page">
        <div className="government-scholarship-loading">
          <Spinner animation="border" />
          <p>Loading scholarship policy...</p>
        </div>
      </div>
    );
  }

  if (error && !policy) {
    return (
      <div className="government-scholarship-public-page">
        <div className="government-scholarship-error">
          <Alert variant="danger">{error}</Alert>
          <button
            type="button"
            className="government-scholarship-retry-btn"
            onClick={loadPolicy}
          >
            <FaSyncAlt /> Retry
          </button>
        </div>
      </div>
    );
  }

  if (!policy) {
    return (
      <div className="government-scholarship-public-page">
        <div className="government-scholarship-container">
          <div className="government-scholarship-empty">
            <div className="government-scholarship-empty-icon">
              <FaFilePdf />
            </div>
            <h1>Government Scholarship Policies</h1>
            <p>
              The government scholarship policy PDF is currently not available.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="government-scholarship-public-page">
      <DepartmentSubHero
        className="admission-subhero"
        eyebrow="ADMISSIONS • SCHOLARSHIPS"
        title={policy.title || "Government Scholarship Policies"}
        subtitle="Official Government Scholarship Policy & Guidelines at IMSEC"
      />
      <div className="government-scholarship-container">
        {error && (
          <Alert
            variant="warning"
            className="government-scholarship-alert"
            dismissible
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        <section className="government-scholarship-pdf-section">
          <div className="government-scholarship-pdf-header">
            <div className="government-scholarship-pdf-title-group">
              <div
                className="government-scholarship-header-icon"
                aria-hidden="true"
              >
                <FaFilePdf />
                <span>PDF</span>
              </div>
              <div>
                <span>ADMISSIONS • GOVERNMENT SCHOLARSHIP POLICY</span>
                <h1>{policy.title || "Government Scholarship Policies"}</h1>
              </div>
            </div>

            {rawPdfUrl ? (
              <div className="government-scholarship-pdf-header-actions">
                <Button
                  type="button"
                  className="government-scholarship-header-open"
                  onClick={handleViewPdf}
                >
                  <FaExternalLinkAlt /> View PDF
                </Button>

                <Button
                  type="button"
                  className="government-scholarship-header-download"
                  onClick={handleDownloadPdf}
                  disabled={downloading}
                >
                  <FaDownload />{" "}
                  {downloading ? "Downloading..." : "Download PDF"}
                </Button>
              </div>
            ) : (
              <span className="government-scholarship-unavailable-pill">
                PDF Not Available
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default GovernmentScholarshipPolicy;

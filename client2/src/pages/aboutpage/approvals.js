import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  FaSearch,
  FaFilePdf,
  FaExternalLinkAlt,
  FaUniversity,
  FaCalendarAlt,
  FaArrowRight,
  FaTimes,
  FaFolderOpen,
} from "react-icons/fa";
import "./approvals.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const Approvals = () => {
  const [documents, setDocuments] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${API_BASE_URL}/api/approvals-affiliations`,
        );

        setDocuments(response.data?.data || []);
      } catch (err) {
        console.error("Failed to fetch approvals and affiliations:", err);

        setError(
          "Unable to load approvals and affiliations. Please try again later.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
  }, []);

  const documentTypes = [
    "All",
    "Approval",
    "Affiliation",
    "Certificate",
    "Other",
  ];

  const typeCounts = useMemo(() => {
    const counts = {
      All: documents.length,
      Approval: 0,
      Affiliation: 0,
      Certificate: 0,
      Other: 0,
    };

    documents.forEach((item) => {
      if (counts[item.documentType] !== undefined) {
        counts[item.documentType] += 1;
      } else {
        counts.Other += 1;
      }
    });

    return counts;
  }, [documents]);

  const getDocumentTypeName = (item) => {
    if (item.documentType === "Other") {
      return item.otherDocumentType || "Other";
    }

    return item.documentType;
  };

  const filteredDocuments = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();

    return documents.filter((item) => {
      const matchesCategory =
        activeFilter === "All" || item.documentType === activeFilter;

      if (!matchesCategory) return false;
      if (!keyword) return true;

      const haystack = [
        item.title,
        item.description,
        item.issuingAuthority,
        item.session,
        item.documentType,
        item.otherDocumentType,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(keyword);
    });
  }, [documents, activeFilter, searchQuery]);

  const scrollToDocuments = () => {
    const target = document.getElementById("approvals-documents");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleQuickFilter = (type) => {
    setActiveFilter(type);
    scrollToDocuments();
  };

  return (
    <main className="approvals-page">
      {/* ================= HERO ================= */}
      <section className="approvals-hero" aria-labelledby="approvals-hero-title">
        <div className="approvals-hero-grid">
          <div className="approvals-hero-content">
            <span className="approvals-hero-eyebrow">
              About IMSEC • Statutory Recognition
            </span>
            <h1 id="approvals-hero-title">Approvals &amp; Affiliations</h1>
            <p>
              Official institutional approvals, university affiliations,
              accreditation certificates, and statutory compliance records of
              IMS Engineering College, Ghaziabad.
            </p>

            <div className="approvals-hero-actions">
              <button
                type="button"
                className="approvals-hero-btn is-primary"
                onClick={scrollToDocuments}
              >
                <span>Browse Documents</span>
                <FaArrowRight aria-hidden="true" />
              </button>

              <button
                type="button"
                className="approvals-hero-btn is-secondary"
                onClick={() => handleQuickFilter("Approval")}
              >
                Approvals ({loading ? "..." : typeCounts.Approval})
              </button>

              <button
                type="button"
                className="approvals-hero-btn is-secondary"
                onClick={() => handleQuickFilter("Affiliation")}
              >
                Affiliations ({loading ? "..." : typeCounts.Affiliation})
              </button>

              <Link
                to="/about/aboutimsec"
                className="approvals-hero-btn is-secondary"
              >
                About IMSEC
              </Link>
            </div>
          </div>

          <aside
            className="approvals-hero-panel"
            aria-label="Approvals and Affiliations Snapshot"
          >
            <div className="approvals-hero-panel-head">
              <span>Compliance Archive</span>
              <span className="approvals-hero-panel-pill">
                AICTE &amp; AKTU
              </span>
            </div>

            <div className="approvals-hero-panel-stats">
              <div className="approvals-hero-stat">
                <strong>{loading ? "..." : documents.length}</strong>
                <span>Documents</span>
              </div>
              <div className="approvals-hero-stat">
                <strong>{loading ? "..." : typeCounts.Approval}</strong>
                <span>Approvals</span>
              </div>
              <div className="approvals-hero-stat">
                <strong>{loading ? "..." : typeCounts.Affiliation}</strong>
                <span>Affiliations</span>
              </div>
            </div>

            <p className="approvals-hero-panel-note">
              Filter official statutory records by document type or search by
              issuing authority and academic session below.
            </p>
          </aside>
        </div>
      </section>

      {/* ================= CONTROLS & DOCUMENTS ================= */}
      <section
        id="approvals-documents"
        className="approvals-content-section"
      >
        <div className="approvals-container">
          {/* Search & Category Filter Card */}
          <div className="approvals-controls-card">
            <div className="approvals-search-box">
              <FaSearch className="approvals-search-icon" />
              <input
                type="text"
                placeholder="Search by document title, issuing authority, or session..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search approvals and affiliations"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="approvals-search-clear"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  <FaTimes />
                </button>
              )}
            </div>

            <div className="approvals-filters">
              {documentTypes.map((type) => {
                const isActive = activeFilter === type;

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setActiveFilter(type)}
                    className={`approvals-filter-btn ${
                      isActive ? "active" : ""
                    }`}
                  >
                    <span>{type}</span>
                    <span className="approvals-filter-count">
                      {typeCounts[type] ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="approvals-status-card">
              <div className="approvals-spinner" aria-hidden="true" />
              <h3>Loading Official Documents...</h3>
              <p>Please wait while we fetch approvals and affiliations.</p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="approvals-error-banner" role="alert">
              {error}
            </div>
          )}

          {/* Empty */}
          {!loading && !error && filteredDocuments.length === 0 && (
            <div className="approvals-status-card">
              <div className="approvals-empty-icon">
                <FaFolderOpen />
              </div>
              <h3>No Documents Found</h3>
              <p>
                {searchQuery
                  ? `No documents matched "${searchQuery}". Try adjusting your search or filter.`
                  : "No published documents are available in this category."}
              </p>
              {(activeFilter !== "All" || searchQuery) && (
                <button
                  type="button"
                  className="approvals-reset-btn"
                  onClick={() => {
                    setActiveFilter("All");
                    setSearchQuery("");
                  }}
                >
                  Reset Filters
                </button>
              )}
            </div>
          )}

          {/* Documents Grid */}
          {!loading && !error && filteredDocuments.length > 0 && (
            <div className="approvals-grid">
              {filteredDocuments.map((item, index) => (
                <article
                  className="approval-doc-card"
                  key={item._id || index}
                >
                  <div className="approval-doc-top">
                    <span className="approval-doc-badge">
                      {getDocumentTypeName(item)}
                    </span>

                    <span className="approval-doc-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3>{item.title}</h3>

                  {item.description && (
                    <p className="approval-doc-desc">{item.description}</p>
                  )}

                  {(item.issuingAuthority || item.session) && (
                    <div className="approval-doc-meta">
                      {item.issuingAuthority && (
                        <div className="approval-meta-row">
                          <FaUniversity />
                          <div>
                            <small>ISSUING AUTHORITY</small>
                            <span>{item.issuingAuthority}</span>
                          </div>
                        </div>
                      )}

                      {item.session && (
                        <div className="approval-meta-row">
                          <FaCalendarAlt />
                          <div>
                            <small>ACADEMIC SESSION</small>
                            <span>{item.session}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {item.pdfLink && (
                    <div className="approval-doc-footer">
                      <a
                        href={item.pdfLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="approval-pdf-btn"
                      >
                        <FaFilePdf />
                        <span>View Official PDF</span>
                        <FaExternalLinkAlt className="pdf-ext-icon" />
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="approvals-cta">
        <div className="approvals-cta-inner">
          <div className="approvals-cta-icon">
            <FaUniversity />
          </div>

          <span className="approvals-cta-badge">VERIFIED CREDENTIALS</span>

          <h2>Commitment to Quality &amp; Transparency</h2>

          <p>
            IMSEC adheres strictly to statutory standards laid down by AICTE,
            AKTU Lucknow, and national accreditation bodies to ensure holistic
            academic quality.
          </p>

          <div className="approvals-cta-actions">
            <Link to="/about/aboutimsec" className="approvals-cta-btn primary">
              About IMSEC <FaArrowRight />
            </Link>
            <Link
              to="/Academics/courses"
              className="approvals-cta-btn secondary"
            >
              Explore Courses <FaArrowRight />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Approvals;

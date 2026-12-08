import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaArrowRight,
  FaBalanceScale,
  FaBuilding,
  FaCalendarCheck,
  FaCheckCircle,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaEyeSlash,
  FaFileContract,
  FaFilePdf,
  FaHandshake,
  FaSearch,
  FaShieldAlt,
  FaSyncAlt,
  FaTimes,
  FaUserCheck,
} from "react-icons/fa";
import { fetchPlacementPolicies } from "../../services/placementPolicyService";
import "./PlacementPolicy.css";

const POLICY_PILLARS = [
  {
    icon: <FaUserCheck />,
    title: "Eligibility & Registration",
    desc: "Transparent academic criteria, active CDC portal registration, and student opt-in guidelines.",
  },
  {
    icon: <FaBalanceScale />,
    title: "Fair Offer Framework",
    desc: "Structured tiering across dream, core, and mass recruiters maximizing student opportunities.",
  },
  {
    icon: <FaHandshake />,
    title: "Drive Participation",
    desc: "Mandatory attendance in pre-placement talks, assessments, and scheduled interview rounds.",
  },
  {
    icon: <FaShieldAlt />,
    title: "Professional Conduct",
    desc: "Commitment to recruiter timelines, offer integrity, and institutional disciplinary standards.",
  },
];

const formatUpdatedDate = (dateValue) => {
  if (!dateValue) return "";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const PlacementPolicy = () => {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [docFilter, setDocFilter] = useState("all");
  const [sortBy, setSortBy] = useState("order");
  const [previewId, setPreviewId] = useState(null);

  const loadPolicies = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await fetchPlacementPolicies();
      setPolicies(Array.isArray(result?.data) ? result.data : []);
    } catch (err) {
      console.error("Placement Policy Public Error:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load Placement Policy details right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPolicies();
  }, [loadPolicies]);

  const sortedPolicies = useMemo(() => {
    return [...policies]
      .filter((item) => item?.isPublished !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [policies]);

  const pdfCount = useMemo(
    () => sortedPolicies.filter((p) => Boolean(p.pdfLink)).length,
    [sortedPolicies]
  );

  const filteredPolicies = useMemo(() => {
    const query = search.trim().toLowerCase();

    const matched = sortedPolicies.filter((policy) => {
      const matchesDoc =
        docFilter === "all" || (docFilter === "pdf" && Boolean(policy.pdfLink));
      const matchesQuery =
        !query ||
        [
          policy.title,
          policy.shortDescription,
          policy.content,
          policy.documentTitle,
        ]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(query));

      return matchesDoc && matchesQuery;
    });

    if (sortBy === "recent") {
      return [...matched].sort((a, b) => {
        const da = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
        const db = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
        return db - da;
      });
    }
    if (sortBy === "title-asc") {
      return [...matched].sort((a, b) =>
        (a.title || "").localeCompare(b.title || "")
      );
    }
    return matched;
  }, [sortedPolicies, search, docFilter, sortBy]);

  const hasActiveFilters =
    Boolean(search.trim()) || docFilter !== "all" || sortBy !== "order";

  const clearFilters = () => {
    setSearch("");
    setDocFilter("all");
    setSortBy("order");
  };

  const scrollToPolicies = () => {
    const el = document.getElementById("policy-documents-view");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="placement-policy-hero">
      <div className="policy-hero-grid">
        <div className="placement-policy-hero-content">
          <span className="policy-hero-eyebrow">
            Career &amp; Placement Guidelines
          </span>
          <h1>Placement Policy</h1>
          <p>
            Official framework, eligibility norms, student code of conduct, and
            process guidelines governing campus recruitment at IMSEC.
          </p>

          <div className="policy-hero-actions">
            <button
              type="button"
              className="policy-hero-btn is-primary"
              onClick={scrollToPolicies}
            >
              Read Policy Documents <FaArrowRight />
            </button>
            <Link
              to="/Placements/PlacementsRecords"
              className="policy-hero-btn is-secondary"
            >
              Placement Records <FaArrowRight />
            </Link>
            <Link
              to="/Placements/OurRecruiters"
              className="policy-hero-btn is-secondary"
            >
              <FaBuilding /> Our Recruiters
            </Link>
          </div>
        </div>

        <aside
          className="policy-hero-panel"
          aria-label="Placement Policy Snapshot"
        >
          <div className="policy-hero-panel-head">
            <span>Governance Overview</span>
            <span className="policy-hero-panel-pill">CDC Framework</span>
          </div>

          <div className="policy-hero-panel-stats">
            <div className="policy-panel-stat">
              <strong>{sortedPolicies.length}</strong>
              <span>Policies</span>
            </div>
            <div className="policy-panel-stat">
              <strong>{pdfCount}</strong>
              <span>Official PDFs</span>
            </div>
            <div className="policy-panel-stat">
              <strong>{POLICY_PILLARS.length}</strong>
              <span>Core Pillars</span>
            </div>
          </div>

          <p className="policy-hero-panel-note">
            Transparent campus recruitment rules balancing merit-based student
            opportunity with institutional commitments to hiring partners.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <main className="placement-policy-page">
        {renderHero()}

        <div className="placement-policy-status">
          <Spinner animation="border" role="status" />
          <h3>Loading Placement Policy...</h3>
          <p>Please wait while we fetch the latest campus placement policy.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="placement-policy-page">
      {/* ================= Hero Banner (Solid #002147 Navy + 2-Col Snapshot Panel) ================= */}
      {renderHero()}

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="placement-policy-content-wrap">
        <div className="placement-policy-container">
          {error && (
            <div className="policy-error-banner" role="alert">
              <div className="policy-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="policy-retry-btn"
                onClick={loadPolicies}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* ================= Core Policy Framework ================= */}
          <section className="policy-section">
            <Row className="align-items-center g-4 mb-4">
              <Col lg={8}>
                <span className="policy-section-eyebrow">
                  Institutional Governance
                </span>
                <h2>Campus Placement Guidelines</h2>
                <p>
                  The Career Development Cell establishes equitable and
                  transparent recruitment guidelines so every eligible student
                  receives fair access to corporate opportunities while honoring
                  recruiter commitments.
                </p>
                <div className="policy-intro-chips">
                  <span>
                    <FaCheckCircle /> Equal Opportunity Access
                  </span>
                  <span>
                    <FaCheckCircle /> Merit-Driven Process
                  </span>
                  <span>
                    <FaCheckCircle /> Recruiter Alignment
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="policy-highlight-box">
                  <div className="policy-highlight-icon">
                    <FaBalanceScale />
                  </div>
                  <h3>Student Responsibility</h3>
                  <p>
                    Familiarize yourself with offer tiers, bond disclosures, and
                    attendance protocols before registering for any campus
                    placement drive.
                  </p>
                </div>
              </Col>
            </Row>

            <Row className="g-3">
              {POLICY_PILLARS.map((item) => (
                <Col lg={3} md={6} sm={6} key={item.title}>
                  <div className="policy-pillar-card">
                    <div className="policy-pillar-icon">{item.icon}</div>
                    <h4>{item.title}</h4>
                    <p>{item.desc}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Published Policy Documents & Clauses ================= */}
          <section className="policy-section" id="policy-documents-view">
            <div className="policy-directory-head">
              <div>
                <span className="policy-section-eyebrow">
                  Official Guidelines
                </span>
                <h2>Published Placement Policies</h2>
                <p>
                  Read policy clauses directly below or open and download the
                  official signed PDF documents.
                </p>
              </div>

              <div className="policy-head-controls">
                <div className="policy-count-chip">
                  <FaFileContract />
                  <span>
                    Showing <strong>{filteredPolicies.length}</strong> of{" "}
                    {sortedPolicies.length}
                  </span>
                </div>

                {sortedPolicies.length > 1 && (
                  <select
                    className="policy-sort-select"
                    aria-label="Sort placement policies"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="order">Sort: Default Order</option>
                    <option value="recent">Sort: Recently Updated</option>
                    <option value="title-asc">Title: A to Z</option>
                  </select>
                )}
              </div>
            </div>

            {sortedPolicies.length > 0 && (
              <div className="policy-filter-bar">
                <div className="policy-search-box">
                  <FaSearch className="policy-search-icon" />
                  <input
                    type="text"
                    placeholder="Search policies by title, clause summary, or document name..."
                    aria-label="Search placement policies"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  {search && (
                    <button
                      type="button"
                      className="policy-search-clear-btn"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>

                <div className="policy-filter-pills">
                  <button
                    type="button"
                    className={`policy-filter-pill ${
                      docFilter === "all" ? "is-active" : ""
                    }`}
                    onClick={() => setDocFilter("all")}
                  >
                    All Policies <span>{sortedPolicies.length}</span>
                  </button>
                  <button
                    type="button"
                    className={`policy-filter-pill ${
                      docFilter === "pdf" ? "is-active" : ""
                    }`}
                    onClick={() => setDocFilter("pdf")}
                  >
                    With Official PDF <span>{pdfCount}</span>
                  </button>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="policy-reset-btn"
                      onClick={clearFilters}
                    >
                      <FaTimes /> Reset
                    </button>
                  )}
                </div>
              </div>
            )}

            {filteredPolicies.length === 0 ? (
              <div className="policy-empty-box">
                <FaFileContract />
                <h3>
                  {sortedPolicies.length === 0
                    ? "Placement Policy Details Unavailable"
                    : "No Matching Policies Found"}
                </h3>
                <p>
                  {sortedPolicies.length === 0
                    ? "Official campus placement policies will appear here once published."
                    : "Try clearing or adjusting your search query."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="policy-retry-btn mt-3"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="placement-policy-list">
                {filteredPolicies.map((policy, index) => {
                  const key = policy._id || `policy-${index}`;
                  const isPreviewOpen = previewId === key;
                  const updatedStr = formatUpdatedDate(policy.updatedAt);

                  return (
                    <article className="placement-policy-card" key={key}>
                      <div className="placement-policy-card-header">
                        <div className="placement-policy-icon">
                          <FaFilePdf />
                        </div>

                        <div className="policy-card-title-wrap">
                          <div className="policy-card-meta-row">
                            <span className="policy-card-badge">
                              POLICY {String(index + 1).padStart(2, "0")}
                            </span>
                            {updatedStr && (
                              <span className="policy-updated-pill">
                                <FaCalendarCheck /> Updated {updatedStr}
                              </span>
                            )}
                          </div>
                          <h3>{policy.title}</h3>
                          {policy.shortDescription && (
                            <p>{policy.shortDescription}</p>
                          )}
                        </div>
                      </div>

                      {policy.content && (
                        <div className="placement-policy-content">
                          <div className="placement-policy-content-text">
                            {policy.content}
                          </div>
                        </div>
                      )}

                      {policy.pdfLink && (
                        <div className="placement-policy-document-wrap">
                          <div className="placement-policy-document">
                            <div className="placement-policy-document-info">
                              <FaFilePdf />
                              <div>
                                <strong>
                                  {policy.documentTitle ||
                                    "Official Placement Policy PDF"}
                                </strong>
                                <span>
                                  Signed Institutional Policy Document
                                </span>
                              </div>
                            </div>

                            <div className="placement-policy-document-actions">
                              <button
                                type="button"
                                className="placement-policy-preview-btn"
                                onClick={() =>
                                  setPreviewId(isPreviewOpen ? null : key)
                                }
                              >
                                {isPreviewOpen ? <FaEyeSlash /> : <FaEye />}
                                <span>
                                  {isPreviewOpen ? "Hide Preview" : "Preview"}
                                </span>
                              </button>

                              <a
                                href={policy.pdfLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="placement-policy-view-btn"
                              >
                                <FaExternalLinkAlt />
                                <span>View PDF</span>
                              </a>

                              <a
                                href={policy.pdfLink}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                className="placement-policy-download-btn"
                              >
                                <FaDownload />
                                <span>Download</span>
                              </a>
                            </div>
                          </div>

                          {isPreviewOpen && (
                            <div className="policy-preview-frame-wrap">
                              <iframe
                                title={
                                  policy.documentTitle ||
                                  policy.title ||
                                  "Placement Policy PDF"
                                }
                                src={policy.pdfLink}
                                className="policy-preview-iframe"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* ================= Bottom CTA Banner ================= */}
          <div className="policy-cta-banner">
            <div className="policy-cta-copy">
              <span className="policy-cta-badge">Career Development Cell</span>
              <h3>Equitable &amp; Student-Centric Placement Governance</h3>
              <p>
                For clarifications regarding offer policies, internship credits,
                or campus recruitment registration, reach out to your
                departmental CDC coordinator.
              </p>
            </div>

            <div className="policy-cta-actions">
              <Link
                to="/Placements/CDCTeam"
                className="policy-cta-btn is-gold"
              >
                Contact CDC Team <FaArrowRight />
              </Link>
              <Link
                to="/Placements/PlacementsRecords"
                className="policy-cta-btn is-outline"
              >
                Placement Records
              </Link>
              <Link
                to="/Placements/OurRecruiters"
                className="policy-cta-btn is-outline"
              >
                Our Recruiters
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default PlacementPolicy;

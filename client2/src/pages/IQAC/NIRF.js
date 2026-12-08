import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaBookOpen,
  FaCheckCircle,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaEyeSlash,
  FaFilePdf,
  FaFlask,
  FaGraduationCap,
  FaHandsHelping,
  FaSearch,
  FaShieldAlt,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";
import nirfService from "../../services/nirfService";
import "./nirf.css";

const NIRF_PARAMETERS = [
  {
    code: "TLR",
    title: "Teaching, Learning & Resources",
    desc: "Student strength, faculty-student ratio, faculty qualifications with Ph.D., and financial resource utilization.",
    icon: <FaBookOpen />,
  },
  {
    code: "RP",
    title: "Research & Professional Practice",
    desc: "Indexed publications, citation impact, granted & filed patents, and sponsored research or consultancy projects.",
    icon: <FaFlask />,
  },
  {
    code: "GO",
    title: "Graduation Outcomes",
    desc: "University examination pass rates, placements, higher studies admissions, and median salary metrics.",
    icon: <FaGraduationCap />,
  },
  {
    code: "OI",
    title: "Outreach & Inclusivity",
    desc: "Regional student diversity, women representation, economically disadvantaged support, and campus accessibility.",
    icon: <FaHandsHelping />,
  },
  {
    code: "PR",
    title: "Peer Perception",
    desc: "Academic peer and employer perception surveys reflecting institutional reputation and graduate quality.",
    icon: <FaAward />,
  },
];

const NIRF = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [previewDocId, setPreviewDocId] = useState(null);

  const loadNIRF = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await nirfService.getNIRF();
      const pageData = response?.data?.data || response?.data || response;
      setData(pageData || {});
    } catch (err) {
      console.error("Public NIRF Page Error:", err);
      setError(err?.message || "Unable to load NIRF information right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNIRF();
  }, [loadNIRF]);

  const hero = data?.hero || {};

  const records = useMemo(() => {
    if (!Array.isArray(data?.records)) return [];
    return [...data.records]
      .filter((record) => record?.published !== false && record?.pdfUrl)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [data]);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = !query
      ? records
      : records.filter((record) =>
          [record.title, record.heading]
            .filter(Boolean)
            .some((val) => String(val).toLowerCase().includes(query))
        );

    if (sortBy === "title-asc") {
      return [...list].sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""))
      );
    }

    if (sortBy === "title-desc") {
      return [...list].sort((a, b) =>
        String(b.title || "").localeCompare(String(a.title || ""))
      );
    }

    return list;
  }, [records, search, sortBy]);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (loading) {
    return (
      <main className="nirf-public-page">
        <div className="nirf-public-loading">
          <Spinner animation="border" role="status" />
          <h3>Loading NIRF Portal</h3>
          <p>Fetching National Institutional Ranking Framework records...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="nirf-public-page">
      {/* ================= Hero Banner (Solid #002147 + 2-Col Snapshot) ================= */}
      <section className="nirf-public-hero">
        <div className="nirf-hero-grid">
          <div className="nirf-hero-content">
            <span className="nirf-hero-label">
              INTERNAL QUALITY ASSURANCE CELL
            </span>
            <h1>{hero.title || "NIRF"}</h1>
            <p className="nirf-hero-subtitle">
              {hero.subtitle || "National Institutional Ranking Framework"}
            </p>
            <p className="nirf-hero-lead">
              Verified institutional disclosures, annual NIRF data submissions,
              and quality benchmarking metrics compiled by IMS Engineering
              College under the Ministry of Education framework.
            </p>

            <div className="nirf-hero-actions">
              <button
                type="button"
                className="nirf-hero-btn is-primary"
                onClick={() => scrollToSection("nirf-documents")}
              >
                <span>NIRF Documents</span>
                <FaArrowRight />
              </button>
              <button
                type="button"
                className="nirf-hero-btn is-secondary"
                onClick={() => scrollToSection("nirf-parameters")}
              >
                <span>5 Evaluation Pillars</span>
              </button>
              <Link to="/iqac/iqac" className="nirf-hero-btn is-secondary">
                <span>IQAC Cell</span>
              </Link>
              <Link to="/iqac/naac" className="nirf-hero-btn is-secondary">
                <span>NAAC</span>
              </Link>
            </div>
          </div>

          <aside className="nirf-hero-panel" aria-label="NIRF Snapshot">
            <div className="nirf-hero-panel-head">
              <span>NIRF SNAPSHOT</span>
              <span className="nirf-hero-panel-pill">
                {records.length > 0 ? "DISCLOSURES LIVE" : "MOE FRAMEWORK"}
              </span>
            </div>

            <div className="nirf-hero-panel-stats">
              <div className="nirf-panel-stat">
                <strong>{NIRF_PARAMETERS.length}</strong>
                <span>Parameters</span>
              </div>
              <div className="nirf-panel-stat">
                <strong>{records.length}</strong>
                <span>{records.length === 1 ? "Document" : "Documents"}</span>
              </div>
              <div className="nirf-panel-stat">
                <strong>MoE</strong>
                <span>Govt. of India</span>
              </div>
            </div>

            <p className="nirf-hero-panel-note">
              Transparent reporting across Teaching, Learning &amp; Resources,
              Research &amp; Professional Practice, Graduation Outcomes, Outreach
              &amp; Inclusivity, and Peer Perception.
            </p>
          </aside>
        </div>
      </section>

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="nirf-content">
        <div className="nirf-container">
          {error && (
            <div className="nirf-error-banner" role="alert">
              <div className="nirf-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="nirf-retry-btn"
                onClick={loadNIRF}
              >
                <FaSyncAlt />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* ================= Overview Highlight Card ================= */}
          <section className="nirf-section nirf-intro-section">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="nirf-section-eyebrow">
                  01 • RANKING &amp; TRANSPARENCY
                </span>
                <h2>National Institutional Ranking Framework</h2>
                <p>
                  The National Institutional Ranking Framework (NIRF), approved
                  by the Ministry of Education, Government of India, outlines a
                  methodology to rank higher education institutions across the
                  country based on objective, verifiable parameters.
                </p>
                <p>
                  IMS Engineering College systematically compiles and publishes
                  its annual NIRF data disclosures through the IQAC Cell to
                  ensure institutional accountability and continuous quality
                  benchmarking.
                </p>
                <div className="nirf-intro-chips">
                  <span>
                    <FaCheckCircle /> Verified Annual Disclosures
                  </span>
                  <span>
                    <FaCheckCircle /> Parameter-Wise Tracking
                  </span>
                  <span>
                    <FaCheckCircle /> Institutional Benchmarking
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="nirf-highlight-box">
                  <div className="nirf-highlight-icon">
                    <FaShieldAlt />
                  </div>
                  <h3>Public Accountability</h3>
                  <p>
                    Annual NIRF submissions document student intake, faculty
                    credentials, research publications, patents, and placement
                    outcomes in transparent public formats.
                  </p>
                </div>
              </Col>
            </Row>
          </section>

          {/* ================= NIRF Documents Repository ================= */}
          <section className="nirf-section" id="nirf-documents">
            <div className="nirf-doc-head">
              <div className="nirf-doc-head-copy">
                <span className="nirf-section-eyebrow">
                  02 • IQAC REPOSITORY
                </span>
                <h2>NIRF Documents &amp; Submissions</h2>
                <p>
                  Access official NIRF data disclosures, submitted reports, and
                  institutional ranking documentation with inline PDF preview.
                </p>
              </div>

              <div className="nirf-head-controls">
                {records.length > 1 && (
                  <label className="nirf-sort-control">
                    <span>Sort</span>
                    <select
                      className="nirf-sort-select"
                      aria-label="Sort NIRF documents"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="default">Default Order</option>
                      <option value="title-asc">Title: A to Z</option>
                      <option value="title-desc">Title: Z to A</option>
                    </select>
                  </label>
                )}

                <div className="nirf-count-chip">
                  <FaFilePdf />
                  <span>
                    Showing <strong>{filteredRecords.length}</strong> of{" "}
                    {records.length}
                  </span>
                </div>
              </div>
            </div>

            {records.length > 0 && (
              <div className="nirf-search-box">
                <FaSearch className="nirf-search-icon" />
                <input
                  type="text"
                  placeholder="Search NIRF documents by year, category, or title..."
                  aria-label="Search NIRF documents"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    className="nirf-search-clear-btn"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>
            )}

            {filteredRecords.length === 0 ? (
              <div className="nirf-no-records">
                <FaFilePdf />
                <h4>
                  {records.length === 0
                    ? "No NIRF documents available yet"
                    : "No matching NIRF documents found"}
                </h4>
                <p>
                  {records.length === 0
                    ? "Official NIRF submissions and ranking reports will appear here once published."
                    : "Try adjusting or clearing your search query."}
                </p>
                {search && (
                  <button
                    type="button"
                    className="nirf-retry-btn nirf-empty-reset"
                    onClick={() => setSearch("")}
                  >
                    Clear Search
                  </button>
                )}
              </div>
            ) : (
              <div className="nirf-document-list">
                {filteredRecords.map((record, index) => {
                  const docKey = record._id || record.pdfUrl || `nirf-${index}`;
                  const isPreviewOpen = previewDocId === docKey;

                  return (
                    <div className="nirf-document-item" key={docKey}>
                      <div className="nirf-document-card">
                        <div className="nirf-document-icon">
                          <FaFilePdf />
                        </div>

                        <div className="nirf-document-content">
                          <span className="nirf-document-badge">
                            DOCUMENT {String(index + 1).padStart(2, "0")}
                          </span>
                          <h3>{record.title}</h3>
                          {record.heading && <p>{record.heading}</p>}
                        </div>

                        <div className="nirf-document-actions">
                          <button
                            type="button"
                            className={`nirf-preview-btn ${
                              isPreviewOpen ? "is-active" : ""
                            }`}
                            onClick={() =>
                              setPreviewDocId((prev) =>
                                prev === docKey ? null : docKey
                              )
                            }
                          >
                            {isPreviewOpen ? <FaEyeSlash /> : <FaEye />}
                            <span>
                              {isPreviewOpen ? "Hide Preview" : "Preview"}
                            </span>
                          </button>

                          <a
                            href={record.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="nirf-document-btn"
                          >
                            <FaExternalLinkAlt />
                            <span>Open PDF</span>
                          </a>

                          <a
                            href={record.pdfUrl}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="nirf-download-btn"
                          >
                            <FaDownload />
                            <span>Download</span>
                          </a>
                        </div>
                      </div>

                      {isPreviewOpen && (
                        <div className="nirf-preview-box">
                          <div className="nirf-preview-bar">
                            <span className="nirf-preview-title">
                              <FaFilePdf />
                              <span>{record.title}</span>
                            </span>
                            <div className="nirf-preview-bar-actions">
                              <a
                                href={record.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="nirf-preview-bar-link"
                              >
                                <FaExternalLinkAlt />
                                <span>New Tab</span>
                              </a>
                              <button
                                type="button"
                                className="nirf-preview-close-btn"
                                onClick={() => setPreviewDocId(null)}
                                aria-label="Close NIRF PDF preview"
                              >
                                <FaTimes />
                              </button>
                            </div>
                          </div>
                          <iframe
                            title={record.title || "NIRF Document Preview"}
                            src={record.pdfUrl}
                            className="nirf-preview-iframe"
                            loading="lazy"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* ================= 5 NIRF Evaluation Parameters ================= */}
          <section className="nirf-section" id="nirf-parameters">
            <div className="nirf-section-head">
              <span className="nirf-section-eyebrow">
                03 • EVALUATION METHODOLOGY
              </span>
              <h2>Five Pillars of NIRF Assessment</h2>
              <p>
                NIRF evaluates higher education institutions across five
                standardized national performance dimensions.
              </p>
            </div>

            <div className="nirf-params-grid">
              {NIRF_PARAMETERS.map((param) => (
                <div className="nirf-param-card" key={param.code}>
                  <div className="nirf-param-top">
                    <div className="nirf-param-icon">{param.icon}</div>
                    <span className="nirf-param-code">{param.code}</span>
                  </div>
                  <h4>{param.title}</h4>
                  <p>{param.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ================= Bottom CTA Banner ================= */}
          <div className="nirf-cta-banner">
            <div className="nirf-cta-copy">
              <span className="nirf-cta-badge">NIRF QUALITY BENCHMARK</span>
              <h3>Advancing Academic, Research &amp; Outcome Excellence</h3>
              <p>
                Through disciplined reporting across Teaching-Learning,
                Research, Graduation Outcomes, Outreach, and Perception, IMSEC
                strengthens national competitiveness every year.
              </p>
            </div>

            <div className="nirf-cta-actions">
              <Link to="/iqac/iqac" className="nirf-cta-btn is-gold">
                <span>IQAC Portal</span>
                <FaArrowRight />
              </Link>
              <Link to="/iqac/aqar" className="nirf-cta-btn is-outline">
                <span>AQAR Reports</span>
              </Link>
              <Link to="/iqac/naac" className="nirf-cta-btn is-outline">
                <span>NAAC</span>
              </Link>
              <Link to="/iqac/nba" className="nirf-cta-btn is-outline">
                <span>NBA</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default NIRF;

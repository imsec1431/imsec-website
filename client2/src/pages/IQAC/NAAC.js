import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaBookOpen,
  FaBuilding,
  FaCheckCircle,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaEyeSlash,
  FaFilePdf,
  FaFlask,
  FaGraduationCap,
  FaLeaf,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaUsersCog,
} from "react-icons/fa";
import naacService from "../../services/naacService";
import "./naac.css";

const NAAC_CRITERIA = [
  {
    code: "Dimension 1",
    title: "Curricular Planning & Delivery",
    desc: "Structured curriculum enrichment, academic flexibility, value-added modules, and feedback-driven updates.",
    icon: <FaBookOpen />,
  },
  {
    code: "Dimension 2",
    title: "Teaching, Learning & Evaluation",
    desc: "Experiential pedagogy, outcome-based assessment transparency, mentoring systems, and academic support.",
    icon: <FaGraduationCap />,
  },
  {
    code: "Dimension 3",
    title: "Research, Innovation & Extension",
    desc: "Research ecosystem promotion, funded grants, patents, industry MOUs, and community outreach programs.",
    icon: <FaFlask />,
  },
  {
    code: "Dimension 4",
    title: "Infrastructure & Learning Resources",
    desc: "Technology-enabled classrooms, specialized laboratories, digital library access, and campus facilities.",
    icon: <FaBuilding />,
  },
  {
    code: "Dimension 5",
    title: "Student Support & Progression",
    desc: "Scholarships, skill development, career placement guidance, competitive coaching, and alumni networks.",
    icon: <FaAward />,
  },
  {
    code: "Dimension 6",
    title: "Governance, Leadership & Ethics",
    desc: "Participative institutional management, e-governance systems, financial audits, and quality policy reviews.",
    icon: <FaUsersCog />,
  },
  {
    code: "Dimension 7",
    title: "Institutional Values & Sustainability",
    desc: "Environmental stewardship, green campus initiatives, inclusivity, and institutional best practices.",
    icon: <FaLeaf />,
  },
];

const NAAC = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [previewDocId, setPreviewDocId] = useState(null);

  const loadNAAC = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await naacService.getNAAC();
      const pageData = response?.data?.data || response?.data || response;
      setData(pageData || {});
    } catch (err) {
      console.error("Public NAAC Page Error:", err);
      setError(err?.message || "Unable to load NAAC information right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNAAC();
  }, [loadNAAC]);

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
      <main className="naac-public-page">
        <div className="naac-public-loading">
          <Spinner animation="border" role="status" />
          <h3>Loading NAAC Portal</h3>
          <p>Fetching National Assessment and Accreditation Council records...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="naac-public-page">
      {/* ================= Hero Banner (Solid #002147 + 2-Col Snapshot) ================= */}
      <section className="naac-public-hero">
        <div className="naac-hero-grid">
          <div className="naac-hero-content">
            <span className="naac-hero-tag">
              INTERNAL QUALITY ASSURANCE CELL
            </span>
            <h1>{hero.title || "NAAC"}</h1>
            <p className="naac-hero-subtitle">
              {hero.subtitle || "National Assessment and Accreditation Council"}
            </p>
            <p className="naac-hero-lead">
              Institutional accreditation disclosures, Self-Study Reports (SSR),
              Peer Team records, and comprehensive quality benchmarking across
              seven core NAAC parameters at IMS Engineering College.
            </p>

            <div className="naac-hero-actions">
              <button
                type="button"
                className="naac-hero-btn is-primary"
                onClick={() => scrollToSection("naac-documents")}
              >
                <span>NAAC Documents</span>
                <FaArrowRight />
              </button>
              <button
                type="button"
                className="naac-hero-btn is-secondary"
                onClick={() => scrollToSection("naac-criteria")}
              >
                <span>7 Dimensions</span>
              </button>
              <Link to="/iqac/iqac" className="naac-hero-btn is-secondary">
                <span>IQAC Cell</span>
              </Link>
              <Link to="/iqac/aqar" className="naac-hero-btn is-secondary">
                <span>AQAR</span>
              </Link>
            </div>
          </div>

          <aside className="naac-hero-panel" aria-label="NAAC Snapshot">
            <div className="naac-hero-panel-head">
              <span>NAAC SNAPSHOT</span>
              <span className="naac-hero-panel-pill">
                {records.length > 0 ? "REPORTS LIVE" : "UGC FRAMEWORK"}
              </span>
            </div>

            <div className="naac-hero-panel-stats">
              <div className="naac-panel-stat">
                <strong>{NAAC_CRITERIA.length}</strong>
                <span>Dimensions</span>
              </div>
              <div className="naac-panel-stat">
                <strong>{records.length}</strong>
                <span>{records.length === 1 ? "Document" : "Documents"}</span>
              </div>
              <div className="naac-panel-stat">
                <strong>SSR</strong>
                <span>UGC Aligned</span>
              </div>
            </div>

            <p className="naac-hero-panel-note">
              Holistic institutional assessment spanning curricular delivery,
              teaching excellence, research grants, campus resources, student
              progression, governance, and sustainability.
            </p>
          </aside>
        </div>
      </section>

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="naac-content">
        <div className="naac-container">
          {error && (
            <div className="naac-error-banner" role="alert">
              <div className="naac-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="naac-retry-btn"
                onClick={loadNAAC}
              >
                <FaSyncAlt />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* ================= Overview Card ================= */}
          <section className="naac-section naac-intro-section">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="naac-section-eyebrow">
                  01 • QUALITY BENCHMARKING
                </span>
                <h2>National Assessment and Accreditation Council</h2>
                <p>
                  The National Assessment and Accreditation Council (NAAC),
                  established by the University Grants Commission (UGC),
                  assesses and accredits higher education institutions based on
                  comprehensive academic, research, infrastructure, and
                  governance benchmarks.
                </p>
                <p>
                  IMS Engineering College maintains transparent institutional
                  documentation including Self-Study Reports (SSR), Peer Team
                  records, and quality verification metrics through its IQAC
                  framework.
                </p>
                <div className="naac-intro-chips">
                  <span>
                    <FaCheckCircle /> Self-Study Reporting (SSR)
                  </span>
                  <span>
                    <FaCheckCircle /> Peer Team Assessment
                  </span>
                  <span>
                    <FaCheckCircle /> Quality Sustenance
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="naac-highlight-box">
                  <div className="naac-highlight-icon">
                    <FaAward />
                  </div>
                  <h3>Institutional Accountability</h3>
                  <p>
                    NAAC accreditation reflects IMSEC&apos;s continuous pursuit
                    of academic rigor, outcome-driven student mentoring, and
                    holistic campus development.
                  </p>
                </div>
              </Col>
            </Row>
          </section>

          {/* ================= Documents Repository ================= */}
          <section className="naac-section" id="naac-documents">
            <div className="naac-doc-head">
              <div className="naac-doc-head-copy">
                <span className="naac-section-eyebrow">
                  02 • IQAC REPOSITORY
                </span>
                <h2>NAAC Documents &amp; Accreditation Reports</h2>
                <p>
                  Access published NAAC accreditation certificates, Self-Study
                  Reports, and institutional assessment disclosures with inline
                  PDF preview.
                </p>
              </div>

              <div className="naac-head-controls">
                {records.length > 1 && (
                  <label className="naac-sort-control">
                    <span>Sort</span>
                    <select
                      className="naac-sort-select"
                      aria-label="Sort NAAC documents"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="default">Default Order</option>
                      <option value="title-asc">Title: A to Z</option>
                      <option value="title-desc">Title: Z to A</option>
                    </select>
                  </label>
                )}

                <div className="naac-count-chip">
                  <FaFilePdf />
                  <span>
                    Showing <strong>{filteredRecords.length}</strong> of{" "}
                    {records.length}
                  </span>
                </div>
              </div>
            </div>

            {records.length > 0 && (
              <div className="naac-search-box">
                <FaSearch className="naac-search-icon" />
                <input
                  type="text"
                  placeholder="Search NAAC documents by cycle, report type, or title..."
                  aria-label="Search NAAC documents"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    className="naac-search-clear-btn"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>
            )}

            {filteredRecords.length === 0 ? (
              <div className="naac-no-records">
                <FaFilePdf />
                <h4>
                  {records.length === 0
                    ? "No NAAC documents available yet"
                    : "No matching NAAC documents found"}
                </h4>
                <p>
                  {records.length === 0
                    ? "Official NAAC accreditation reports and SSR disclosures will appear here once published."
                    : "Try adjusting or clearing your search query."}
                </p>
                {search && (
                  <button
                    type="button"
                    className="naac-retry-btn naac-empty-reset"
                    onClick={() => setSearch("")}
                  >
                    Clear Search
                  </button>
                )}
              </div>
            ) : (
              <div className="naac-document-list">
                {filteredRecords.map((record, index) => {
                  const docKey = record._id || record.pdfUrl || `naac-${index}`;
                  const isPreviewOpen = previewDocId === docKey;

                  return (
                    <article className="naac-document-item" key={docKey}>
                      <div className="naac-document-card">
                        <div className="naac-document-icon">
                          <FaFilePdf />
                        </div>

                        <div className="naac-document-content">
                          <span className="naac-document-badge">
                            DOCUMENT {String(index + 1).padStart(2, "0")}
                          </span>
                          <h3>{record.title}</h3>
                          {record.heading && <p>{record.heading}</p>}
                        </div>

                        <div className="naac-document-actions">
                          <button
                            type="button"
                            className={`naac-preview-btn ${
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
                            className="naac-document-btn"
                          >
                            <FaExternalLinkAlt />
                            <span>Open PDF</span>
                          </a>

                          <a
                            href={record.pdfUrl}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="naac-download-btn"
                          >
                            <FaDownload />
                            <span>Download</span>
                          </a>
                        </div>
                      </div>

                      {isPreviewOpen && (
                        <div className="naac-preview-box">
                          <div className="naac-preview-bar">
                            <span className="naac-preview-title">
                              <FaFilePdf />
                              <span>{record.title}</span>
                            </span>
                            <div className="naac-preview-bar-actions">
                              <a
                                href={record.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="naac-preview-bar-link"
                              >
                                <FaExternalLinkAlt />
                                <span>New Tab</span>
                              </a>
                              <button
                                type="button"
                                className="naac-preview-close-btn"
                                onClick={() => setPreviewDocId(null)}
                                aria-label="Close NAAC PDF preview"
                              >
                                <FaTimes />
                              </button>
                            </div>
                          </div>
                          <iframe
                            title={record.title || "NAAC Document Preview"}
                            src={record.pdfUrl}
                            className="naac-preview-iframe"
                            loading="lazy"
                          />
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* ================= 7 Assessment Dimensions ================= */}
          <section className="naac-section" id="naac-criteria">
            <div className="naac-section-head">
              <span className="naac-section-eyebrow">
                03 • ACCREDITATION FRAMEWORK
              </span>
              <h2>Seven Core Dimensions of NAAC Assessment</h2>
              <p>
                NAAC evaluates institutional quality comprehensively across seven
                key operational and academic criteria.
              </p>
            </div>

            <div className="naac-criteria-grid">
              {NAAC_CRITERIA.map((item) => (
                <div className="naac-criterion-card" key={item.code}>
                  <div className="naac-criterion-top">
                    <div className="naac-criterion-icon">{item.icon}</div>
                    <span className="naac-criterion-code">{item.code}</span>
                  </div>
                  <h4>{item.title}</h4>
                  <p>{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ================= Bottom CTA Banner ================= */}
          <div className="naac-cta-banner">
            <div className="naac-cta-copy">
              <span className="naac-cta-badge">NAAC QUALITY COMMITMENT</span>
              <h3>Fostering Excellence Across Academics &amp; Governance</h3>
              <p>
                With continuous internal quality audits and transparent public
                reporting, IMS Engineering College upholds benchmark standards
                of teaching, research, and institutional integrity.
              </p>
            </div>

            <div className="naac-cta-actions">
              <Link to="/iqac/iqac" className="naac-cta-btn is-gold">
                <span>IQAC Portal</span>
                <FaArrowRight />
              </Link>
              <Link to="/iqac/aqar" className="naac-cta-btn is-outline">
                <span>AQAR</span>
              </Link>
              <Link to="/iqac/nirf" className="naac-cta-btn is-outline">
                <span>NIRF</span>
              </Link>
              <Link to="/iqac/nba" className="naac-cta-btn is-outline">
                <span>NBA</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default NAAC;

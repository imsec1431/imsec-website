import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaBookOpen,
  FaBuilding,
  FaBullseye,
  FaChalkboardTeacher,
  FaCheckCircle,
  FaClipboardList,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaEyeSlash,
  FaFilePdf,
  FaGraduationCap,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";
import nbaService from "../../services/nbaService";
import "./nba.css";

const NBA_PILLARS = [
  {
    code: "Criterion 1",
    title: "Vision, Mission & PEOs",
    desc: "Alignment of departmental Program Educational Objectives with institutional vision and stakeholder inputs.",
    icon: <FaBullseye />,
  },
  {
    code: "Criterion 2",
    title: "Curriculum & Teaching-Learning",
    desc: "Outcome-Based Education (OBE) pedagogy, project-based learning, industry training, and active classrooms.",
    icon: <FaBookOpen />,
  },
  {
    code: "Criterion 3",
    title: "Course & Program Outcomes",
    desc: "Systematic CO-PO-PSO mapping, direct & indirect attainment measurement, and continuous closing-the-loop actions.",
    icon: <FaClipboardList />,
  },
  {
    code: "Criterion 4",
    title: "Students' Performance",
    desc: "Enrollment quality, success rate, academic results, placement track record, higher studies, and professional societies.",
    icon: <FaGraduationCap />,
  },
  {
    code: "Criterion 5",
    title: "Faculty Contributions",
    desc: "Qualified faculty-student ratio, Ph.D. retention, funded R&D, indexed publications, FDPs, and academic leadership.",
    icon: <FaChalkboardTeacher />,
  },
  {
    code: "Criterion 6",
    title: "Facilities & Technical Support",
    desc: "Modern domain laboratories, computing infrastructure, library access, safety compliance, and technical mentoring.",
    icon: <FaBuilding />,
  },
];

const NBA = () => {
  const [data, setData] = useState({
    hero: {
      title: "NBA",
      subtitle: "National Board of Accreditation",
      breadcrumb: "Home / IQAC / NBA",
    },
    records: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [previewDocId, setPreviewDocId] = useState(null);

  const loadNBA = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await nbaService.getNBA();
      const pageData = response?.data?.data || response?.data || response;

      setData({
        hero: {
          title: pageData?.hero?.title || "NBA",
          subtitle:
            pageData?.hero?.subtitle || "National Board of Accreditation",
          breadcrumb: pageData?.hero?.breadcrumb || "Home / IQAC / NBA",
        },
        records: Array.isArray(pageData?.records) ? pageData.records : [],
      });
    } catch (err) {
      console.error("Get NBA Public Page Error:", err);
      setError(err?.message || "Unable to load NBA information right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNBA();
  }, [loadNBA]);

  const records = useMemo(() => {
    return [...(data.records || [])]
      .filter((record) => record?.published !== false && record?.pdfUrl)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [data.records]);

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
      <main className="nba-public-page">
        <div className="nba-public-loading">
          <Spinner animation="border" role="status" />
          <h3>Loading NBA Portal</h3>
          <p>Fetching National Board of Accreditation disclosures...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="nba-public-page">
      {/* ================= Hero Banner (Solid #002147 + 2-Col Snapshot) ================= */}
      <section className="nba-public-hero">
        <div className="nba-hero-grid">
          <div className="nba-hero-content">
            <span className="nba-hero-tag">
              INTERNAL QUALITY ASSURANCE CELL
            </span>
            <h1>{data.hero.title || "NBA"}</h1>
            <p className="nba-hero-subtitle">
              {data.hero.subtitle || "National Board of Accreditation"}
            </p>
            <p className="nba-hero-lead">
              Outcome-Based Education (OBE) benchmarking, programmatic CO-PO-PSO
              attainment records, and Self-Assessment Report (SAR) disclosures
              for engineering programs at IMS Engineering College.
            </p>

            <div className="nba-hero-actions">
              <button
                type="button"
                className="nba-hero-btn is-primary"
                onClick={() => scrollToSection("nba-documents")}
              >
                <span>NBA Documents</span>
                <FaArrowRight />
              </button>
              <button
                type="button"
                className="nba-hero-btn is-secondary"
                onClick={() => scrollToSection("nba-pillars")}
              >
                <span>Quality Criteria</span>
              </button>
              <Link to="/iqac/iqac" className="nba-hero-btn is-secondary">
                <span>IQAC Cell</span>
              </Link>
              <Link to="/iqac/naac" className="nba-hero-btn is-secondary">
                <span>NAAC</span>
              </Link>
            </div>
          </div>

          <aside className="nba-hero-panel" aria-label="NBA Snapshot">
            <div className="nba-hero-panel-head">
              <span>NBA SNAPSHOT</span>
              <span className="nba-hero-panel-pill">
                {records.length > 0 ? "DISCLOSURES LIVE" : "OBE FRAMEWORK"}
              </span>
            </div>

            <div className="nba-hero-panel-stats">
              <div className="nba-panel-stat">
                <strong>{NBA_PILLARS.length}</strong>
                <span>Criteria</span>
              </div>
              <div className="nba-panel-stat">
                <strong>{records.length}</strong>
                <span>{records.length === 1 ? "Document" : "Documents"}</span>
              </div>
              <div className="nba-panel-stat">
                <strong>OBE</strong>
                <span>SAR Aligned</span>
              </div>
            </div>

            <p className="nba-hero-panel-note">
              Systematic quality evaluation across Vision &amp; PEOs, curriculum
              design, outcome attainment, student performance, faculty research,
              and laboratory infrastructure.
            </p>
          </aside>
        </div>
      </section>

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="nba-content">
        <div className="nba-public-container">
          {error && (
            <div className="nba-error-banner" role="alert">
              <div className="nba-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="nba-retry-btn"
                onClick={loadNBA}
              >
                <FaSyncAlt />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* ================= Overview Card ================= */}
          <section className="nba-section nba-intro-section">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="nba-section-eyebrow">
                  01 • OUTCOME-BASED ACCREDITATION
                </span>
                <h2>National Board of Accreditation (NBA)</h2>
                <p>
                  The National Board of Accreditation (NBA) promotes
                  international quality standards for technical education in
                  India through Outcome-Based Education (OBE) assessment of
                  engineering and professional programs.
                </p>
                <p>
                  IMS Engineering College aligns departmental teaching-learning
                  practices, CO-PO attainment evaluations, laboratory
                  infrastructure, and Self-Assessment Reports (SAR) with NBA
                  quality criteria.
                </p>
                <div className="nba-intro-chips">
                  <span>
                    <FaCheckCircle /> Outcome-Based Curriculum
                  </span>
                  <span>
                    <FaCheckCircle /> CO-PO-PSO Attainment
                  </span>
                  <span>
                    <FaCheckCircle /> Continuous Improvement
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="nba-highlight-box">
                  <div className="nba-highlight-icon">
                    <FaAward />
                  </div>
                  <h3>Global Equivalency</h3>
                  <p>
                    NBA accreditation signifies commitment to measurable student
                    competencies, industry readiness, and Washington Accord
                    aligned engineering standards.
                  </p>
                </div>
              </Col>
            </Row>
          </section>

          {/* ================= Documents Repository ================= */}
          <section className="nba-section" id="nba-documents">
            <div className="nba-doc-head">
              <div className="nba-doc-head-copy">
                <span className="nba-section-eyebrow">
                  02 • ACCREDITATION ARCHIVE
                </span>
                <h2>NBA Documents &amp; SAR Disclosures</h2>
                <p>
                  Explore published NBA accreditation certificates, Self
                  Assessment Reports (SAR), and institutional records with
                  inline PDF preview.
                </p>
              </div>

              <div className="nba-head-controls">
                {records.length > 1 && (
                  <label className="nba-sort-control">
                    <span>Sort</span>
                    <select
                      className="nba-sort-select"
                      aria-label="Sort NBA documents"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="default">Default Order</option>
                      <option value="title-asc">Title: A to Z</option>
                      <option value="title-desc">Title: Z to A</option>
                    </select>
                  </label>
                )}

                <div className="nba-count-chip">
                  <FaFilePdf />
                  <span>
                    Showing <strong>{filteredRecords.length}</strong> of{" "}
                    {records.length}
                  </span>
                </div>
              </div>
            </div>

            {records.length > 0 && (
              <div className="nba-search-box">
                <FaSearch className="nba-search-icon" />
                <input
                  type="text"
                  placeholder="Search NBA documents by program, year, or title..."
                  aria-label="Search NBA documents"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    className="nba-search-clear-btn"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>
            )}

            {filteredRecords.length === 0 ? (
              <div className="nba-no-records">
                <FaFilePdf />
                <h4>
                  {records.length === 0
                    ? "No NBA Documents Available Yet"
                    : "No Matching NBA Documents Found"}
                </h4>
                <p>
                  {records.length === 0
                    ? "NBA accreditation documents and SAR reports will appear here once published."
                    : "Try adjusting or clearing your search query."}
                </p>
                {search && (
                  <button
                    type="button"
                    className="nba-retry-btn nba-empty-reset"
                    onClick={() => setSearch("")}
                  >
                    Clear Search
                  </button>
                )}
              </div>
            ) : (
              <div className="nba-document-list">
                {filteredRecords.map((record, index) => {
                  const docKey = record._id || record.pdfUrl || `nba-${index}`;
                  const isPreviewOpen = previewDocId === docKey;

                  return (
                    <article className="nba-document-item" key={docKey}>
                      <div className="nba-document-card">
                        <div className="nba-document-icon">
                          <FaFilePdf />
                        </div>

                        <div className="nba-document-content">
                          <span className="nba-document-number">
                            DOCUMENT {String(index + 1).padStart(2, "0")}
                          </span>
                          <h3>{record.title}</h3>
                          {record.heading && <p>{record.heading}</p>}
                        </div>

                        <div className="nba-document-actions">
                          <button
                            type="button"
                            className={`nba-preview-btn ${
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
                            className="nba-document-btn"
                          >
                            <FaExternalLinkAlt />
                            <span>Open PDF</span>
                          </a>

                          <a
                            href={record.pdfUrl}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="nba-download-btn"
                          >
                            <FaDownload />
                            <span>Download</span>
                          </a>
                        </div>
                      </div>

                      {isPreviewOpen && (
                        <div className="nba-preview-box">
                          <div className="nba-preview-bar">
                            <span className="nba-preview-title">
                              <FaFilePdf />
                              <span>{record.title}</span>
                            </span>
                            <div className="nba-preview-bar-actions">
                              <a
                                href={record.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="nba-preview-bar-link"
                              >
                                <FaExternalLinkAlt />
                                <span>New Tab</span>
                              </a>
                              <button
                                type="button"
                                className="nba-preview-close-btn"
                                onClick={() => setPreviewDocId(null)}
                                aria-label="Close NBA PDF preview"
                              >
                                <FaTimes />
                              </button>
                            </div>
                          </div>
                          <iframe
                            title={record.title || "NBA Document Preview"}
                            src={record.pdfUrl}
                            className="nba-preview-iframe"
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

          {/* ================= Core Evaluation Pillars ================= */}
          <section className="nba-section" id="nba-pillars">
            <div className="nba-section-head">
              <span className="nba-section-eyebrow">03 • SAR FRAMEWORK</span>
              <h2>Core NBA Quality Criteria</h2>
              <p>
                Key programmatic dimensions assessed across engineering
                departments for accreditation excellence.
              </p>
            </div>

            <div className="nba-pillars-grid">
              {NBA_PILLARS.map((pillar) => (
                <div className="nba-pillar-card" key={pillar.code}>
                  <div className="nba-pillar-top">
                    <div className="nba-pillar-icon">{pillar.icon}</div>
                    <span className="nba-pillar-code">{pillar.code}</span>
                  </div>
                  <h4>{pillar.title}</h4>
                  <p>{pillar.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ================= Bottom CTA Banner ================= */}
          <div className="nba-cta-banner">
            <div className="nba-cta-copy">
              <span className="nba-cta-badge">NBA ACCREDITATION STANDARDS</span>
              <h3>Commitment to Outcome-Based Technical Education</h3>
              <p>
                IMSEC continuously monitors Program Outcomes, laboratory depth,
                and faculty research impact to deliver globally competitive
                engineering graduates.
              </p>
            </div>

            <div className="nba-cta-actions">
              <Link to="/iqac/iqac" className="nba-cta-btn is-gold">
                <span>IQAC Portal</span>
                <FaArrowRight />
              </Link>
              <Link to="/iqac/naac" className="nba-cta-btn is-outline">
                <span>NAAC</span>
              </Link>
              <Link to="/iqac/aqar" className="nba-cta-btn is-outline">
                <span>AQAR</span>
              </Link>
              <Link to="/iqac/nirf" className="nba-cta-btn is-outline">
                <span>NIRF</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default NBA;

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import {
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
  FaFilePdf,
  FaGraduationCap,
  FaSearch,
  FaShieldAlt,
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
    if (!query) return records;

    return records.filter((record) =>
      [record.title, record.heading]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(query))
    );
  }, [records, search]);

  if (loading) {
    return (
      <main className="nba-public-page">
        <div className="nba-public-loading">
          <Spinner animation="border" role="status" />
          <p>Loading NBA Accreditation Information...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="nba-public-page">
      {/* ================= Hero Banner (90% Width, Centered, Simple Solid Navy) ================= */}
      <section className="nba-public-hero">
        <div className="nba-hero-content">
          <span className="nba-hero-tag">INTERNAL QUALITY ASSURANCE CELL</span>
          <h1>{data.hero.title || "NBA"}</h1>
          <p>{data.hero.subtitle || "National Board of Accreditation"}</p>

          <div className="nba-hero-meta">
            <span>
              <FaShieldAlt />
              Outcome-Based Education
            </span>
            <span>
              <FaAward />
              Quality Benchmarking
            </span>
            <span>
              <FaFilePdf />
              <strong>{records.length}</strong>{" "}
              {records.length === 1 ? "Document Published" : "Documents Published"}
            </span>
          </div>
        </div>
      </section>

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="nba-content">
        <div className="nba-public-container">
          {error && (
            <div className="nba-error-banner">
              <div className="nba-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="nba-retry-btn"
                onClick={loadNBA}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* ================= Overview Card ================= */}
          <section className="nba-section">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="nba-section-eyebrow">
                  OUTCOME-BASED ACCREDITATION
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
          <section className="nba-section">
            <div className="nba-doc-head">
              <div>
                <span className="nba-section-eyebrow">ACCREDITATION ARCHIVE</span>
                <h2>NBA Documents &amp; SAR Disclosures</h2>
                <p>
                  Explore published NBA accreditation certificates, Self
                  Assessment Reports (SAR), and institutional records.
                </p>
              </div>
              <div className="nba-count-chip">
                <FaFilePdf />
                <span>
                  Showing <strong>{filteredRecords.length}</strong> of{" "}
                  {records.length}
                </span>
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
                    className="nba-retry-btn mt-2"
                    onClick={() => setSearch("")}
                  >
                    Clear Search
                  </button>
                )}
              </div>
            ) : (
              <div className="nba-document-grid">
                {filteredRecords.map((record, index) => (
                  <article
                    className="nba-document-card"
                    key={record._id || `nba-${index}`}
                  >
                    <div className="nba-document-icon">
                      <FaFilePdf />
                    </div>

                    <div className="nba-document-content">
                      <span className="nba-document-number">
                        DOCUMENT {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3>{record.title}</h3>
                      {record.heading && <p>{record.heading}</p>}

                      <div className="nba-document-actions">
                        <a
                          href={record.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="nba-document-btn"
                        >
                          <FaFilePdf />
                          <span>View PDF</span>
                          <FaExternalLinkAlt />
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
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* ================= Core Evaluation Pillars ================= */}
          <section className="nba-section">
            <div className="nba-section-head">
              <span className="nba-section-eyebrow">SAR FRAMEWORK</span>
              <h2>Core NBA Quality Criteria</h2>
              <p>
                Key programmatic dimensions assessed across engineering
                departments for accreditation excellence.
              </p>
            </div>

            <Row className="g-3">
              {NBA_PILLARS.map((pillar) => (
                <Col lg={4} md={6} key={pillar.code}>
                  <div className="nba-pillar-card">
                    <div className="nba-pillar-top">
                      <div className="nba-pillar-icon">{pillar.icon}</div>
                      <span className="nba-pillar-code">{pillar.code}</span>
                    </div>
                    <h4>{pillar.title}</h4>
                    <p>{pillar.desc}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Bottom CTA Banner ================= */}
          <div className="nba-cta-banner">
            <span className="nba-cta-badge">NBA ACCREDITATION STANDARDS</span>
            <h3>Commitment to Outcome-Based Technical Education</h3>
            <p>
              IMSEC continuously monitors Program Outcomes, laboratory depth,
              and faculty research impact to deliver globally competitive
              engineering graduates.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default NBA;

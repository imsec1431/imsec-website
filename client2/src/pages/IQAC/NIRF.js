import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaAward,
  FaBookOpen,
  FaChartBar,
  FaCheckCircle,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaFilePdf,
  FaFlask,
  FaGraduationCap,
  FaHandsHelping,
  FaSearch,
  FaShieldAlt,
  FaSyncAlt,
  FaTimes,
  FaUniversity,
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
    if (!query) return records;

    return records.filter((record) =>
      [record.title, record.heading]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(query))
    );
  }, [records, search]);

  if (loading) {
    return (
      <main className="nirf-public-page">
        <div className="nirf-public-loading">
          <Spinner animation="border" role="status" />
          <p>Loading NIRF Information...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="nirf-public-page">
      {/* ================= Hero Banner (90% Width, Centered, Simple Navy) ================= */}
      <section className="nirf-public-hero">
        <div className="nirf-hero-content">
          <span className="nirf-hero-label">
            INTERNAL QUALITY ASSURANCE CELL
          </span>
          <h1>{hero.title || "NIRF"}</h1>
          <p>{hero.subtitle || "National Institutional Ranking Framework"}</p>

          <div className="nirf-hero-meta">
            <span>
              <FaUniversity />
              Ministry of Education Framework
            </span>
            <span>
              <FaChartBar />5 Core Parameters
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
      <div className="nirf-content">
        <div className="nirf-container">
          {error && (
            <div className="nirf-error-banner">
              <div className="nirf-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="nirf-retry-btn"
                onClick={loadNIRF}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* ================= Overview Highlight Card ================= */}
          <section className="nirf-section">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="nirf-section-eyebrow">
                  RANKING &amp; TRANSPARENCY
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
          <section className="nirf-section">
            <div className="nirf-doc-head">
              <div>
                <span className="nirf-section-eyebrow">IQAC REPOSITORY</span>
                <h2>NIRF Documents &amp; Submissions</h2>
                <p>
                  Access official NIRF data disclosures, submitted reports, and
                  institutional ranking documentation.
                </p>
              </div>
              <div className="nirf-count-chip">
                <FaFilePdf />
                <span>
                  Showing <strong>{filteredRecords.length}</strong> of{" "}
                  {records.length}
                </span>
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
                    className="nirf-retry-btn mt-2"
                    onClick={() => setSearch("")}
                  >
                    Clear Search
                  </button>
                )}
              </div>
            ) : (
              <div className="nirf-document-grid">
                {filteredRecords.map((record, index) => (
                  <div
                    className="nirf-document-card"
                    key={record._id || `nirf-${index}`}
                  >
                    <div className="nirf-document-icon">
                      <FaFilePdf />
                    </div>

                    <div className="nirf-document-content">
                      <span className="nirf-document-badge">
                        DOCUMENT {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3>{record.title}</h3>
                      {record.heading && <p>{record.heading}</p>}

                      <div className="nirf-document-actions">
                        <a
                          href={record.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="nirf-document-btn"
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
                          className="nirf-download-btn"
                        >
                          <FaDownload />
                          <span>Download</span>
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* ================= 5 NIRF Evaluation Parameters ================= */}
          <section className="nirf-section">
            <div className="nirf-section-head">
              <span className="nirf-section-eyebrow">
                EVALUATION METHODOLOGY
              </span>
              <h2>Five Pillars of NIRF Assessment</h2>
              <p>
                NIRF evaluates higher education institutions across five
                standardized national performance dimensions.
              </p>
            </div>

            <Row className="g-3">
              {NIRF_PARAMETERS.map((param) => (
                <Col lg={4} md={6} key={param.code}>
                  <div className="nirf-param-card">
                    <div className="nirf-param-top">
                      <div className="nirf-param-icon">{param.icon}</div>
                      <span className="nirf-param-code">{param.code}</span>
                    </div>
                    <h4>{param.title}</h4>
                    <p>{param.desc}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Bottom CTA Banner ================= */}
          <div className="nirf-cta-banner">
            <span className="nirf-cta-badge">NIRF QUALITY BENCHMARK</span>
            <h3>Advancing Academic, Research &amp; Outcome Excellence</h3>
            <p>
              Through disciplined reporting across Teaching-Learning, Research,
              Graduation Outcomes, Outreach, and Perception, IMSEC strengthens
              national competitiveness every year.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default NIRF;

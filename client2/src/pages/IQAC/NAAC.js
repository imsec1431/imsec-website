import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaAward,
  FaBookOpen,
  FaBuilding,
  FaCheckCircle,
  FaClipboardCheck,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaFilePdf,
  FaFlask,
  FaGraduationCap,
  FaLeaf,
  FaSearch,
  FaShieldAlt,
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
    if (!query) return records;

    return records.filter((record) =>
      [record.title, record.heading]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(query))
    );
  }, [records, search]);

  if (loading) {
    return (
      <main className="naac-public-page">
        <div className="naac-public-loading">
          <Spinner animation="border" role="status" />
          <p>Loading NAAC Information...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="naac-public-page">
      {/* ================= Hero Banner (90% Width, Centered, Simple Solid Navy) ================= */}
      <section className="naac-public-hero">
        <div className="naac-hero-content">
          <span className="naac-hero-tag">INTERNAL QUALITY ASSURANCE CELL</span>
          <h1>{hero.title || "NAAC"}</h1>
          <p>
            {hero.subtitle || "National Assessment and Accreditation Council"}
          </p>

          <div className="naac-hero-meta">
            <span>
              <FaShieldAlt />
              Institutional Accreditation
            </span>
            <span>
              <FaClipboardCheck />7 Assessment Parameters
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
      <div className="naac-content">
        <div className="naac-container">
          {error && (
            <div className="naac-error-banner">
              <div className="naac-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="naac-retry-btn"
                onClick={loadNAAC}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* ================= Overview Card ================= */}
          <section className="naac-section">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="naac-section-eyebrow">
                  QUALITY BENCHMARKING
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
          <section className="naac-section">
            <div className="naac-doc-head">
              <div>
                <span className="naac-section-eyebrow">IQAC REPOSITORY</span>
                <h2>NAAC Documents &amp; Accreditation Reports</h2>
                <p>
                  Access published NAAC accreditation certificates, Self-Study
                  Reports, and institutional assessment disclosures.
                </p>
              </div>
              <div className="naac-count-chip">
                <FaFilePdf />
                <span>
                  Showing <strong>{filteredRecords.length}</strong> of{" "}
                  {records.length}
                </span>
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
                    className="naac-retry-btn mt-2"
                    onClick={() => setSearch("")}
                  >
                    Clear Search
                  </button>
                )}
              </div>
            ) : (
              <div className="naac-document-grid">
                {filteredRecords.map((record, index) => (
                  <article
                    className="naac-document-card"
                    key={record._id || `naac-${index}`}
                  >
                    <div className="naac-document-icon">
                      <FaFilePdf />
                    </div>

                    <div className="naac-document-content">
                      <span className="naac-document-badge">
                        DOCUMENT {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3>{record.title}</h3>
                      {record.heading && <p>{record.heading}</p>}

                      <div className="naac-document-actions">
                        <a
                          href={record.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="naac-document-btn"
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
                          className="naac-download-btn"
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

          {/* ================= 7 Assessment Dimensions ================= */}
          <section className="naac-section">
            <div className="naac-section-head">
              <span className="naac-section-eyebrow">
                ACCREDITATION FRAMEWORK
              </span>
              <h2>Seven Core Dimensions of NAAC Assessment</h2>
              <p>
                NAAC evaluates institutional quality comprehensively across seven
                key operational and academic criteria.
              </p>
            </div>

            <Row className="g-3">
              {NAAC_CRITERIA.map((item) => (
                <Col lg={4} md={6} key={item.code}>
                  <div className="naac-criterion-card">
                    <div className="naac-criterion-top">
                      <div className="naac-criterion-icon">{item.icon}</div>
                      <span className="naac-criterion-code">{item.code}</span>
                    </div>
                    <h4>{item.title}</h4>
                    <p>{item.desc}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Bottom CTA Banner ================= */}
          <div className="naac-cta-banner">
            <span className="naac-cta-badge">NAAC QUALITY COMMITMENT</span>
            <h3>Fostering Excellence Across Academics &amp; Governance</h3>
            <p>
              With continuous internal quality audits and transparent public
              reporting, IMS Engineering College upholds benchmark standards of
              teaching, research, and institutional integrity.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default NAAC;

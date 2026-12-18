import React, { useCallback, useEffect, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaBookOpen,
  FaBuilding,
  FaCalendarCheck,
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
  FaSyncAlt,
  FaTimes,
  FaUsersCog,
} from "react-icons/fa";
import aqarService from "../../services/aqarService";
import "./aqar.css";
import DepartmentSubHero from "../Departments/shared/DepartmentSubHero";
import "./iqacHero.css";

const AQAR_CRITERIA = [
  {
    code: "Criterion I",
    title: "Curricular Aspects",
    desc: "Curriculum planning, academic flexibility, enrichment courses, and structured stakeholder feedback integration.",
    icon: <FaBookOpen />,
  },
  {
    code: "Criterion II",
    title: "Teaching-Learning & Evaluation",
    desc: "Student-centric pedagogy, mentor-mentee support, continuous internal assessment, and learning outcomes.",
    icon: <FaGraduationCap />,
  },
  {
    code: "Criterion III",
    title: "Research, Innovations & Extension",
    desc: "Funded projects, patents, faculty/student publications, consultancy, and community outreach initiatives.",
    icon: <FaFlask />,
  },
  {
    code: "Criterion IV",
    title: "Infrastructure & Learning Resources",
    desc: "Smart classrooms, specialized laboratories, central library resources, and campus IT infrastructure.",
    icon: <FaBuilding />,
  },
  {
    code: "Criterion V",
    title: "Student Support & Progression",
    desc: "Scholarships, career guidance, placement readiness, alumni engagement, and co-curricular achievements.",
    icon: <FaAward />,
  },
  {
    code: "Criterion VI",
    title: "Governance, Leadership & Management",
    desc: "Decentralized administration, faculty empowerment, internal quality audits, and strategic planning.",
    icon: <FaUsersCog />,
  },
  {
    code: "Criterion VII",
    title: "Institutional Values & Best Practices",
    desc: "Gender equity, green campus sustainability, inclusivity, and distinctive institutional initiatives.",
    icon: <FaLeaf />,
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

const AQAR = () => {
  const [data, setData] = useState({
    title: "AQAR",
    pdfUrl: "",
    published: true,
    updatedAt: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  const loadAQAR = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await aqarService.getAQAR();
      const pageData = response?.data?.data || response?.data || response;

      if (pageData && typeof pageData === "object") {
        setData({
          title: pageData.title || "AQAR",
          pdfUrl: pageData.pdfUrl || "",
          published: pageData.published !== false,
          updatedAt: pageData.updatedAt || "",
        });
      }
    } catch (err) {
      console.error("Failed to load AQAR data:", err);
      setError(err?.message || "Unable to load AQAR information right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAQAR();
  }, [loadAQAR]);


  const hasDocument = Boolean(!error && data.published && data.pdfUrl);
  const formattedDate = formatUpdatedDate(data.updatedAt);

  if (loading) {
    return (
      <main className="aqar-public-page">
        <div className="aqar-public-loading">
          <Spinner animation="border" role="status" />
          <h3>Loading AQAR Portal</h3>
          <p>Fetching Annual Quality Assurance Report...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="aqar-public-page">
      {/* ================= Hero (same design as department pages) ================= */}
      <DepartmentSubHero
        className="iqac-subhero"
        eyebrow={"INTERNAL QUALITY ASSURANCE CELL"}
        title={data.title || "AQAR"}
        subtitle={"Annual Quality Assurance Report"}
      />

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="aqar-content">
        <div className="aqar-container">
          {error && (
            <div className="aqar-error-banner" role="alert">
              <div className="aqar-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="aqar-retry-btn"
                onClick={loadAQAR}
              >
                <FaSyncAlt />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* ================= Overview Card ================= */}
          <section className="aqar-section aqar-intro-section">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="aqar-section-eyebrow">
                  01 • QUALITY SUSTENANCE REPORT
                </span>
                <h2>About Annual Quality Assurance Report</h2>
                <p>
                  The Annual Quality Assurance Report (AQAR) is prepared
                  annually by the Internal Quality Assurance Cell (IQAC) of IMS
                  Engineering College to record tangible improvements across
                  curriculum delivery, research output, infrastructure
                  development, and student support services.
                </p>
                <p>
                  Serving as a transparent institutional self-review document,
                  AQAR tracks year-on-year academic benchmarks and helps align
                  institutional practices with NAAC accreditation standards.
                </p>
                <div className="aqar-intro-chips">
                  <span>
                    <FaCheckCircle /> Post-Accreditation Monitoring
                  </span>
                  <span>
                    <FaCheckCircle /> Criterion-Wise Data Audit
                  </span>
                  <span>
                    <FaCheckCircle /> Continuous Benchmarking
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="aqar-highlight-box">
                  <div className="aqar-highlight-icon">
                    <FaAward />
                  </div>
                  <h3>IQAC Mandate</h3>
                  <p>
                    Systematically captures academic, administrative, and
                    extension milestones across all departments for annual NAAC
                    submission and public transparency.
                  </p>
                </div>
              </Col>
            </Row>
          </section>

          {/* ================= Official AQAR Document ================= */}
          <section className="aqar-section" id="aqar-document">
            <div className="aqar-doc-header">
              <div>
                <span className="aqar-section-eyebrow">
                  02 • OFFICIAL REPORT
                </span>
                <h2>{data.title || "AQAR"} Document</h2>
              </div>
              {formattedDate && (
                <span className="aqar-updated-pill">
                  <FaCalendarCheck />
                  <span>Updated {formattedDate}</span>
                </span>
              )}
            </div>

            {hasDocument ? (
              <>
                <div className="aqar-document-card">
                  <div className="aqar-pdf-icon">
                    <FaFilePdf />
                  </div>

                  <div className="aqar-document-info">
                    <h3>{data.title || "AQAR"}</h3>
                    <p>
                      Official Annual Quality Assurance Report (PDF) published
                      by the Internal Quality Assurance Cell, IMSEC.
                    </p>
                  </div>

                  <div className="aqar-document-actions">
                    <button
                      type="button"
                      className={`aqar-preview-button ${
                        showPreview ? "is-active" : ""
                      }`}
                      onClick={() => setShowPreview((prev) => !prev)}
                    >
                      {showPreview ? <FaEyeSlash /> : <FaEye />}
                      <span>
                        {showPreview ? "Hide Preview" : "Quick Preview"}
                      </span>
                    </button>

                    <a
                      href={data.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aqar-view-button"
                    >
                      <FaExternalLinkAlt />
                      <span>Open PDF</span>
                    </a>

                    <a
                      href={data.pdfUrl}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aqar-download-button"
                    >
                      <FaDownload />
                      <span>Download</span>
                    </a>
                  </div>
                </div>

                {showPreview && (
                  <div className="aqar-preview-frame-wrap">
                    <div className="aqar-preview-bar">
                      <span className="aqar-preview-title">
                        <FaFilePdf />
                        <span>{data.title || "AQAR"} — Official Report</span>
                      </span>
                      <div className="aqar-preview-bar-actions">
                        <a
                          href={data.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="aqar-preview-bar-link"
                        >
                          <FaExternalLinkAlt />
                          <span>New Tab</span>
                        </a>
                        <button
                          type="button"
                          className="aqar-preview-close-btn"
                          onClick={() => setShowPreview(false)}
                          aria-label="Close AQAR PDF preview"
                        >
                          <FaTimes />
                        </button>
                      </div>
                    </div>
                    <iframe
                      title={`${data.title || "AQAR"} PDF Preview`}
                      src={data.pdfUrl}
                      className="aqar-preview-iframe"
                      loading="lazy"
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="aqar-empty-section">
                <div className="aqar-empty-icon">
                  <FaFilePdf />
                </div>
                <h3>{data.title || "AQAR"} Report</h3>
                <p>
                  The Annual Quality Assurance Report document is currently being
                  updated or awaiting publication by the IQAC Cell.
                </p>
              </div>
            )}
          </section>

          {/* ================= 7 Assessment Criteria ================= */}
          <section className="aqar-section" id="aqar-criteria">
            <div className="aqar-section-head">
              <span className="aqar-section-eyebrow">
                03 • REPORTING STRUCTURE
              </span>
              <h2>NAAC Seven Criteria Coverage</h2>
              <p>
                Each AQAR compiles verified institutional metrics across all
                seven core NAAC quality parameters.
              </p>
            </div>

            <div className="aqar-criteria-grid">
              {AQAR_CRITERIA.map((item) => (
                <div className="aqar-criterion-card" key={item.code}>
                  <div className="aqar-criterion-top">
                    <div className="aqar-criterion-icon">{item.icon}</div>
                    <span className="aqar-criterion-code">{item.code}</span>
                  </div>
                  <h4>{item.title}</h4>
                  <p>{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ================= Bottom CTA Banner ================= */}
          <div className="aqar-cta-banner">
            <div className="aqar-cta-copy">
              <span className="aqar-cta-badge">NAAC QUALITY REPORTING</span>
              <h3>Transparent Quality Documentation &amp; Accountability</h3>
              <p>
                Through annual AQAR submissions, IMS Engineering College upholds
                measurable academic governance, continuous faculty growth, and
                outcome-based student success.
              </p>
            </div>

            <div className="aqar-cta-actions">
              <Link to="/iqac/iqac" className="aqar-cta-btn is-gold">
                <span>IQAC Portal</span>
                <FaArrowRight />
              </Link>
              <Link to="/iqac/naac" className="aqar-cta-btn is-outline">
                <span>NAAC</span>
              </Link>
              <Link to="/iqac/nirf" className="aqar-cta-btn is-outline">
                <span>NIRF</span>
              </Link>
              <Link to="/iqac/nba" className="aqar-cta-btn is-outline">
                <span>NBA</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default AQAR;

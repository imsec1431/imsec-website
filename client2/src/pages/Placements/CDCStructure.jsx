import React, { useCallback, useEffect, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaCalendarCheck,
  FaChalkboardTeacher,
  FaCheckCircle,
  FaDownload,
  FaExclamationCircle,
  FaExpand,
  FaExternalLinkAlt,
  FaHandshake,
  FaLayerGroup,
  FaSitemap,
  FaSyncAlt,
  FaTimes,
  FaUsers,
  FaUserTie,
} from "react-icons/fa";
import { fetchCDCStructure } from "../../services/cdcStructureService";
import "./CDCStructure.css";

const CDC_VERTICALS = [
  {
    code: "Vertical 01",
    title: "Leadership & Strategic Oversight",
    desc: "Heads of CDC guide institutional placement policy, recruiter onboarding, and annual recruitment roadmaps.",
    icon: <FaUserTie />,
  },
  {
    code: "Vertical 02",
    title: "Corporate Relations & Campus Drives",
    desc: "Dedicated relationship managers coordinate campus visits, pre-placement talks, and industry MoUs.",
    icon: <FaHandshake />,
  },
  {
    code: "Vertical 03",
    title: "Training & Skill Readiness",
    desc: "Structured technical, aptitude, soft-skills, and mock interview bootcamps aligned with hiring standards.",
    icon: <FaChalkboardTeacher />,
  },
  {
    code: "Vertical 04",
    title: "Departmental Coordinators & Students",
    desc: "Departmental faculty and student coordinators streamline student eligibility, scheduling, and internship drives.",
    icon: <FaUsers />,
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

const CDCStructure = () => {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showImage, setShowImage] = useState(false);

  const loadCDCStructure = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await fetchCDCStructure();
      setPage(result?.data || null);
    } catch (err) {
      console.error("CDC Structure error:", err);
      setError(
        err?.message || "Unable to load CDC Structure details right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCDCStructure();
  }, [loadCDCStructure]);

  useEffect(() => {
    if (!showImage) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowImage(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showImage]);

  const formattedDate = formatUpdatedDate(page?.updatedAt);
  const hasChart = Boolean(page?.isPublished !== false && page?.image);

  if (loading) {
    return (
      <main className="cdc-public-page">
        <div className="cdc-public-status">
          <Spinner animation="border" role="status" />
          <h2>Loading CDC Structure...</h2>
          <p>Fetching organizational hierarchy and placement wing structure.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="cdc-public-page">
      {/* ================= Hero Banner (90% Width, Centered, Simple Solid Navy) ================= */}
      <section className="cdc-public-hero">
        <div className="cdc-public-hero-content">
          <span className="cdc-hero-eyebrow">CAREER DEVELOPMENT CENTRE</span>
          <h1>{page?.title || "CDC Structure"}</h1>
          <p>
            Organizational hierarchy, functional wings, and governance framework
            driving training, internships, and campus placements at IMSEC.
          </p>

          <div className="cdc-hero-meta">
            <span>
              <FaSitemap />
              Organizational Hierarchy
            </span>
            <span>
              <FaLayerGroup />4 Functional Verticals
            </span>
            <span>
              <FaUsers />
              Centralized Coordination
            </span>
          </div>
        </div>
      </section>

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="cdc-public-content">
        <div className="cdc-structure-container">
          {error && (
            <div className="cdc-struct-error-banner">
              <div className="cdc-struct-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="cdc-retry-btn"
                onClick={loadCDCStructure}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* ================= Overview Card ================= */}
          <section className="cdc-struct-section">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="cdc-struct-eyebrow">ORGANIZATIONAL MODEL</span>
                <h2>Structured Governance for Career Success</h2>
                <p>
                  The Career Development Centre (CDC) operates through a clearly
                  defined organizational structure that unites institutional
                  leadership, corporate relation managers, skill trainers, and
                  departmental faculty coordinators.
                </p>
                <div className="cdc-intro-chips">
                  <span>
                    <FaCheckCircle /> Single-Window Recruiter Interface
                  </span>
                  <span>
                    <FaCheckCircle /> Department-Level Ownership
                  </span>
                  <span>
                    <FaCheckCircle /> Transparent Drive Execution
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="cdc-highlight-box">
                  <div className="cdc-highlight-icon">
                    <FaSitemap />
                  </div>
                  <h3>Coordinated Execution</h3>
                  <p>
                    Clear role accountability from corporate outreach to student
                    onboarding ensures timely internships and high-impact
                    placements.
                  </p>
                </div>
              </Col>
            </Row>
          </section>

          {/* ================= Chart Viewer Card ================= */}
          <section className="cdc-struct-section">
            <div className="cdc-public-card-header">
              <div>
                <span className="cdc-struct-eyebrow">OFFICIAL CHART</span>
                <h2>{page?.title || "CDC Structure"}</h2>
                {formattedDate && (
                  <span className="cdc-updated-pill">
                    <FaCalendarCheck />
                    Updated {formattedDate}
                  </span>
                )}
              </div>

              {hasChart && (
                <div className="cdc-chart-actions">
                  <button
                    type="button"
                    className="cdc-expand-button"
                    onClick={() => setShowImage(true)}
                    aria-label="View full CDC structure"
                  >
                    <FaExpand />
                    <span>Zoom Full Screen</span>
                  </button>

                  <a
                    href={page.image}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cdc-open-link-btn"
                  >
                    <FaExternalLinkAlt />
                    <span>Open Original</span>
                  </a>

                  <a
                    href={page.image}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cdc-download-img-btn"
                  >
                    <FaDownload />
                    <span>Download</span>
                  </a>
                </div>
              )}
            </div>

            {hasChart ? (
              <div
                className="cdc-public-image-wrapper"
                onClick={() => setShowImage(true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setShowImage(true);
                  }
                }}
                aria-label="Click to expand CDC structure diagram"
              >
                <img
                  src={page.image}
                  alt={page.imageAlt || page.title || "CDC Structure"}
                  className="cdc-public-image"
                />
              </div>
            ) : (
              <div className="cdc-empty-chart-box">
                <FaSitemap />
                <h3>CDC Structure Diagram</h3>
                <p>
                  The official Career Development Centre organizational chart is
                  currently being updated. Please check back shortly.
                </p>
              </div>
            )}
          </section>

          {/* ================= 4 Functional Verticals ================= */}
          <section className="cdc-struct-section">
            <div className="cdc-section-head">
              <span className="cdc-struct-eyebrow">FUNCTIONAL VERTICALS</span>
              <h2>Key Operational Wings of CDC</h2>
              <p>
                Four collaborative wings power student readiness, recruiter
                partnerships, and campus recruitment execution.
              </p>
            </div>

            <Row className="g-3">
              {CDC_VERTICALS.map((item) => (
                <Col lg={3} md={6} sm={6} key={item.code}>
                  <div className="cdc-vertical-card">
                    <div className="cdc-vertical-top">
                      <div className="cdc-vertical-icon">{item.icon}</div>
                      <span className="cdc-vertical-code">{item.code}</span>
                    </div>
                    <h4>{item.title}</h4>
                    <p>{item.desc}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Bottom CTA Banner ================= */}
          <div className="cdc-cta-banner">
            <span className="cdc-cta-badge">CDC GOVERNANCE</span>
            <h3>Synchronized Industry Engagement Across Departments</h3>
            <p>
              Through unified leadership, corporate liaison, and departmental
              coordination, IMSEC ensures every graduating batch receives
              structured career opportunities.
            </p>
          </div>
        </div>
      </div>

      {/* ================= Full Image Lightbox Modal ================= */}
      {showImage && hasChart && (
        <div
          className="cdc-image-modal"
          onClick={() => setShowImage(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Full screen CDC Structure view"
        >
          <button
            type="button"
            className="cdc-modal-close"
            onClick={() => setShowImage(false)}
            aria-label="Close full image view"
          >
            <FaTimes />
          </button>

          <div
            className="cdc-modal-image-container"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={page.image}
              alt={page.imageAlt || page.title || "CDC Structure"}
            />
          </div>
        </div>
      )}
    </main>
  );
};

export default CDCStructure;

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Modal, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBalanceScale,
  FaBook,
  FaBullseye,
  FaCheckCircle,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaFilePdf,
  FaFlask,
  FaLightbulb,
  FaSearch,
  FaShieldAlt,
  FaSyncAlt,
  FaTimes,
  FaUniversity,
  FaUserTie,
  FaUsers,
} from "react-icons/fa";
import { getResearchPolicies } from "../../services/researchPolicyService";
import "./ResearchPolicy.css";

/* ==========================================================
   STATIC DATA
========================================================== */

const objectives = [
  {
    id: 1,
    title: "Promote Quality Research",
    icon: <FaFlask />,
    description:
      "Encourage faculty members and students to undertake high-impact, peer-reviewed research and innovation.",
  },
  {
    id: 2,
    title: "Research Ethics",
    icon: <FaShieldAlt />,
    description:
      "Maintain academic integrity, originality, and strict ethical compliance across all scholarly outputs.",
  },
  {
    id: 3,
    title: "Innovation & Startups",
    icon: <FaLightbulb />,
    description:
      "Support novel ideas, patent disclosures, startup incubation, and product technology development.",
  },
  {
    id: 4,
    title: "Industry Collaboration",
    icon: <FaUniversity />,
    description:
      "Strengthen joint R&D, consultancy, and knowledge partnerships with leading industries and institutes.",
  },
];

const highlights = [
  {
    id: 1,
    title: "Faculty Research Support",
    icon: <FaBook />,
    description:
      "Incentives and support for indexed publications, consultancy, funded projects, and conference participation.",
  },
  {
    id: 2,
    title: "Student Research",
    icon: <FaUsers />,
    description:
      "Promote UG and PG research aptitude through capstone innovation projects and structured faculty mentorship.",
  },
  {
    id: 3,
    title: "Seed Funding",
    icon: <FaBullseye />,
    description:
      "Provide institutional seed grant assistance for promising, interdisciplinary research proposals.",
  },
  {
    id: 4,
    title: "Sponsored Projects",
    icon: <FaUniversity />,
    description:
      "Facilitate externally funded R&D grants from government agencies and industry partners.",
  },
];

const ethics = [
  "Academic Integrity",
  "Original Research Work",
  "Plagiarism Prevention",
  "Responsible Data Management",
  "Publication Ethics",
  "Research Transparency",
];

const iprAreas = [
  { title: "Patent Filing", tag: "Inventions & Utility" },
  { title: "Copyright Protection", tag: "Software & Literary Works" },
  { title: "Trademark Registration", tag: "Brand & Identity" },
  { title: "Technology Transfer", tag: "Lab to Market" },
  { title: "Commercialization", tag: "Industry Licensing" },
  { title: "Innovation Protection", tag: "Institutional IPR Cell" },
];

const roles = [
  { title: "Director", scope: "Executive Policy Oversight" },
  { title: "Dean R&D", scope: "Research Strategy & Grants" },
  { title: "Research Cell", scope: "Review, Ethics & Coordination" },
  { title: "Faculty Members", scope: "Principal Investigators & Mentors" },
  { title: "Research Scholars", scope: "Doctoral & Applied Inquiry" },
  { title: "Students", scope: "Capstone & Innovation Projects" },
];

const ResearchPolicy = () => {
  const [policies, setPolicies] = useState([]);
  const [loadingPolicies, setLoadingPolicies] = useState(true);
  const [policyError, setPolicyError] = useState("");
  const [previewPolicy, setPreviewPolicy] = useState(null);
  const [docSearch, setDocSearch] = useState("");
  const [docSort, setDocSort] = useState("default");

  const fetchPolicies = useCallback(async () => {
    try {
      setLoadingPolicies(true);
      setPolicyError("");

      const response = await getResearchPolicies();
      const data = response.data?.data || [];

      const activePolicies = data.filter(
        (policy) => policy.status === "Active"
      );
      setPolicies(activePolicies);
    } catch (error) {
      console.error("Research Policy Fetch Error:", error);
      setPolicyError("Unable to load policy documents right now.");
    } finally {
      setLoadingPolicies(false);
    }
  }, []);

  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  const filteredPolicies = useMemo(() => {
    const query = docSearch.trim().toLowerCase();
    const list = !query
      ? policies
      : policies.filter((policy) =>
          String(policy.title || "")
            .toLowerCase()
            .includes(query)
        );

    if (docSort === "title-asc") {
      return [...list].sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""))
      );
    }

    if (docSort === "title-desc") {
      return [...list].sort((a, b) =>
        String(b.title || "").localeCompare(String(a.title || ""))
      );
    }

    return list;
  }, [policies, docSearch, docSort]);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main className="research-policy-page">
      {/* ================= Hero Banner (Solid #002147 + 2-Col Snapshot) ================= */}
      <section className="research-policy-hero">
        <div className="policy-hero-grid">
          <div className="research-policy-hero-content">
            <span className="research-policy-eyebrow">
              RESEARCH GOVERNANCE
            </span>
            <h1>Research Policy</h1>
            <p className="policy-hero-subtitle">
              Ethics, Sponsored Projects &amp; Intellectual Property Framework
            </p>
            <p className="policy-hero-lead">
              Institutional framework governing research ethics, sponsored
              projects, intellectual property protection, and academic
              integrity at IMS Engineering College.
            </p>

            <div className="policy-hero-actions">
              <button
                type="button"
                className="policy-hero-btn is-primary"
                onClick={() => scrollToSection("policy-documents")}
              >
                <span>Policy Documents</span>
                <FaArrowRight />
              </button>
              <button
                type="button"
                className="policy-hero-btn is-secondary"
                onClick={() => scrollToSection("policy-objectives")}
              >
                <span>Objectives</span>
              </button>
              <button
                type="button"
                className="policy-hero-btn is-secondary"
                onClick={() => scrollToSection("policy-ethics")}
              >
                <span>Ethics &amp; Integrity</span>
              </button>
              <Link
                to="/Research/About"
                className="policy-hero-btn is-secondary"
              >
                <span>Research @ IMSEC</span>
              </Link>
            </div>
          </div>

          <aside
            className="policy-hero-panel"
            aria-label="Research Governance Snapshot"
          >
            <div className="policy-hero-panel-head">
              <span>GOVERNANCE SNAPSHOT</span>
              <span className="policy-hero-panel-pill">
                {loadingPolicies ? "LOADING" : "ACTIVE POLICY"}
              </span>
            </div>

            <div className="policy-hero-panel-stats">
              <div className="policy-panel-stat">
                <strong>{policies.length}</strong>
                <span>
                  {policies.length === 1 ? "Document" : "Documents"}
                </span>
              </div>
              <div className="policy-panel-stat">
                <strong>{ethics.length}</strong>
                <span>Ethics Norms</span>
              </div>
              <div className="policy-panel-stat">
                <strong>{iprAreas.length}</strong>
                <span>IPR Pillars</span>
              </div>
            </div>

            <p className="policy-hero-panel-note">
              Clear institutional protocols spanning zero-plagiarism norms,
              faculty seed grants, patent protection, technology transfer, and
              R&amp;D governance accountability.
            </p>
          </aside>
        </div>
      </section>

      {/* ================= Content Area (90% Width) ================= */}
      <section className="research-policy-content">
        <div className="research-policy-container">
          {/* ================= Introduction Box ================= */}
          <div className="research-policy-introduction">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="policy-section-eyebrow">
                  01 • POLICY FRAMEWORK
                </span>
                <h2>Fostering Ethical &amp; Impactful Research</h2>
                <p>
                  The Research Policy of IMS Engineering College establishes a
                  structured foundation for cultivating innovation,
                  interdisciplinary collaboration, industrial consultancy,
                  peer-reviewed publications, patents, and socially relevant
                  research.
                </p>
                <p>
                  These guidelines empower faculty members, scholars, and
                  students to pursue transparent, ethical, and sustainable
                  research aligned with statutory standards and global academic
                  benchmarks.
                </p>
                <div className="policy-intro-chips">
                  <span>
                    <FaCheckCircle /> Zero-Plagiarism Mandate
                  </span>
                  <span>
                    <FaCheckCircle /> Institutional Seed Grants
                  </span>
                  <span>
                    <FaCheckCircle /> IPR &amp; Patent Support
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="policy-highlight-box">
                  <div className="policy-highlight-icon">
                    <FaShieldAlt />
                  </div>
                  <h3>Academic Integrity</h3>
                  <p>
                    Structured institutional governance safeguards ethical
                    inquiry, responsible data stewardship, and equitable IPR
                    commercialization for inventors.
                  </p>
                </div>
              </Col>
            </Row>
          </div>

          {/* ================= Objectives ================= */}
          <section className="research-policy-section" id="policy-objectives">
            <div className="policy-section-header">
              <span className="policy-section-eyebrow">
                02 • CORE OBJECTIVES
              </span>
              <h2>Research Policy Objectives</h2>
            </div>
            <Row className="g-3">
              {objectives.map((item, idx) => (
                <Col lg={3} md={6} sm={6} key={item.id}>
                  <div className="policy-grid-card">
                    <div className="policy-card-top">
                      <div className="policy-card-icon">{item.icon}</div>
                      <span className="policy-card-num">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Highlights ================= */}
          <section className="research-policy-section">
            <div className="policy-section-header">
              <span className="policy-section-eyebrow">
                03 • INSTITUTIONAL SUPPORT
              </span>
              <h2>Key Features &amp; Highlights</h2>
            </div>
            <Row className="g-3">
              {highlights.map((item, idx) => (
                <Col lg={3} md={6} sm={6} key={item.id}>
                  <div className="policy-grid-card">
                    <div className="policy-card-top">
                      <div className="policy-card-icon">{item.icon}</div>
                      <span className="policy-card-num">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Ethical Research Practices ================= */}
          <section className="research-policy-section" id="policy-ethics">
            <div className="policy-section-header">
              <span className="policy-section-eyebrow">
                04 • ETHICAL STANDARDS
              </span>
              <h2>Ethical Research Practices</h2>
            </div>
            <Row className="align-items-center g-4">
              <Col lg={5}>
                <div className="policy-ethics-image-frame">
                  <img
                    src="https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=1200&q=80"
                    alt="Research Ethics and Laboratory Integrity"
                    className="policy-ethics-image"
                  />
                </div>
              </Col>
              <Col lg={7}>
                <p className="policy-ethics-lead">
                  IMSEC strictly upholds international principles of research
                  integrity, intellectual honesty, and peer-review
                  accountability. Every publication, grant proposal, and thesis
                  produced by scholars and faculty complies with institutional
                  ethics screening.
                </p>
                <div className="policy-ethics-list">
                  {ethics.map((item, index) => (
                    <div className="policy-ethics-item" key={index}>
                      <div className="policy-ethics-icon">
                        <FaBalanceScale />
                      </div>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </Col>
            </Row>
          </section>

          {/* ================= Intellectual Property Rights ================= */}
          <section className="research-policy-section">
            <div className="policy-section-header">
              <span className="policy-section-eyebrow">
                05 • INTELLECTUAL PROPERTY
              </span>
              <h2>Intellectual Property Rights (IPR)</h2>
            </div>
            <Row className="g-3">
              {iprAreas.map((item, index) => (
                <Col lg={4} md={6} sm={6} key={index}>
                  <div className="policy-grid-card policy-center-card text-center">
                    <div className="policy-card-icon">
                      <FaLightbulb />
                    </div>
                    <h5>{item.title}</h5>
                    <span className="policy-pill-tag">{item.tag}</span>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Roles & Responsibilities ================= */}
          <section className="research-policy-section">
            <div className="policy-section-header">
              <span className="policy-section-eyebrow">
                06 • GOVERNANCE STRUCTURE
              </span>
              <h2>Roles &amp; Responsibilities</h2>
            </div>
            <Row className="g-3">
              {roles.map((item, index) => (
                <Col lg={4} md={6} sm={6} key={index}>
                  <div className="policy-role-card">
                    <div className="policy-role-top">
                      <div className="policy-card-icon">
                        <FaUserTie />
                      </div>
                      <span className="policy-card-num">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h5>{item.title}</h5>
                    <p>{item.scope}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Downloads / Policy Documents ================= */}
          <section className="research-policy-section" id="policy-documents">
            <div className="policy-docs-head">
              <div className="policy-section-header mb-0">
                <span className="policy-section-eyebrow">
                  07 • OFFICIAL DOCUMENTS
                </span>
                <h2>Policy Documents &amp; Downloads</h2>
              </div>

              {!loadingPolicies && !policyError && (
                <div className="policy-head-controls">
                  {policies.length > 1 && (
                    <label className="policy-sort-control">
                      <span>Sort</span>
                      <select
                        className="policy-sort-select"
                        aria-label="Sort policy documents"
                        value={docSort}
                        onChange={(e) => setDocSort(e.target.value)}
                      >
                        <option value="default">Default Order</option>
                        <option value="title-asc">Title: A to Z</option>
                        <option value="title-desc">Title: Z to A</option>
                      </select>
                    </label>
                  )}

                  <span className="policy-docs-count">
                    <FaFilePdf />
                    <span>
                      Showing <strong>{filteredPolicies.length}</strong> of{" "}
                      {policies.length}
                    </span>
                  </span>
                </div>
              )}
            </div>

            <p className="policy-docs-subtitle">
              Preview or download the official institutional research policies,
              IPR guidelines, plagiarism norms, and research ethics framework.
            </p>

            {!loadingPolicies && !policyError && policies.length > 0 && (
              <div className="policy-search-box">
                <FaSearch className="policy-search-icon" />
                <input
                  type="text"
                  placeholder="Search policy documents by title or guideline..."
                  aria-label="Search policy documents"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                />
                {docSearch && (
                  <button
                    type="button"
                    className="policy-search-clear-btn"
                    onClick={() => setDocSearch("")}
                    aria-label="Clear policy search"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>
            )}

            {loadingPolicies && (
              <div className="policy-loading-box">
                <Spinner animation="border" />
                <p>Loading policy documents...</p>
              </div>
            )}

            {!loadingPolicies && policyError && (
              <div className="policy-error-box" role="alert">
                <div className="policy-error-msg">
                  <FaExclamationCircle />
                  <span>{policyError}</span>
                </div>
                <button
                  type="button"
                  className="policy-retry-btn"
                  onClick={fetchPolicies}
                >
                  <FaSyncAlt />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {!loadingPolicies &&
              !policyError &&
              filteredPolicies.length > 0 && (
                <div className="policy-table-container">
                  <table className="policy-table">
                    <thead>
                      <tr>
                        <th className="text-center" style={{ width: "70px" }}>
                          S.N.
                        </th>
                        <th>Document Title</th>
                        <th className="text-center" style={{ width: "110px" }}>
                          Format
                        </th>
                        <th className="text-center" style={{ width: "320px" }}>
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPolicies.map((policy, index) => {
                        const hasPdf = Boolean(
                          policy.pdfUrl && policy.pdfUrl.trim()
                        );
                        return (
                          <tr key={policy._id || index}>
                            <td className="text-center policy-sn-cell">
                              {String(index + 1).padStart(2, "0")}
                            </td>
                            <td>
                              <div className="policy-doc-title">
                                <FaFilePdf />
                                <span>{policy.title}</span>
                              </div>
                            </td>
                            <td className="text-center">
                              <span className="policy-badge">PDF</span>
                            </td>
                            <td className="text-center">
                              {hasPdf ? (
                                <div className="policy-row-actions">
                                  <button
                                    type="button"
                                    className="policy-preview-btn"
                                    onClick={() => setPreviewPolicy(policy)}
                                  >
                                    <FaEye />
                                    <span>Preview</span>
                                  </button>
                                  <a
                                    href={policy.pdfUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="policy-open-btn"
                                  >
                                    <FaExternalLinkAlt />
                                    <span>Open</span>
                                  </a>
                                  <a
                                    href={policy.pdfUrl}
                                    download
                                    className="policy-pdf-btn"
                                  >
                                    <FaDownload />
                                    <span>Download</span>
                                  </a>
                                </div>
                              ) : (
                                <span className="text-muted small">
                                  Unavailable
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

            {!loadingPolicies &&
              !policyError &&
              filteredPolicies.length === 0 && (
                <div className="policy-empty-box">
                  <div className="policy-empty-icon">
                    <FaFilePdf />
                  </div>
                  <h5>
                    {policies.length === 0
                      ? "No Policy Documents Available"
                      : "No Matching Policy Documents Found"}
                  </h5>
                  <p>
                    {policies.length === 0
                      ? "Official research policy documents will be published here as they become available."
                      : "Try adjusting or clearing your search query."}
                  </p>
                  {docSearch && (
                    <button
                      type="button"
                      className="policy-retry-btn policy-empty-reset"
                      onClick={() => setDocSearch("")}
                    >
                      Clear Search
                    </button>
                  )}
                </div>
              )}
          </section>

          {/* ================= Bottom Research CTA Banner ================= */}
          <section className="policy-cta-banner">
            <div className="policy-cta-copy">
              <span className="policy-cta-badge">IMSEC RESEARCH PORTAL</span>
              <h3>Explore Institutional Research &amp; IPR Outputs</h3>
              <p>
                Review faculty journal publications, granted patents,
                conference proceedings, and faculty development programs across
                IMSEC departments.
              </p>
            </div>

            <div className="policy-cta-actions">
              <Link
                to="/Research/ResearchPublications"
                className="policy-cta-btn is-gold"
              >
                <span>Publications</span>
                <FaArrowRight />
              </Link>
              <Link
                to="/Research/Patents"
                className="policy-cta-btn is-outline"
              >
                <span>Patents</span>
              </Link>
              <Link
                to="/Research/FacultyDevelopmentPrograms"
                className="policy-cta-btn is-outline"
              >
                <span>FDPs</span>
              </Link>
              <Link to="/Research/About" className="policy-cta-btn is-outline">
                <span>Research @ IMSEC</span>
              </Link>
            </div>
          </section>
        </div>
      </section>

      {/* ================= PDF Preview Modal ================= */}
      <Modal
        show={Boolean(previewPolicy)}
        onHide={() => setPreviewPolicy(null)}
        size="xl"
        centered
        dialogClassName="policy-pdf-modal"
      >
        <Modal.Header closeButton className="policy-pdf-modal-header">
          <Modal.Title className="policy-pdf-modal-title">
            <FaFilePdf />
            <span>{previewPolicy?.title || "Research Policy Document"}</span>
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="policy-pdf-modal-body">
          {previewPolicy?.pdfUrl && (
            <iframe
              src={previewPolicy.pdfUrl}
              title={previewPolicy.title || "Research Policy PDF Preview"}
              className="policy-pdf-frame"
              loading="lazy"
            />
          )}
        </Modal.Body>

        <Modal.Footer className="policy-pdf-modal-footer">
          {previewPolicy?.pdfUrl && (
            <>
              <a
                href={previewPolicy.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="policy-open-btn"
              >
                <FaExternalLinkAlt />
                <span>Open in New Tab</span>
              </a>
              <a
                href={previewPolicy.pdfUrl}
                download
                className="policy-pdf-btn"
              >
                <FaDownload />
                <span>Download PDF</span>
              </a>
            </>
          )}
          <button
            type="button"
            className="policy-modal-close-btn"
            onClick={() => setPreviewPolicy(null)}
          >
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </main>
  );
};

export default ResearchPolicy;

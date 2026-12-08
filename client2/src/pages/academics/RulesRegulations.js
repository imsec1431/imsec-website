import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Accordion,
  Col,
  Container,
  Form,
  Modal,
  Row,
  Spinner,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBalanceScale,
  FaBook,
  FaCheckCircle,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaFilePdf,
  FaFolderOpen,
  FaQuestionCircle,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaUserShield,
} from "react-icons/fa";

import { getRules } from "../../services/ruleService";
import "./RulesRegulations.css";

const DEFAULT_CATEGORIES = [
  "Attendance Rules",
  "Examination",
  "Library",
  "Discipline",
  "Anti Ragging",
];

const GENERAL_GUIDELINES = [
  {
    icon: FaBook,
    title: "Academic Discipline",
    description:
      "Attend classes regularly, complete lab and assignment milestones on schedule, and follow the academic calendar prescribed by the institute.",
  },
  {
    icon: FaUserShield,
    title: "Code of Conduct",
    description:
      "Maintain discipline, mutual respect, and professional decorum toward faculty, staff, and fellow students across the campus.",
  },
  {
    icon: FaFolderOpen,
    title: "Important Documents",
    description:
      "Carry your valid institute identity card on campus and preserve fee receipts, admit cards, and official academic records safely.",
  },
];

const FAQ_ITEMS = [
  {
    question: "What is the minimum attendance required?",
    answer:
      "Students must maintain at least 75% attendance across theory and practical sessions as per institute and affiliating university regulations.",
  },
  {
    question: "Where can I download official rule documents?",
    answer:
      "Each regulation listed in the directory above provides inline preview and downloadable PDF links whenever an official circular or policy document is attached.",
  },
  {
    question: "What happens if institute rules are violated?",
    answer:
      "Any violation of institute policies, examination norms, or code of conduct is reviewed by the Disciplinary Committee and may attract action under applicable regulations.",
  },
];

const RulesRegulations = () => {
  const [rulesData, setRulesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [previewRule, setPreviewRule] = useState(null);

  const fetchRules = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getRules();
      if (res.data?.success && Array.isArray(res.data?.data)) {
        setRulesData(res.data.data.filter((rule) => rule.active));
      } else if (Array.isArray(res.data?.data)) {
        setRulesData(res.data.data.filter((rule) => rule.active));
      } else {
        setRulesData([]);
      }
    } catch (err) {
      console.error("Failed to fetch rules & regulations:", err);
      setError(
        err?.response?.data?.message ||
          "Unable to load rules and regulations right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRules();
  }, [fetchRules]);

  const categoryCounts = useMemo(() => {
    const counts = { All: rulesData.length };
    for (const rule of rulesData) {
      if (rule.category) {
        counts[rule.category] = (counts[rule.category] || 0) + 1;
      }
    }
    return counts;
  }, [rulesData]);

  const categories = useMemo(() => {
    const dynamicCategories = rulesData
      .map((rule) => rule.category)
      .filter(Boolean);
    const orderedDefaults = DEFAULT_CATEGORIES.filter((cat) =>
      dynamicCategories.includes(cat)
    );
    const extras = dynamicCategories.filter(
      (cat) => !DEFAULT_CATEGORIES.includes(cat)
    );
    const combined =
      dynamicCategories.length > 0
        ? [...new Set([...orderedDefaults, ...extras])]
        : DEFAULT_CATEGORIES;

    return ["All", ...combined];
  }, [rulesData]);

  const importantCount = useMemo(
    () => rulesData.filter((rule) => rule.important).length,
    [rulesData]
  );

  const filteredRules = useMemo(() => {
    const query = search.trim().toLowerCase();

    return rulesData
      .filter((item) => {
        const searchMatch =
          !query ||
          String(item.title || "")
            .toLowerCase()
            .includes(query) ||
          String(item.description || "")
            .toLowerCase()
            .includes(query) ||
          String(item.category || "")
            .toLowerCase()
            .includes(query);

        const categoryMatch = category === "All" || item.category === category;
        return searchMatch && categoryMatch;
      })
      .sort((a, b) => {
        if (Boolean(a.important) !== Boolean(b.important)) {
          return Number(Boolean(b.important)) - Number(Boolean(a.important));
        }

        return Number(a.displayOrder || 0) - Number(b.displayOrder || 0);
      });
  }, [rulesData, search, category]);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (loading) {
    return (
      <main className="rulesRegulationsPage">
        <div className="rulesLoadingState">
          <Spinner animation="border" />
          <p>Loading institute rules &amp; regulations...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="rulesRegulationsPage">
      {/* ================= Hero (Solid #002147 + 2-Col Policy Snapshot, 90% Width) ================= */}
      <section className="rules-hero">
        <div className="rules-hero-grid">
          <div className="rulesHeroContainer">
            <span className="rulesEyebrow">
              ACADEMICS • GOVERNANCE &amp; CONDUCT
            </span>
            <h1>Rules &amp; Regulations</h1>
            <p className="rules-hero-subtitle">
              Institutional Policies, Code of Conduct &amp; Compliance Standards
            </p>
            <p className="rules-hero-lead">
              Comprehensive institutional policies, academic attendance norms,
              examination regulations, library discipline, and anti-ragging
              directives upholding a safe and focused learning ecosystem at IMS
              Engineering College.
            </p>

            <div className="rules-hero-actions">
              <button
                type="button"
                className="rules-hero-btn is-primary"
                onClick={() => scrollToSection("rules-directory-section")}
              >
                <span>Regulations Directory</span>
                <FaArrowRight />
              </button>
              <button
                type="button"
                className="rules-hero-btn is-secondary"
                onClick={() => scrollToSection("rules-guidelines-section")}
              >
                <span>Core Guidelines</span>
              </button>
              <button
                type="button"
                className="rules-hero-btn is-secondary"
                onClick={() => scrollToSection("rules-faq-section")}
              >
                <span>Policy FAQs</span>
              </button>
              <Link
                to="/Academics/AcademicCalendar"
                className="rules-hero-btn is-secondary"
              >
                <span>Academic Calendar</span>
              </Link>
            </div>
          </div>

          <aside
            className="rules-hero-panel"
            aria-label="Rules and Regulations Overview"
          >
            <div className="rules-hero-panel-head">
              <span>POLICY SNAPSHOT</span>
              <span className="rules-hero-panel-pill">ACTIVE MANDATES</span>
            </div>

            <div className="rules-hero-panel-stats">
              <div className="rules-panel-stat">
                <strong>{rulesData.length}</strong>
                <span>Policies</span>
              </div>
              <div className="rules-panel-stat">
                <strong>{importantCount}</strong>
                <span>Important</span>
              </div>
              <div className="rules-panel-stat">
                <strong>{Math.max(categories.length - 1, 0)}</strong>
                <span>Categories</span>
              </div>
            </div>

            <p className="rules-hero-panel-note">
              Filter by category or search keywords below to review institutional
              rules, preview official circulars inline, or download PDFs.
            </p>
          </aside>
        </div>
      </section>

      <div className="rulesContainer">
        {/* ================= Error Banner ================= */}
        {error ? (
          <div className="rulesErrorCard">
            <FaExclamationCircle className="rulesErrorIcon" />
            <h3>Couldn&apos;t Load Regulations</h3>
            <p>{error}</p>
            <button
              type="button"
              className="rulesRetryBtn"
              onClick={fetchRules}
            >
              <FaSyncAlt /> Retry
            </button>
          </div>
        ) : (
          <>
            {/* ================= About / Policy Overview ================= */}
            <section className="rules-about">
              <Container fluid className="px-0">
                <Row className="align-items-center g-4">
                  <Col lg={5}>
                    <div className="rules-image-frame">
                      <img
                        src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80"
                        alt="Students collaborating in academic environment"
                        className="img-fluid rules-image"
                      />
                    </div>
                  </Col>

                  <Col lg={7}>
                    <span className="section-tag">POLICY OVERVIEW</span>
                    <h2 className="section-title">
                      Institute Rules &amp; Regulations
                    </h2>

                    <p>
                      The Rules &amp; Regulations at IMSEC are established to
                      uphold academic integrity, campus discipline, mutual
                      respect, and a safe, productive learning ecosystem for all
                      students.
                    </p>

                    <p>
                      Every student is expected to stay informed about
                      attendance mandates, examination conduct, library usage,
                      and anti-ragging norms throughout each academic session.
                    </p>

                    <div className="rules-highlights">
                      <span>
                        <FaCheckCircle /> 75% Attendance Norm
                      </span>
                      <span>
                        <FaCheckCircle /> Zero-Tolerance Anti-Ragging
                      </span>
                      <span>
                        <FaCheckCircle /> Exam &amp; Lab Integrity
                      </span>
                    </div>
                  </Col>
                </Row>
              </Container>
            </section>

            {/* ================= Search & Filter ================= */}
            <section className="rules-search">
              <Container fluid className="px-0">
                <Row className="g-3 align-items-center">
                  <Col lg={6} md={12}>
                    <div className="search-box">
                      <FaSearch className="search-box-icon" />
                      <Form.Control
                        type="text"
                        placeholder="Search by policy title, keyword, or category..."
                        aria-label="Search rules and regulations"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                      {search && (
                        <button
                          type="button"
                          className="search-clear-btn"
                          onClick={() => setSearch("")}
                          aria-label="Clear search"
                        >
                          <FaTimes />
                        </button>
                      )}
                    </div>
                  </Col>

                  <Col lg={3} md={6}>
                    <Form.Select
                      aria-label="Filter regulations by category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      {categories.map((item) => (
                        <option key={item} value={item}>
                          {item === "All"
                            ? `All Categories (${categoryCounts.All || 0})`
                            : `${item} (${categoryCounts[item] || 0})`}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>

                  <Col lg={3} md={6}>
                    <div className="rules-count-chip">
                      <FaBook />
                      <span>
                        Showing <strong>{filteredRules.length}</strong> of{" "}
                        {rulesData.length}
                      </span>
                    </div>
                  </Col>
                </Row>

                {categories.length > 2 && (
                  <div className="rules-category-pills">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`rules-category-pill ${
                          category === cat ? "is-active" : ""
                        }`}
                        onClick={() => setCategory(cat)}
                      >
                        {cat}
                        <span>{categoryCounts[cat] || 0}</span>
                      </button>
                    ))}
                  </div>
                )}
              </Container>
            </section>

            {/* ================= Rules Accordion Directory ================= */}
            <section className="rules-section" id="rules-directory-section">
              <Container fluid className="px-0">
                <div className="rules-section-header text-center">
                  <span className="section-tag">REGULATION DIRECTORY</span>
                  <h3 className="section-title">
                    Student Guidelines &amp; Regulations
                  </h3>
                </div>

                {filteredRules.length === 0 ? (
                  <div className="rulesEmptyState">
                    <div className="rulesEmptyIcon">
                      <FaBalanceScale />
                    </div>
                    <h4>
                      {rulesData.length === 0
                        ? "No Active Regulations Published Yet"
                        : "No Matching Regulations Found"}
                    </h4>
                    <p>
                      {rulesData.length === 0
                        ? "Official rules and policy circulars will appear here once published by the Academic Office."
                        : "Try clearing your search term or switching to another policy category."}
                    </p>
                    {(search || category !== "All") && (
                      <button
                        type="button"
                        className="rulesRetryBtn"
                        onClick={() => {
                          setSearch("");
                          setCategory("All");
                        }}
                      >
                        Clear Filters
                      </button>
                    )}
                  </div>
                ) : (
                  <Accordion defaultActiveKey="0" flush>
                    {filteredRules.map((rule, index) => {
                      const hasPdf = Boolean(
                        rule.pdfLink && rule.pdfLink.trim()
                      );

                      return (
                        <Accordion.Item
                          eventKey={index.toString()}
                          key={rule._id || index}
                          className={`rule-item ${
                            rule.important ? "is-important" : ""
                          }`}
                        >
                          <Accordion.Header>
                            <div className="rule-header">
                              <span className="rule-index-badge">
                                {String(index + 1).padStart(2, "0")}
                              </span>
                              <FaBook className="rule-book-icon" />
                              <strong className="rule-title-text">
                                {rule.title}
                              </strong>

                              <div className="rule-header-badges">
                                {rule.category && (
                                  <span className="rule-header-cat">
                                    {rule.category}
                                  </span>
                                )}
                                {rule.important && (
                                  <span className="important-badge">
                                    <FaExclamationCircle />
                                    Important
                                  </span>
                                )}
                              </div>
                            </div>
                          </Accordion.Header>

                          <Accordion.Body>
                            <div className="rule-body-meta">
                              <span className="rule-category">
                                {rule.category || "General Policy"}
                              </span>
                              {rule.important && (
                                <span className="rule-priority-note">
                                  <FaExclamationCircle /> Mandatory Compliance
                                </span>
                              )}
                            </div>

                            <p className="rule-description">
                              {rule.description}
                            </p>

                            {hasPdf && (
                              <div className="rule-actions">
                                <button
                                  type="button"
                                  className="rule-btn-preview"
                                  onClick={() => setPreviewRule(rule)}
                                >
                                  <FaEye />
                                  Preview PDF
                                </button>

                                <a
                                  href={rule.pdfLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rule-btn-open"
                                >
                                  <FaExternalLinkAlt />
                                  Open PDF
                                </a>

                                <a
                                  href={rule.pdfLink}
                                  download
                                  className="rule-btn-download"
                                >
                                  <FaDownload />
                                  Download PDF
                                </a>
                              </div>
                            )}
                          </Accordion.Body>
                        </Accordion.Item>
                      );
                    })}
                  </Accordion>
                )}
              </Container>
            </section>
          </>
        )}

        {/* ================= Important General Guidelines ================= */}
        <section className="guidelines-section" id="rules-guidelines-section">
          <Container fluid className="px-0">
            <div className="rules-section-header text-center">
              <span className="section-tag">CORE STANDARDS</span>
              <h2 className="section-title">Important General Guidelines</h2>
            </div>

            <Row className="g-4">
              {GENERAL_GUIDELINES.map((guide, index) => {
                const IconComponent = guide.icon;
                return (
                  <Col lg={4} md={6} key={index}>
                    <div className="guide-card">
                      <div className="guide-icon-box">
                        <IconComponent className="guide-icon" />
                      </div>
                      <h4>{guide.title}</h4>
                      <p>{guide.description}</p>
                    </div>
                  </Col>
                );
              })}
            </Row>
          </Container>
        </section>

        {/* ================= FAQ Section ================= */}
        <section className="faq-section" id="rules-faq-section">
          <Container fluid className="px-0">
            <div className="rules-section-header text-center">
              <span className="section-tag">FREQUENTLY ASKED QUESTIONS</span>
              <h2 className="section-title">Key Policy Clarifications</h2>
            </div>

            <div className="faq-card">
              {FAQ_ITEMS.map((item, idx) => (
                <div key={idx} className="faq-item">
                  <div className="faq-question-row">
                    <span className="faq-number">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h5>
                      <FaQuestionCircle className="faq-q-icon" />
                      {item.question}
                    </h5>
                  </div>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        {/* ================= CTA ================= */}
        <section className="rules-cta">
          <Container fluid className="px-0">
            <Row className="align-items-center">
              <Col lg={12} className="text-center">
                <span className="rules-cta-badge">ACADEMIC OFFICE SUPPORT</span>
                <h2>Need More Information?</h2>
                <p>
                  For official clarifications, policy interpretations, or
                  compliance queries regarding institute rules and regulations,
                  please reach out to the Academic Office or Dean Student
                  Welfare.
                </p>
              </Col>
            </Row>
          </Container>
        </section>
      </div>

      {/* ================= PDF Preview Modal ================= */}
      <Modal
        show={Boolean(previewRule)}
        onHide={() => setPreviewRule(null)}
        size="xl"
        centered
        dialogClassName="rules-pdf-modal"
      >
        <Modal.Header closeButton className="rules-pdf-modal-header">
          <Modal.Title className="rules-pdf-modal-title">
            <FaFilePdf />
            <span>{previewRule?.title || "Regulation Document"}</span>
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="rules-pdf-modal-body">
          {previewRule?.pdfLink && (
            <iframe
              src={previewRule.pdfLink}
              title={previewRule.title || "Regulation PDF Preview"}
              className="rules-pdf-frame"
            />
          )}
        </Modal.Body>

        <Modal.Footer className="rules-pdf-modal-footer">
          {previewRule?.pdfLink && (
            <>
              <a
                href={previewRule.pdfLink}
                target="_blank"
                rel="noopener noreferrer"
                className="rule-btn-open"
              >
                <FaExternalLinkAlt />
                Open in New Tab
              </a>
              <a
                href={previewRule.pdfLink}
                download
                className="rule-btn-download"
              >
                <FaDownload />
                Download PDF
              </a>
            </>
          )}
          <button
            type="button"
            className="rules-modal-close-btn"
            onClick={() => setPreviewRule(null)}
          >
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </main>
  );
};

export default RulesRegulations;

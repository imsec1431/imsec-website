import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaArrowRight,
  FaBook,
  FaCalendarAlt,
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
  FaShieldAlt,
  FaSyncAlt,
  FaTimes,
  FaUsers,
} from "react-icons/fa";

import { getStudentHandbooks } from "../../services/studentHandbookService";

import "./StudentHandbook.css";

const HANDBOOK_PILLARS = [
  {
    icon: <FaGraduationCap />,
    title: "Academic Framework",
    desc: "Credit requirements, attendance norms, evaluation schemes, and progression rules across programs.",
  },
  {
    icon: <FaClipboardList />,
    title: "Examination Guidelines",
    desc: "Sessional tests, end-semester assessment protocols, and fair academic conduct standards.",
  },
  {
    icon: <FaShieldAlt />,
    title: "Campus Code of Conduct",
    desc: "Institutional discipline guidelines, anti-ragging compliance, and digital campus etiquette.",
  },
  {
    icon: <FaUsers />,
    title: "Student Support Services",
    desc: "Library privileges, hostel & cafeteria facilities, mentoring cells, and grievance redressal.",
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

const StudentHandbook = () => {
  const [handbooks, setHandbooks] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState("order");
  const [previewId, setPreviewId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =========================================================
     LOAD HANDBOOKS
  ========================================================= */

  const loadHandbooks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getStudentHandbooks();
      const data = Array.isArray(response?.data) ? response.data : [];

      const sortedData = [...data].sort(
        (a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0)
      );

      setHandbooks(sortedData);
    } catch (err) {
      console.error("Student handbook public loading error:", err);
      setError(
        err?.response?.data?.message || "Unable to load student handbooks."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHandbooks();
  }, [loadHandbooks]);

  const pdfCount = useMemo(
    () => handbooks.filter((item) => Boolean(item?.pdfLink)).length,
    [handbooks]
  );

  const filteredHandbooks = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    const matched = !query
      ? handbooks
      : handbooks.filter((item) =>
          String(item?.title || "")
            .toLowerCase()
            .includes(query)
        );

    if (sortBy === "title-asc") {
      return [...matched].sort((a, b) =>
        String(a?.title || "").localeCompare(String(b?.title || ""))
      );
    }
    if (sortBy === "title-desc") {
      return [...matched].sort((a, b) =>
        String(b?.title || "").localeCompare(String(a?.title || ""))
      );
    }
    return matched;
  }, [handbooks, searchText, sortBy]);

  const scrollToDirectory = () => {
    const el = document.getElementById("handbook-directory");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  /* =========================================================
     RENDER HERO
  ========================================================= */

  const renderHero = () => (
    <section className="publicStudentHandbookHero">
      <div className="handbook-hero-grid">
        <div className="publicStudentHandbookHeroContainer">
          <span className="publicStudentHandbookEyebrow">
            Academics &amp; Governance
          </span>

          <h1>Student Handbook</h1>

          <p>
            Access official student handbooks, academic guidelines, attendance
            regulations, and campus conduct policies provided by IMS Engineering
            College.
          </p>

          <div className="handbook-hero-actions">
            <button
              type="button"
              className="handbook-hero-btn is-primary"
              onClick={scrollToDirectory}
            >
              Browse Handbooks <FaArrowRight />
            </button>
            <Link
              to="/Academics/RulesRegulations"
              className="handbook-hero-btn is-secondary"
            >
              Rules &amp; Regulations <FaArrowRight />
            </Link>
            <Link
              to="/Academics/AcademicCalendar"
              className="handbook-hero-btn is-secondary"
            >
              <FaCalendarAlt /> Academic Calendar
            </Link>
          </div>
        </div>

        <aside
          className="handbook-hero-panel"
          aria-label="Student Handbook Repository Snapshot"
        >
          <div className="handbook-hero-panel-head">
            <span>Handbook Repository</span>
            <span className="handbook-hero-panel-pill">Official Guides</span>
          </div>

          <div className="handbook-hero-panel-stats">
            <div className="handbook-panel-stat">
              <strong>{handbooks.length}</strong>
              <span>Published</span>
            </div>
            <div className="handbook-panel-stat">
              <strong>{pdfCount}</strong>
              <span>Official PDFs</span>
            </div>
            <div className="handbook-panel-stat">
              <strong>{HANDBOOK_PILLARS.length}</strong>
              <span>Key Areas</span>
            </div>
          </div>

          <p className="handbook-hero-panel-note">
            Essential academic reference outlining institutional expectations,
            examination rules, student facilities, and campus support systems.
          </p>
        </aside>
      </div>
    </section>
  );

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <main className="publicStudentHandbookPage">
      {/* HERO (90% WIDTH, SOLID #002147 NAVY) */}
      {renderHero()}

      <div className="publicStudentHandbookContainer">
        {/* OVERVIEW SECTION */}
        <section className="handbook-section-card">
          <Row className="align-items-center g-4 mb-4">
            <Col lg={8}>
              <span className="handbook-section-eyebrow">
                Student Orientation Guide
              </span>
              <h2>Essential Reference for Campus Life &amp; Academics</h2>
              <p>
                The IMSEC Student Handbook serves as the comprehensive academic
                and administrative charter for all enrolled students—detailing
                credit rules, assessment criteria, code of conduct, and student
                welfare resources.
              </p>
              <div className="handbook-intro-chips">
                <span>
                  <FaCheckCircle /> University &amp; Institute Norms
                </span>
                <span>
                  <FaCheckCircle /> Clear Conduct Standards
                </span>
                <span>
                  <FaCheckCircle /> Student Support Charter
                </span>
              </div>
            </Col>

            <Col lg={4}>
              <div className="handbook-highlight-box">
                <div className="handbook-highlight-icon">
                  <FaBook />
                </div>
                <h3>Mandatory Reference</h3>
                <p>
                  Students are advised to review the current academic session
                  handbook thoroughly for attendance thresholds, lab protocols,
                  and examination policies.
                </p>
              </div>
            </Col>
          </Row>

          <Row className="g-3">
            {HANDBOOK_PILLARS.map((pillar) => (
              <Col lg={3} md={6} sm={6} key={pillar.title}>
                <div className="handbook-pillar-card">
                  <div className="handbook-pillar-icon">{pillar.icon}</div>
                  <h4>{pillar.title}</h4>
                  <p>{pillar.desc}</p>
                </div>
              </Col>
            ))}
          </Row>
        </section>

        {/* DIRECTORY SECTION */}
        <section className="handbook-section-card" id="handbook-directory">
          <div className="handbook-directory-head">
            <div>
              <span className="handbook-section-eyebrow">
                Official Publications
              </span>
              <h2>Published Student Handbooks</h2>
              <p>
                Search available editions below, preview directly in page, or
                download the official PDF document.
              </p>
            </div>

            {!loading && !error && handbooks.length > 0 && (
              <div className="handbook-head-controls">
                <div className="publicStudentHandbookCountChip">
                  <FaFilePdf />
                  <span>
                    Showing <strong>{filteredHandbooks.length}</strong> of{" "}
                    {handbooks.length}
                  </span>
                </div>

                {handbooks.length > 1 && (
                  <select
                    className="handbook-sort-select"
                    aria-label="Sort student handbooks"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="order">Sort: Default Order</option>
                    <option value="title-asc">Title: A to Z</option>
                    <option value="title-desc">Title: Z to A</option>
                  </select>
                )}
              </div>
            )}
          </div>

          {/* LOADING */}
          {loading && (
            <div className="publicStudentHandbookLoading">
              <Spinner animation="border" />
              <p>Loading student handbooks...</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="publicStudentHandbookError" role="alert">
              <FaExclamationCircle />
              <h3>Unable to Load Handbooks</h3>
              <p>{error}</p>
              <button
                type="button"
                className="publicStudentHandbookRetryBtn"
                onClick={loadHandbooks}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* EMPTY */}
          {!loading && !error && handbooks.length === 0 && (
            <div className="publicStudentHandbookEmpty">
              <div className="publicStudentHandbookEmptyIcon">
                <FaBook />
              </div>

              <h3>No Student Handbook Available</h3>

              <p>The student handbook will be available here when published.</p>
            </div>
          )}

          {/* TOOLBAR & HANDBOOK LIST */}
          {!loading && !error && handbooks.length > 0 && (
            <>
              <div className="publicStudentHandbookToolbar">
                <div className="publicStudentHandbookSearchBox">
                  <FaSearch
                    className="publicStudentHandbookSearchIcon"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search student handbooks by title..."
                    aria-label="Search Student Handbooks"
                  />
                  {searchText && (
                    <button
                      type="button"
                      className="publicStudentHandbookClearBtn"
                      onClick={() => setSearchText("")}
                      aria-label="Clear search"
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>
              </div>

              {filteredHandbooks.length === 0 ? (
                <div className="publicStudentHandbookEmpty">
                  <div className="publicStudentHandbookEmptyIcon">
                    <FaSearch />
                  </div>
                  <h3>No Matching Handbooks Found</h3>
                  <p>No handbook matches &ldquo;{searchText}&rdquo;.</p>
                  <button
                    type="button"
                    className="publicStudentHandbookRetryBtn"
                    onClick={() => setSearchText("")}
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                <div className="publicStudentHandbookList">
                  {filteredHandbooks.map((item, index) => {
                    const docId = item._id || `${item.title}-${index}`;
                    const isPreviewOpen = previewId === docId;
                    const updatedStr = formatUpdatedDate(item.updatedAt);

                    return (
                      <article className="publicStudentHandbookCard" key={docId}>
                        <div className="publicStudentHandbookRow">
                          <div className="publicStudentHandbookLeft">
                            <div className="publicStudentHandbookNumber">
                              {String(index + 1).padStart(2, "0")}
                            </div>

                            <div
                              className="publicStudentHandbookIcon"
                              aria-hidden="true"
                            >
                              <FaBook />
                            </div>

                            <div className="publicStudentHandbookInfo">
                              <div className="handbook-card-meta-row">
                                <span className="handbook-card-badge">
                                  STUDENT HANDBOOK
                                </span>
                                {updatedStr && (
                                  <span className="handbook-updated-pill">
                                    <FaCalendarAlt /> Updated {updatedStr}
                                  </span>
                                )}
                              </div>
                              <h3>{item.title}</h3>
                            </div>
                          </div>

                          {item.pdfLink && (
                            <div className="publicStudentHandbookActions">
                              <button
                                type="button"
                                className="publicStudentHandbookPreview"
                                onClick={() =>
                                  setPreviewId(isPreviewOpen ? null : docId)
                                }
                              >
                                {isPreviewOpen ? <FaEyeSlash /> : <FaEye />}
                                {isPreviewOpen ? "Hide Preview" : "Preview"}
                              </button>

                              <a
                                href={item.pdfLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="publicStudentHandbookView"
                              >
                                <FaExternalLinkAlt />
                                Open PDF
                              </a>

                              <a
                                href={item.pdfLink}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                className="publicStudentHandbookDownload"
                                aria-label={`Download ${item.title}`}
                              >
                                <FaDownload />
                                Download
                              </a>
                            </div>
                          )}
                        </div>

                        {isPreviewOpen && item.pdfLink && (
                          <div className="handbook-preview-frame-wrap">
                            <iframe
                              title={item.title || "Student Handbook PDF"}
                              src={item.pdfLink}
                              className="handbook-preview-iframe"
                            />
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>

        {/* BOTTOM CTA BANNER */}
        <section className="handbook-cta-banner">
          <div className="handbook-cta-copy">
            <span className="handbook-cta-badge">Academic Resources</span>
            <h3>Explore Related Academic Guidelines &amp; Schedules</h3>
            <p>
              Stay aligned with semester milestones, academic circulars, and
              institutional rules published by the Office of the Dean Academics.
            </p>
          </div>

          <div className="handbook-cta-actions">
            <Link
              to="/Academics/RulesRegulations"
              className="handbook-cta-btn is-gold"
            >
              Rules &amp; Regulations <FaArrowRight />
            </Link>
            <Link
              to="/Academics/AcademicCalendar"
              className="handbook-cta-btn is-outline"
            >
              Academic Calendar
            </Link>
            <Link
              to="/Academics/circular-notices"
              className="handbook-cta-btn is-outline"
            >
              Circulars &amp; Notices
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
};

export default StudentHandbook;

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Container, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBookOpen,
  FaCalendarAlt,
  FaChalkboardTeacher,
  FaCheckCircle,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaMapMarkerAlt,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaUsers,
  FaYoutube,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { getAcademicDevelopmentPrograms } from "../../services/academicDevelopmentProgramPublicService";

import "./AcademicDevelopmentProgram.css";

const featuredProgramImage =
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80";

const normalizeExternalUrl = (url) => {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http") || trimmed.startsWith("/")) {
    return trimmed;
  }
  return `https://${trimmed}`;
};

const AcademicDevelopmentProgram = () => {
  const [programs, setPrograms] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPrograms = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getAcademicDevelopmentPrograms();

      if (res?.data?.success) {
        const activeItems = (res.data.data || []).filter((item) => item.active);
        setPrograms(activeItems);
      } else {
        setPrograms([]);
      }
    } catch (err) {
      console.error("Failed to fetch academic development programs:", err);
      setError(
        err?.response?.data?.message ||
          "Unable to load Academic Development Programs."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  const counts = useMemo(() => {
    const upcoming = programs.filter(
      (item) => item.status === "Upcoming"
    ).length;
    const completed = programs.filter(
      (item) => item.status !== "Upcoming"
    ).length;
    return {
      All: programs.length,
      Upcoming: upcoming,
      Completed: completed,
    };
  }, [programs]);

  const filteredPrograms = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    const list = programs.filter((item) => {
      const normalizedStatus =
        item.status === "Upcoming" ? "Upcoming" : "Completed";
      const statusMatch =
        statusFilter === "All" || normalizedStatus === statusFilter;
      const searchMatch =
        !query ||
        String(item.title || "")
          .toLowerCase()
          .includes(query) ||
        String(item.venue || "")
          .toLowerCase()
          .includes(query);
      return statusMatch && searchMatch;
    });

    if (sortBy === "latest") {
      return [...list].sort(
        (a, b) =>
          new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
      );
    }

    if (sortBy === "oldest") {
      return [...list].sort(
        (a, b) =>
          new Date(a.date || 0).getTime() - new Date(b.date || 0).getTime()
      );
    }

    if (sortBy === "title-asc") {
      return [...list].sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""))
      );
    }

    return list;
  }, [programs, statusFilter, searchText, sortBy]);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (loading) {
    return (
      <main className="academicDevelopmentProgramPage">
        <div className="adpLoadingState">
          <Spinner animation="border" role="status" />
          <h3>Loading Academic Development Programs</h3>
          <p>Fetching upcoming and completed faculty enrichment initiatives...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="academicDevelopmentProgramPage">
      {/* ================= HERO (Solid #002147 + 2-Col Snapshot, 90% Width) ================= */}
      <section className="adp-hero">
        <div className="adp-hero-grid">
          <div className="adpHeroContainer">
            <span className="adpEyebrow">ACADEMICS • FACULTY DEVELOPMENT</span>

            <h1>Academic Development Programs</h1>

            <p className="adp-hero-subtitle">
              Faculty Growth, Pedagogical Innovation &amp; Leadership Excellence
            </p>

            <p className="adp-hero-lead">
              Enhancing teaching quality, interdisciplinary research capability,
              academic leadership, and industry-aligned innovation among faculty
              members and academic professionals at IMS Engineering College.
            </p>

            <div className="adp-hero-actions">
              <button
                type="button"
                className="adp-hero-btn is-primary"
                onClick={() => scrollToSection("adp-programs-section")}
              >
                <span>Explore Programs</span>
                <FaArrowRight />
              </button>
              <button
                type="button"
                className="adp-hero-btn is-secondary"
                onClick={() => scrollToSection("adp-objectives-section")}
              >
                <span>Program Objectives</span>
              </button>
              <Link
                to="/Research/FacultyDevelopmentPrograms"
                className="adp-hero-btn is-secondary"
              >
                <span>FDP Directory</span>
              </Link>
              <Link
                to="/Academics/courses"
                className="adp-hero-btn is-secondary"
              >
                <span>Offered Courses</span>
              </Link>
            </div>
          </div>

          <aside
            className="adp-hero-panel"
            aria-label="Academic Development Programs Overview"
          >
            <div className="adp-hero-panel-head">
              <span>PROGRAM SNAPSHOT</span>
              <span className="adp-hero-panel-pill">LIVE ARCHIVE</span>
            </div>

            <div className="adp-hero-panel-stats">
              <div className="adp-panel-stat">
                <strong>{counts.All}</strong>
                <span>Programs</span>
              </div>
              <div className="adp-panel-stat">
                <strong>{counts.Upcoming}</strong>
                <span>Upcoming</span>
              </div>
              <div className="adp-panel-stat">
                <strong>{counts.Completed}</strong>
                <span>Completed</span>
              </div>
            </div>

            <p className="adp-hero-panel-note">
              Structured academic workshops, mentoring initiatives, and
              continuing education sessions promoting pedagogical excellence
              across IMSEC.
            </p>
          </aside>
        </div>
      </section>

      <div className="adpContainer">
        {error && (
          <div className="adpErrorCard" role="alert">
            <div className="adpErrorText">
              <FaExclamationCircle />
              <p>{error}</p>
            </div>
            <button
              type="button"
              className="adpRetryBtn"
              onClick={fetchPrograms}
            >
              <FaSyncAlt />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* ================= ABOUT ================= */}
        <section className="adp-about">
          <Container fluid className="px-0">
            <Row className="align-items-center g-4">
              <Col lg={5}>
                <div className="adp-image-frame">
                  <img
                    src={featuredProgramImage}
                    alt="Academic Development Program seminar session"
                    className="img-fluid adp-image"
                  />
                </div>
              </Col>

              <Col lg={7}>
                <span className="section-tag">01 • ACADEMIC EXCELLENCE</span>

                <h2 className="section-title">
                  Faculty Growth &amp; Pedagogical Innovation
                </h2>

                <p>
                  Academic Development Programs are designed to enhance teaching
                  quality, research capability, innovation, leadership, and
                  professional skills among faculty members and academic
                  professionals.
                </p>

                <p>
                  These initiatives promote continuous learning, modern
                  pedagogy, industry collaboration, and institutional excellence
                  in engineering and management education.
                </p>

                <div className="adp-intro-chips">
                  <span>
                    <FaCheckCircle /> Outcome-Based Pedagogy
                  </span>
                  <span>
                    <FaCheckCircle /> Research Mentorship
                  </span>
                  <span>
                    <FaCheckCircle /> Industry Collaboration
                  </span>
                </div>
              </Col>
            </Row>
          </Container>
        </section>

        {/* ================= PROGRAMS ================= */}
        <section className="adp-section-card" id="adp-programs-section">
          <Container fluid className="px-0">
            <div className="adpProgramsTop">
              <div>
                <span className="section-tag">02 • PROGRAMS DIRECTORY</span>
                <h2 className="section-title">
                  Upcoming &amp; Completed Programs
                </h2>
              </div>

              {programs.length > 0 && (
                <div className="adpHeadControls">
                  {programs.length > 1 && (
                    <label className="adpSortControl">
                      <span>Sort</span>
                      <select
                        className="adpSortSelect"
                        aria-label="Sort academic development programs"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                      >
                        <option value="default">Default Order</option>
                        <option value="latest">Latest Date</option>
                        <option value="oldest">Earliest Date</option>
                        <option value="title-asc">Title: A to Z</option>
                      </select>
                    </label>
                  )}

                  <div className="adpCountChip">
                    <FaChalkboardTeacher />
                    <span>
                      Showing <strong>{filteredPrograms.length}</strong> of{" "}
                      {programs.length}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {programs.length > 0 && (
              <div className="adpFilterToolbar">
                <div className="adpFilterPills" role="tablist">
                  {["All", "Upcoming", "Completed"].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={statusFilter === tab}
                      className={`adpFilterPill ${
                        statusFilter === tab ? "is-active" : ""
                      }`}
                      onClick={() => setStatusFilter(tab)}
                    >
                      <span>{tab}</span>
                      <small>{counts[tab]}</small>
                    </button>
                  ))}
                </div>

                <div className="adpSearchBox">
                  <FaSearch className="adpSearchIcon" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search by program title or venue..."
                    aria-label="Search programs"
                  />
                  {searchText && (
                    <button
                      type="button"
                      className="adpClearBtn"
                      onClick={() => setSearchText("")}
                      aria-label="Clear search"
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>
              </div>
            )}

            {programs.length === 0 ? (
              <div className="adpEmptyState">
                <div className="adpEmptyIcon">
                  <FaChalkboardTeacher />
                </div>
                <h3>No Programs Available</h3>
                <p>
                  Academic development programs will appear here once published.
                </p>
              </div>
            ) : filteredPrograms.length === 0 ? (
              <div className="adpEmptyState">
                <div className="adpEmptyIcon">
                  <FaSearch />
                </div>
                <h3>No Matching Programs Found</h3>
                <p>Try clearing your search text or switching the status tab.</p>
                <button
                  type="button"
                  className="adpRetryBtn"
                  onClick={() => {
                    setSearchText("");
                    setStatusFilter("All");
                  }}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <Row className="g-4">
                {filteredPrograms.map((item) => (
                  <Col xl={3} lg={4} md={6} key={item._id}>
                    <article className="program-card">
                      {item.image && (
                        <div className="program-card-thumb">
                          <img src={item.image} alt={item.title} />
                          <span
                            className={
                              item.status === "Upcoming"
                                ? "upcoming"
                                : "completed"
                            }
                          >
                            {item.status}
                          </span>
                        </div>
                      )}

                      {!item.image && (
                        <span
                          className={`mb-2 ${
                            item.status === "Upcoming"
                              ? "upcoming"
                              : "completed"
                          }`}
                        >
                          {item.status}
                        </span>
                      )}

                      <h3>{item.title}</h3>

                      <div className="program-card-meta">
                        {item.date && (
                          <p>
                            <FaCalendarAlt aria-hidden="true" />
                            <span>
                              {new Date(item.date).toLocaleDateString()}
                            </span>
                          </p>
                        )}

                        {item.venue && (
                          <p>
                            <FaMapMarkerAlt aria-hidden="true" />
                            <span>{item.venue}</span>
                          </p>
                        )}
                      </div>

                      {item.status === "Upcoming" ? (
                        <div className="program-card-actions">
                          {item.detailsLink && (
                            <a
                              href={normalizeExternalUrl(item.detailsLink)}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-outline-primary"
                            >
                              <FaExternalLinkAlt /> View Details
                            </a>
                          )}

                          {item.registrationLink && (
                            <a
                              href={normalizeExternalUrl(item.registrationLink)}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-warning"
                            >
                              Register Now
                            </a>
                          )}
                        </div>
                      ) : (
                        <div className="program-social">
                          {item.facebookLink && (
                            <a
                              href={normalizeExternalUrl(item.facebookLink)}
                              target="_blank"
                              rel="noreferrer"
                              className="facebook"
                              aria-label="Facebook"
                            >
                              <FaFacebookF />
                            </a>
                          )}

                          {item.instagramLink && (
                            <a
                              href={normalizeExternalUrl(item.instagramLink)}
                              target="_blank"
                              rel="noreferrer"
                              className="instagram"
                              aria-label="Instagram"
                            >
                              <FaInstagram />
                            </a>
                          )}

                          {item.linkedinLink && (
                            <a
                              href={normalizeExternalUrl(item.linkedinLink)}
                              target="_blank"
                              rel="noreferrer"
                              className="linkedin"
                              aria-label="LinkedIn"
                            >
                              <FaLinkedinIn />
                            </a>
                          )}

                          {item.youtubeLink && (
                            <a
                              href={normalizeExternalUrl(item.youtubeLink)}
                              target="_blank"
                              rel="noreferrer"
                              className="youtube"
                              aria-label="YouTube"
                            >
                              <FaYoutube />
                            </a>
                          )}

                          {item.twitterLink && (
                            <a
                              href={normalizeExternalUrl(item.twitterLink)}
                              target="_blank"
                              rel="noreferrer"
                              className="twitter"
                              aria-label="X"
                            >
                              <FaXTwitter />
                            </a>
                          )}
                        </div>
                      )}
                    </article>
                  </Col>
                ))}
              </Row>
            )}
          </Container>
        </section>

        {/* ================= OBJECTIVES ================= */}
        <section className="adp-section-card" id="adp-objectives-section">
          <Container fluid className="px-0">
            <div className="mb-4">
              <span className="section-tag">03 • CORE OBJECTIVES</span>
              <h2 className="section-title">Program Objectives</h2>
            </div>

            <Row className="g-4">
              <Col lg={3} md={6}>
                <div className="objective-card">
                  <div className="objective-icon-box" aria-hidden="true">
                    <FaChalkboardTeacher className="objective-icon" />
                  </div>
                  <h3>Teaching Excellence</h3>
                  <p>
                    Enhance innovative teaching methodologies and
                    student-centric classroom engagement.
                  </p>
                </div>
              </Col>

              <Col lg={3} md={6}>
                <div className="objective-card">
                  <div className="objective-icon-box" aria-hidden="true">
                    <FaBookOpen className="objective-icon" />
                  </div>
                  <h3>Research &amp; Innovation</h3>
                  <p>
                    Encourage quality research, interdisciplinary collaboration,
                    and impactful scholarly publications.
                  </p>
                </div>
              </Col>

              <Col lg={3} md={6}>
                <div className="objective-card">
                  <div className="objective-icon-box" aria-hidden="true">
                    <FaUsers className="objective-icon" />
                  </div>
                  <h3>Academic Leadership</h3>
                  <p>
                    Develop departmental leadership, mentoring capability, and
                    professional competencies.
                  </p>
                </div>
              </Col>

              <Col lg={3} md={6}>
                <div className="objective-card">
                  <div className="objective-icon-box" aria-hidden="true">
                    <FaCalendarAlt className="objective-icon" />
                  </div>
                  <h3>Continuous Learning</h3>
                  <p>
                    Promote lifelong upskilling and continuous faculty
                    development aligned with emerging fields.
                  </p>
                </div>
              </Col>
            </Row>
          </Container>
        </section>

        {/* ================= CTA ================= */}
        <section className="adp-cta">
          <div className="adp-cta-copy">
            <span className="adp-cta-badge">IMS ENGINEERING COLLEGE</span>
            <h2>Join Our Academic Development Programs</h2>
            <p>
              Enhance academic excellence, research capabilities, and teaching
              skills through IMSEC&apos;s faculty development initiatives and
              institutional resources.
            </p>
          </div>

          <div className="adp-cta-actions">
            <Link
              to="/Research/FacultyDevelopmentPrograms"
              className="adp-cta-btn"
            >
              <span>FDP Directory</span>
              <FaArrowRight />
            </Link>
            <Link
              to="/Academics/AcademicCoordinators"
              className="adp-cta-btn-outline"
            >
              <span>Academic Coordinators</span>
            </Link>
            <Link
              to="/Academics/teaching-learning-process"
              className="adp-cta-btn-outline"
            >
              <span>Teaching-Learning</span>
            </Link>
            <Link to="/Academics/courses" className="adp-cta-btn-outline">
              <span>Explore Courses</span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
};

export default AcademicDevelopmentProgram;

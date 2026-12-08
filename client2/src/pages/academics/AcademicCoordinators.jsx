import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Modal, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBookOpen,
  FaCalendarAlt,
  FaChalkboardTeacher,
  FaCheckCircle,
  FaClipboardList,
  FaExclamationCircle,
  FaExpandAlt,
  FaList,
  FaSearch,
  FaSyncAlt,
  FaThLarge,
  FaTimes,
  FaUserTie,
} from "react-icons/fa";
import { getPublishedAcademicCoordinators } from "../../services/academicCoordinatorPublicService";

import "./AcademicCoordinators.css";

const COORDINATION_PILLARS = [
  {
    icon: <FaBookOpen />,
    title: "Curriculum Planning & Delivery",
    description:
      "Coordinating academic timetables, course files, and outcome-based teaching schedules across every semester.",
  },
  {
    icon: <FaChalkboardTeacher />,
    title: "Student Mentoring & Support",
    description:
      "Guiding students on academic progress, attendance monitoring, and continuous internal assessments effectively.",
  },
  {
    icon: <FaCalendarAlt />,
    title: "Academic Calendar Execution",
    description:
      "Aligning departmental academic milestones, internal examinations, and co-curricular schedules seamlessly.",
  },
];

const getInitials = (name = "") => {
  const parts = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "AC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const parseResponsibilities = (text = "") => {
  return String(text)
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•\-*]+/, "").trim())
    .filter(Boolean);
};

const AcademicCoordinators = () => {
  const [coordinators, setCoordinators] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("default");
  const [selectedCoordinator, setSelectedCoordinator] = useState(null);
  const [failedImages, setFailedImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCoordinators = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublishedAcademicCoordinators();
      setCoordinators(response?.data?.data || []);
    } catch (err) {
      console.error("Fetch Academic Coordinators Error:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load academic coordinators."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCoordinators();
  }, [fetchCoordinators]);

  const sortedCoordinators = useMemo(
    () =>
      [...coordinators].sort(
        (a, b) => (Number(a?.order) || 0) - (Number(b?.order) || 0)
      ),
    [coordinators]
  );

  const filteredCoordinators = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    const list = !query
      ? sortedCoordinators
      : sortedCoordinators.filter((item) => {
          const name = String(item?.name || "").toLowerCase();
          const resp = String(item?.responsibilities || "").toLowerCase();
          return name.includes(query) || resp.includes(query);
        });

    if (sortBy === "name-asc") {
      return [...list].sort((a, b) =>
        String(a?.name || "").localeCompare(String(b?.name || ""))
      );
    }

    if (sortBy === "name-desc") {
      return [...list].sort((a, b) =>
        String(b?.name || "").localeCompare(String(a?.name || ""))
      );
    }

    return list;
  }, [sortedCoordinators, searchText, sortBy]);

  const handleImageError = (id) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="academic-coordinators-header">
      <div className="ac-hero-grid">
        <div className="academic-coordinators-header-container">
          <span className="academic-coordinators-eyebrow">
            ACADEMICS • FACULTY LEADERSHIP
          </span>

          <h1>Academic Coordinators</h1>

          <p className="ac-hero-subtitle">
            Curriculum Delivery, Mentoring &amp; Outcome-Based Excellence
          </p>

          <p className="ac-hero-lead">
            Meet our academic coordinators guiding curriculum execution, student
            mentoring, timetable synchronization, and outcome-based academic
            excellence across programs at IMS Engineering College.
          </p>

          <div className="ac-hero-actions">
            <button
              type="button"
              className="ac-hero-btn is-primary"
              onClick={() => scrollToSection("ac-directory-section")}
            >
              <span>Coordinators Directory</span>
              <FaArrowRight />
            </button>
            <button
              type="button"
              className="ac-hero-btn is-secondary"
              onClick={() => scrollToSection("ac-pillars-section")}
            >
              <span>Coordination Role</span>
            </button>
            <Link
              to="/Academics/AcademicCalendar"
              className="ac-hero-btn is-secondary"
            >
              <span>Academic Calendar</span>
            </Link>
            <Link
              to="/Academics/teaching-learning-process"
              className="ac-hero-btn is-secondary"
            >
              <span>Teaching-Learning</span>
            </Link>
          </div>
        </div>

        <aside
          className="ac-hero-panel"
          aria-label="Academic Coordination Overview"
        >
          <div className="ac-hero-panel-head">
            <span>ACADEMIC GOVERNANCE</span>
            <span className="ac-hero-panel-pill">LIVE DIRECTORY</span>
          </div>

          <div className="ac-hero-panel-stats">
            <div className="ac-panel-stat">
              <strong>{coordinators.length}</strong>
              <span>Coordinators</span>
            </div>
            <div className="ac-panel-stat">
              <strong>{filteredCoordinators.length}</strong>
              <span>Displayed</span>
            </div>
            <div className="ac-panel-stat">
              <strong>{COORDINATION_PILLARS.length}</strong>
              <span>Core Pillars</span>
            </div>
          </div>

          <p className="ac-hero-panel-note">
            Coordinating semester teaching plans, continuous internal
            assessments, faculty-student mentoring, and institutional academic
            standards across IMSEC.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <main className="academic-coordinators-page">
        <div className="academic-coordinators-loading">
          <Spinner animation="border" role="status" />
          <h3>Loading Academic Coordinators</h3>
          <p>Fetching academic leadership profiles and responsibilities...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="academic-coordinators-page">
      {renderHero()}

      <div className="academic-coordinators-container">
        {error ? (
          <div className="academic-coordinators-error" role="alert">
            <Alert variant="danger" className="ac-error-alert">
              <FaExclamationCircle />
              <span>{error}</span>
            </Alert>
            <button
              type="button"
              className="academic-coordinators-retry-btn"
              onClick={fetchCoordinators}
            >
              <FaSyncAlt />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <section className="ac-section-card" id="ac-directory-section">
            <div className="ac-directory-head">
              <div className="ac-section-head mb-0">
                <span className="ac-section-eyebrow">
                  01 • FACULTY LEADERSHIP DIRECTORY
                </span>
                <h2>Academic Coordinators Directory</h2>
              </div>

              {coordinators.length > 0 && (
                <div className="ac-head-controls">
                  {coordinators.length > 1 && (
                    <label className="ac-sort-control">
                      <span>Sort</span>
                      <select
                        className="ac-sort-select"
                        aria-label="Sort academic coordinators"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                      >
                        <option value="default">Display Order</option>
                        <option value="name-asc">Name: A to Z</option>
                        <option value="name-desc">Name: Z to A</option>
                      </select>
                    </label>
                  )}

                  <div className="academic-coordinators-count">
                    <FaUserTie />
                    <span>
                      Showing <strong>{filteredCoordinators.length}</strong> of{" "}
                      {coordinators.length}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <p className="ac-directory-desc">
              Explore faculty academic coordinators overseeing semester
              schedules, curriculum implementation, continuous assessments, and
              student mentoring initiatives across departments.
            </p>

            {coordinators.length === 0 ? (
              <div className="academic-coordinators-empty">
                <div className="academic-coordinators-empty-icon">
                  <FaUserTie />
                </div>
                <h3>Academic Coordinators</h3>
                <p>No Academic Coordinators are published at the moment.</p>
              </div>
            ) : (
              <>
                {/* SEARCH & VIEW TOGGLE TOOLBAR */}
                <div className="academic-coordinators-toolbar">
                  <div className="academic-coordinators-search">
                    <FaSearch
                      className="academic-coordinators-search-icon"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      placeholder="Search by coordinator name or responsibility..."
                      aria-label="Search Academic Coordinators"
                    />
                    {searchText && (
                      <button
                        type="button"
                        className="academic-coordinators-clear-btn"
                        onClick={() => setSearchText("")}
                        aria-label="Clear search"
                      >
                        <FaTimes />
                      </button>
                    )}
                  </div>

                  <div className="ac-toolbar-right">
                    <div
                      className="ac-view-toggle"
                      role="group"
                      aria-label="Layout view mode"
                    >
                      <button
                        type="button"
                        className={`ac-view-btn ${
                          viewMode === "grid" ? "is-active" : ""
                        }`}
                        onClick={() => setViewMode("grid")}
                        title="Grid view"
                        aria-label="Grid view"
                      >
                        <FaThLarge />
                        <span>Grid</span>
                      </button>
                      <button
                        type="button"
                        className={`ac-view-btn ${
                          viewMode === "list" ? "is-active" : ""
                        }`}
                        onClick={() => setViewMode("list")}
                        title="List view"
                        aria-label="List view"
                      >
                        <FaList />
                        <span>List</span>
                      </button>
                    </div>
                  </div>
                </div>

                {filteredCoordinators.length === 0 ? (
                  <div className="academic-coordinators-empty">
                    <div className="academic-coordinators-empty-icon">
                      <FaSearch />
                    </div>
                    <h3>No Matching Coordinators Found</h3>
                    <p>No coordinator matches &ldquo;{searchText}&rdquo;.</p>
                    <button
                      type="button"
                      className="academic-coordinators-reset-btn"
                      onClick={() => setSearchText("")}
                    >
                      Clear Search
                    </button>
                  </div>
                ) : (
                  <div
                    className={`academic-coordinators-grid ${
                      viewMode === "grid" ? "is-grid-view" : "is-list-view"
                    }`}
                  >
                    {filteredCoordinators.map((coordinator, idx) => {
                      const keyId =
                        coordinator._id || `${coordinator.name}-${idx}`;
                      const showPlaceholder =
                        !coordinator.photo || failedImages[keyId];
                      const respLines = parseResponsibilities(
                        coordinator.responsibilities
                      );

                      return (
                        <article
                          className="academic-coordinator-card"
                          key={keyId}
                        >
                          <div className="academic-coordinator-photo">
                            {showPlaceholder ? (
                              <div className="academic-coordinator-photo-fallback">
                                <span>{getInitials(coordinator.name)}</span>
                              </div>
                            ) : (
                              <img
                                src={coordinator.photo}
                                alt={coordinator.name}
                                onError={() => handleImageError(keyId)}
                              />
                            )}
                            <span className="ac-photo-index">
                              #{String(idx + 1).padStart(2, "0")}
                            </span>
                          </div>

                          <div className="academic-coordinator-content">
                            <div className="academic-coordinator-meta">
                              <span className="academic-coordinator-badge">
                                ACADEMIC COORDINATOR
                              </span>
                              <button
                                type="button"
                                className="ac-expand-btn"
                                onClick={() =>
                                  setSelectedCoordinator({
                                    ...coordinator,
                                    displayIndex: idx + 1,
                                  })
                                }
                                aria-label={`View profile details for ${coordinator.name}`}
                              >
                                <FaExpandAlt />
                                <span>Details</span>
                              </button>
                            </div>

                            <h3>{coordinator.name}</h3>

                            <div className="academic-coordinator-resp-box">
                              <h4>
                                <FaClipboardList /> Key Responsibilities
                              </h4>

                              {respLines.length > 1 ? (
                                <ul className="ac-resp-list">
                                  {respLines.map((line, lineIdx) => (
                                    <li key={lineIdx}>
                                      <FaCheckCircle />
                                      <span>{line}</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : respLines.length === 1 ? (
                                <p>{respLines[0]}</p>
                              ) : (
                                <p className="text-muted">
                                  No responsibilities listed yet.
                                </p>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* Academic Coordination Pillars */}
        <section className="ac-section-card" id="ac-pillars-section">
          <div className="ac-section-head">
            <span className="ac-section-eyebrow">02 • ACADEMIC FRAMEWORK</span>
            <h2>Role of Academic Coordination</h2>
            <p>
              Supporting faculty coordination, timely academic delivery, and
              student progress monitoring across engineering and management
              programs at IMSEC.
            </p>
          </div>

          <div className="ac-pillars-grid">
            {COORDINATION_PILLARS.map((pillar) => (
              <article className="ac-pillar-card" key={pillar.title}>
                <div className="ac-pillar-icon">{pillar.icon}</div>
                <h3>{pillar.title}</h3>
                <p>{pillar.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="ac-cta-banner">
          <div className="ac-cta-copy">
            <span className="ac-cta-badge">IMS ENGINEERING COLLEGE</span>
            <h2>Explore Academic Programs &amp; Schedules</h2>
            <p>
              Review offered undergraduate and postgraduate courses, the
              institutional academic calendar, teaching-learning practices, and
              academic regulations.
            </p>
          </div>

          <div className="ac-cta-actions">
            <Link to="/Academics/courses" className="ac-cta-btn">
              <span>Explore Courses</span>
              <FaArrowRight />
            </Link>
            <Link
              to="/Academics/AcademicCalendar"
              className="ac-cta-btn-outline"
            >
              <span>Academic Calendar</span>
            </Link>
            <Link
              to="/Academics/teaching-learning-process"
              className="ac-cta-btn-outline"
            >
              <span>Teaching-Learning</span>
            </Link>
            <Link
              to="/Academics/RulesRegulations"
              className="ac-cta-btn-outline"
            >
              <span>Rules &amp; Regulations</span>
            </Link>
          </div>
        </section>
      </div>

      {/* Coordinator Profile Modal */}
      <Modal
        show={Boolean(selectedCoordinator)}
        onHide={() => setSelectedCoordinator(null)}
        centered
        size="lg"
        dialogClassName="ac-profile-modal"
      >
        <Modal.Header closeButton className="ac-modal-header">
          <div>
            <span className="ac-modal-eyebrow">
              Academic Coordinator • #
              {String(selectedCoordinator?.displayIndex || 1).padStart(2, "0")}
            </span>
            <Modal.Title className="ac-modal-title">
              {selectedCoordinator?.name}
            </Modal.Title>
          </div>
        </Modal.Header>

        <Modal.Body className="ac-modal-body">
          {selectedCoordinator && (
            <div className="ac-modal-grid">
              <div className="ac-modal-photo">
                {selectedCoordinator.photo &&
                !failedImages[
                  selectedCoordinator._id ||
                    `${selectedCoordinator.name}-${selectedCoordinator.displayIndex - 1}`
                ] ? (
                  <img
                    src={selectedCoordinator.photo}
                    alt={selectedCoordinator.name}
                  />
                ) : (
                  <div className="academic-coordinator-photo-fallback is-large">
                    <span>{getInitials(selectedCoordinator.name)}</span>
                  </div>
                )}
              </div>

              <div className="ac-modal-info">
                <span className="academic-coordinator-badge">
                  ACADEMIC COORDINATOR
                </span>
                <h3>{selectedCoordinator.name}</h3>

                <div className="academic-coordinator-resp-box">
                  <h4>
                    <FaClipboardList /> Responsibilities
                  </h4>
                  {parseResponsibilities(selectedCoordinator.responsibilities)
                    .length > 1 ? (
                    <ul className="ac-resp-list">
                      {parseResponsibilities(
                        selectedCoordinator.responsibilities
                      ).map((line, lineIdx) => (
                        <li key={lineIdx}>
                          <FaCheckCircle />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  ) : selectedCoordinator.responsibilities ? (
                    <p>{selectedCoordinator.responsibilities}</p>
                  ) : (
                    <p className="text-muted">No responsibilities listed yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </main>
  );
};

export default AcademicCoordinators;

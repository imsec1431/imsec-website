import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBookOpen,
  FaCalendarAlt,
  FaChevronUp,
  FaClipboardCheck,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaFilePdf,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";
import { getPublicAcademicCalendars } from "../../services/academicCalendarService";
import "./academics-calender.css";

const SEMESTER_HIGHLIGHTS = [
  {
    icon: <FaBookOpen />,
    title: "Commencement & Registration",
    description:
      "Structured registration windows, academic induction schedules, and class commencement milestones for Odd and Even terms.",
  },
  {
    icon: <FaClipboardCheck />,
    title: "Assessments & Examinations",
    description:
      "Planned internal sessional evaluations, practical submissions, and university end-semester examination windows.",
  },
  {
    icon: <FaCalendarAlt />,
    title: "Events & Academic Reviews",
    description:
      "Scheduled co-curricular weeks, institutional academic audits, faculty reviews, and gazetted holiday observances.",
  },
];

const getAcademicYear = (session) => {
  if (!session) return 0;
  const match = String(session).match(/\d{4}/);
  return match ? Number(match[0]) : 0;
};

const normalizePdfUrl = (url) => {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("http") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
};

const AcademicCalendar = () => {
  const [calendars, setCalendars] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [selectedSession, setSelectedSession] = useState("All");
  const [selectedSemester, setSelectedSemester] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [previewId, setPreviewId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =========================
     FETCH PUBLIC CALENDARS
  ========================= */
  const fetchCalendars = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublicAcademicCalendars();
      setCalendars(response?.data || []);
    } catch (err) {
      console.error("Failed to fetch academic calendars:", err);
      setError(
        err?.response?.data?.message || "Failed to load academic calendars."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCalendars();
  }, [fetchCalendars]);

  /* =========================
     SORT & FILTERS
  ========================= */
  const sortedCalendars = useMemo(() => {
    return [...calendars].sort((a, b) => {
      const yearA = getAcademicYear(a.academicSession);
      const yearB = getAcademicYear(b.academicSession);
      if (yearA !== yearB) return yearB - yearA;

      const semesterA = a.semester === "Even" ? 0 : 1;
      const semesterB = b.semester === "Even" ? 0 : 1;
      if (semesterA !== semesterB) return semesterA - semesterB;

      const orderA = Number(a.order) || 0;
      const orderB = Number(b.order) || 0;
      if (orderA !== orderB) return orderA - orderB;

      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }, [calendars]);

  const sessionOptions = useMemo(() => {
    const unique = Array.from(
      new Set(
        sortedCalendars
          .map((item) => String(item.academicSession || "").trim())
          .filter(Boolean)
      )
    );
    return ["All", ...unique];
  }, [sortedCalendars]);

  const semesterOptions = useMemo(() => {
    const unique = Array.from(
      new Set(
        sortedCalendars
          .map((item) => String(item.semester || "").trim())
          .filter(Boolean)
      )
    );
    return ["All", ...unique];
  }, [sortedCalendars]);

  const semesterCounts = useMemo(() => {
    const counts = { All: sortedCalendars.length };
    for (const item of sortedCalendars) {
      const sem = String(item.semester || "").trim();
      if (sem) counts[sem] = (counts[sem] || 0) + 1;
    }
    return counts;
  }, [sortedCalendars]);

  const sessionCounts = useMemo(() => {
    const counts = { All: sortedCalendars.length };
    for (const item of sortedCalendars) {
      const ses = String(item.academicSession || "").trim();
      if (ses) counts[ses] = (counts[ses] || 0) + 1;
    }
    return counts;
  }, [sortedCalendars]);

  const withPdfCount = useMemo(
    () => sortedCalendars.filter((item) => Boolean(item.pdfUrl)).length,
    [sortedCalendars]
  );

  const filteredCalendars = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    const list = sortedCalendars.filter((item) => {
      const sessionMatch =
        selectedSession === "All" ||
        String(item.academicSession || "").trim() === selectedSession;
      const semesterMatch =
        selectedSemester === "All" ||
        String(item.semester || "").trim() === selectedSemester;
      const searchMatch =
        !query ||
        String(item.calendarName || "")
          .toLowerCase()
          .includes(query) ||
        String(item.academicSession || "")
          .toLowerCase()
          .includes(query) ||
        String(item.semester || "")
          .toLowerCase()
          .includes(query);
      return sessionMatch && semesterMatch && searchMatch;
    });

    if (sortBy === "oldest") {
      return [...list].reverse();
    }

    if (sortBy === "title-asc") {
      return [...list].sort((a, b) =>
        String(a.calendarName || "").localeCompare(String(b.calendarName || ""))
      );
    }

    return list;
  }, [sortedCalendars, selectedSession, selectedSemester, searchText, sortBy]);

  const hasActiveFilters =
    Boolean(searchText.trim()) ||
    selectedSession !== "All" ||
    selectedSemester !== "All";

  const clearFilters = () => {
    setSearchText("");
    setSelectedSession("All");
    setSelectedSemester("All");
  };

  const latestSession = sortedCalendars[0]?.academicSession || "";
  const sessionCount = Math.max(sessionOptions.length - 1, 0);

  /* =========================
     VIEW, PREVIEW & DOWNLOAD
  ========================= */
  const handleViewPdf = (pdfUrl) => {
    const normalized = normalizePdfUrl(pdfUrl);
    if (!normalized) return;
    window.open(normalized, "_blank", "noopener,noreferrer");
  };

  const handleDownloadPdf = (pdfUrl, fileName) => {
    const normalized = normalizePdfUrl(pdfUrl);
    if (!normalized) return;
    const link = document.createElement("a");
    link.href = normalized;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.download = `${fileName || "Academic-Calendar"}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleTogglePreview = (id) => {
    setPreviewId((prev) => (prev === id ? null : id));
  };

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  /* =========================
     LOADING
  ========================= */
  if (loading) {
    return (
      <main className="academic-calendar-page">
        <div className="academic-calendar-loading">
          <Spinner animation="border" role="status" />
          <h3>Loading Academic Calendars</h3>
          <p>Fetching semester schedules and official calendar PDFs...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="academic-calendar-page">
      {/* ================= HERO HEADER (Solid #002147 + 2-Col Snapshot) ================= */}
      <section className="academic-calendar-header">
        <div className="cal-hero-grid">
          <div className="academic-calendar-header-container">
            <span className="academic-calendar-eyebrow">
              ACADEMICS • SCHEDULES &amp; MILESTONES
            </span>

            <h1>Academic Calendar</h1>

            <p className="cal-hero-subtitle">
              Semester Schedules, Assessment Timelines &amp; Academic Terms
            </p>

            <p className="cal-hero-lead">
              Access official Odd and Even semester academic calendars, class
              commencement schedules, continuous internal assessment dates, and
              examination timelines published for IMS Engineering College.
            </p>

            <div className="cal-hero-actions">
              <button
                type="button"
                className="cal-hero-btn is-primary"
                onClick={() => scrollToSection("cal-directory-section")}
              >
                <span>Calendars Archive</span>
                <FaArrowRight />
              </button>
              <button
                type="button"
                className="cal-hero-btn is-secondary"
                onClick={() => scrollToSection("cal-overview-section")}
              >
                <span>Planning Framework</span>
              </button>
              <Link
                to="/Academics/activity-calendar"
                className="cal-hero-btn is-secondary"
              >
                <span>Activity Calendar</span>
              </Link>
              <Link
                to="/Academics/courses"
                className="cal-hero-btn is-secondary"
              >
                <span>Offered Courses</span>
              </Link>
            </div>
          </div>

          <aside
            className="cal-hero-panel"
            aria-label="Academic Calendar Snapshot"
          >
            <div className="cal-hero-panel-head">
              <span>CALENDAR SNAPSHOT</span>
              <span className="cal-hero-panel-pill">OFFICIAL ARCHIVE</span>
            </div>

            <div className="cal-hero-panel-stats">
              <div className="cal-panel-stat">
                <strong>{sortedCalendars.length}</strong>
                <span>Calendars</span>
              </div>
              <div className="cal-panel-stat">
                <strong>{sessionCount}</strong>
                <span>Sessions</span>
              </div>
              <div className="cal-panel-stat">
                <strong>{withPdfCount}</strong>
                <span>PDFs</span>
              </div>
            </div>

            <p className="cal-hero-panel-note">
              {latestSession
                ? `Latest published academic session: ${latestSession}. Preview official semester calendars inline or download PDFs directly.`
                : "Structured Odd and Even semester schedules published for students, faculty, and academic departments across IMSEC."}
            </p>
          </aside>
        </div>
      </section>

      <div className="academic-calendar-container">
        {error ? (
          <div className="academic-calendar-error" role="alert">
            <div className="cal-error-heading">
              <FaExclamationCircle />
              <h3>Unable to load academic calendar</h3>
            </div>
            <p>{error}</p>
            <button
              type="button"
              className="academic-calendar-retry-btn"
              onClick={fetchCalendars}
            >
              <FaSyncAlt />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <section className="cal-section-card" id="cal-directory-section">
            <div className="cal-directory-head">
              <div className="cal-section-head mb-0">
                <span className="cal-section-eyebrow">
                  01 • OFFICIAL ACADEMIC SCHEDULES
                </span>
                <h2>Academic Calendars Archive</h2>
              </div>

              {sortedCalendars.length > 0 && (
                <div className="cal-head-controls">
                  {sortedCalendars.length > 1 && (
                    <label className="cal-sort-control">
                      <span>Sort</span>
                      <select
                        className="cal-sort-select"
                        aria-label="Sort academic calendars"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                      >
                        <option value="default">Latest First</option>
                        <option value="oldest">Earliest First</option>
                        <option value="title-asc">Title: A to Z</option>
                      </select>
                    </label>
                  )}

                  <div className="academic-calendar-count">
                    <FaCalendarAlt />
                    <span>
                      Showing <strong>{filteredCalendars.length}</strong> of{" "}
                      {sortedCalendars.length}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <p className="cal-directory-desc">
              Filter calendars by academic session or semester term, preview
              documents directly inline, or download official PDF copies for
              reference.
            </p>

            {sortedCalendars.length === 0 ? (
              <div className="academic-calendar-empty">
                <div className="academic-calendar-empty-icon">
                  <FaCalendarAlt />
                </div>
                <h3>No academic calendar available.</h3>
                <p>Academic calendar information will be published here.</p>
              </div>
            ) : (
              <>
                {/* SEARCH & FILTER TOOLBAR */}
                <div className="academic-calendar-toolbar">
                  <div className="academic-calendar-search">
                    <FaSearch
                      className="academic-calendar-search-icon"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      placeholder="Search calendar by title, session, or semester..."
                      aria-label="Search Academic Calendars"
                    />
                    {searchText && (
                      <button
                        type="button"
                        className="academic-calendar-clear-btn"
                        onClick={() => setSearchText("")}
                        aria-label="Clear search"
                      >
                        <FaTimes />
                      </button>
                    )}
                  </div>

                  <div className="academic-calendar-filters">
                    {semesterOptions.length > 1 && (
                      <div className="academic-filter-group">
                        <span className="academic-filter-label">Semester:</span>
                        {semesterOptions.map((semester) => (
                          <button
                            key={semester}
                            type="button"
                            className={`academic-filter-pill ${
                              selectedSemester === semester ? "is-active" : ""
                            }`}
                            onClick={() => setSelectedSemester(semester)}
                          >
                            <span>{semester}</span>
                            <span className="cal-pill-count">
                              {semesterCounts[semester] || 0}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {sessionOptions.length > 1 && (
                      <div className="academic-filter-group">
                        <span className="academic-filter-label">Session:</span>
                        {sessionOptions.map((session) => (
                          <button
                            key={session}
                            type="button"
                            className={`academic-filter-pill ${
                              selectedSession === session ? "is-active" : ""
                            }`}
                            onClick={() => setSelectedSession(session)}
                          >
                            <span>{session}</span>
                            <span className="cal-pill-count">
                              {sessionCounts[session] || 0}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {hasActiveFilters && (
                      <button
                        type="button"
                        className="cal-reset-pills-btn"
                        onClick={clearFilters}
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                </div>

                {filteredCalendars.length === 0 ? (
                  <div className="academic-calendar-empty">
                    <div className="academic-calendar-empty-icon">
                      <FaCalendarAlt />
                    </div>
                    <h3>No matching calendars found.</h3>
                    <p>Try clearing your search or selected filters.</p>
                    <button
                      type="button"
                      className="academic-calendar-retry-btn"
                      onClick={clearFilters}
                    >
                      Clear Filters
                    </button>
                  </div>
                ) : (
                  <div className="academic-calendar-list">
                    {filteredCalendars.map((calendar, idx) => {
                      const itemId =
                        calendar._id || `${calendar.calendarName}-${idx}`;
                      const isPreviewOpen = previewId === itemId;
                      const resolvedPdfUrl = normalizePdfUrl(calendar.pdfUrl);

                      return (
                        <article
                          className={`academic-calendar-card ${
                            isPreviewOpen ? "is-preview-open" : ""
                          }`}
                          key={itemId}
                        >
                          <div className="academic-calendar-card-content">
                            <div className="academic-calendar-left">
                              <div
                                className="academic-calendar-card-icon"
                                aria-hidden="true"
                              >
                                <FaFilePdf />
                              </div>

                              <div className="academic-calendar-info">
                                <div className="academic-calendar-title-row">
                                  <h3>
                                    {calendar.calendarName ||
                                      "Academic Calendar"}
                                  </h3>

                                  {calendar.semester && (
                                    <span
                                      className={`academic-semester-badge ${calendar.semester.toLowerCase()}`}
                                    >
                                      {calendar.semester} Semester
                                    </span>
                                  )}
                                </div>

                                <div className="academic-calendar-session">
                                  <FaCalendarAlt aria-hidden="true" />
                                  <span className="session-label">
                                    Academic Session:
                                  </span>
                                  <span className="session-value">
                                    {calendar.academicSession || "—"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="academic-calendar-actions">
                              {resolvedPdfUrl && (
                                <button
                                  type="button"
                                  className={`academic-calendar-preview-btn ${
                                    isPreviewOpen ? "is-open" : ""
                                  }`}
                                  onClick={() => handleTogglePreview(itemId)}
                                  aria-expanded={isPreviewOpen}
                                >
                                  {isPreviewOpen ? (
                                    <>
                                      <FaChevronUp />
                                      <span>Hide Preview</span>
                                    </>
                                  ) : (
                                    <>
                                      <FaEye />
                                      <span>Preview PDF</span>
                                    </>
                                  )}
                                </button>
                              )}

                              <button
                                type="button"
                                className="academic-calendar-pdf-button"
                                onClick={() => handleViewPdf(calendar.pdfUrl)}
                                disabled={!resolvedPdfUrl}
                              >
                                <FaExternalLinkAlt />
                                <span>Open PDF</span>
                              </button>

                              <button
                                type="button"
                                className="academic-calendar-download-btn"
                                onClick={() =>
                                  handleDownloadPdf(
                                    calendar.pdfUrl,
                                    calendar.calendarName
                                  )
                                }
                                disabled={!resolvedPdfUrl}
                                aria-label={`Download ${calendar.calendarName || "Academic Calendar"} PDF`}
                              >
                                <FaDownload />
                              </button>
                            </div>
                          </div>

                          {isPreviewOpen && resolvedPdfUrl && (
                            <div className="academic-calendar-preview-frame">
                              <iframe
                                src={resolvedPdfUrl}
                                title={
                                  calendar.calendarName ||
                                  "Academic Calendar PDF"
                                }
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
        )}

        {/* ================= SEMESTER PLANNING HIGHLIGHTS ================= */}
        <section className="cal-section-card" id="cal-overview-section">
          <div className="cal-section-head">
            <span className="cal-section-eyebrow">
              02 • SEMESTER PLANNING FRAMEWORK
            </span>
            <h2>Key Academic Milestones Covered</h2>
            <p>
              Each published academic calendar synchronizes instructional
              weeks, internal assessment windows, and institutional activities
              in alignment with university guidelines.
            </p>
          </div>

          <div className="cal-highlights-grid">
            {SEMESTER_HIGHLIGHTS.map((item) => (
              <article className="cal-highlight-card" key={item.title}>
                <div className="cal-highlight-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ================= BOTTOM CTA BANNER ================= */}
        <section className="cal-cta-banner">
          <div className="cal-cta-copy">
            <span className="cal-cta-badge">IMS ENGINEERING COLLEGE</span>
            <h2>Explore Related Academic Resources</h2>
            <p>
              Browse departmental event schedules, connect with academic
              coordinators, or review undergraduate and postgraduate programs and
              institutional regulations.
            </p>
          </div>

          <div className="cal-cta-actions">
            <Link to="/Academics/activity-calendar" className="cal-cta-btn">
              <span>Activity Calendar</span>
              <FaArrowRight />
            </Link>
            <Link
              to="/Academics/AcademicCoordinators"
              className="cal-cta-btn-outline"
            >
              <span>Academic Coordinators</span>
            </Link>
            <Link to="/Academics/courses" className="cal-cta-btn-outline">
              <span>Explore Courses</span>
            </Link>
            <Link
              to="/Academics/RulesRegulations"
              className="cal-cta-btn-outline"
            >
              <span>Rules &amp; Regulations</span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
};

export default AcademicCalendar;

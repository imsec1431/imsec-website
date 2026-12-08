import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaCalendarAlt,
  FaChevronUp,
  FaDownload,
  FaExclamationCircle,
  FaEye,
  FaFilePdf,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaUsers,
} from "react-icons/fa";
import { FaArrowUpRightFromSquare, FaCalendarDays } from "react-icons/fa6";

import { getPublicActivityCalendars } from "../../services/activityCalendarService";

import "./ActivityCalendar.css";

const ACTIVITY_HIGHLIGHTS = [
  {
    icon: <FaAward />,
    title: "Technical Symposia & Workshops",
    description:
      "Scheduled hackathons, coding competitions, departmental workshops, and technical seminars enhancing hands-on skills.",
  },
  {
    icon: <FaUsers />,
    title: "Clubs, Sports & Cultural Fests",
    description:
      "Balanced co-curricular engagement through student society events, annual cultural festivals, and sports meets.",
  },
  {
    icon: <FaCalendarAlt />,
    title: "Departmental & NSS Initiatives",
    description:
      "Coordinated industry guest lectures, outreach drives, orientation programs, and institutional awareness weeks.",
  },
];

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

const sortCalendars = (data) => {
  return [...data].sort((a, b) => {
    const yearA =
      parseInt(String(a.academicSession || "").match(/\d{4}/)?.[0], 10) || 0;
    const yearB =
      parseInt(String(b.academicSession || "").match(/\d{4}/)?.[0], 10) || 0;

    if (yearA !== yearB) {
      return yearB - yearA;
    }

    const semesterOrder = { even: 1, odd: 2 };
    const semesterAOrder =
      semesterOrder[String(a.semester || "").toLowerCase()] || 99;
    const semesterBOrder =
      semesterOrder[String(b.semester || "").toLowerCase()] || 99;

    if (semesterAOrder !== semesterBOrder) {
      return semesterAOrder - semesterBOrder;
    }

    const orderA = Number(a.order) || 0;
    const orderB = Number(b.order) || 0;
    if (orderA !== orderB) {
      return orderA - orderB;
    }

    const dateA = new Date(a.createdAt || 0).getTime();
    const dateB = new Date(b.createdAt || 0).getTime();
    return dateB - dateA;
  });
};

const ActivityCalendar = () => {
  const [calendars, setCalendars] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [selectedSession, setSelectedSession] = useState("All");
  const [selectedSemester, setSelectedSemester] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [previewId, setPreviewId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =====================================================
     LOAD PUBLIC ACTIVITY CALENDARS
  ===================================================== */
  const loadCalendars = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublicActivityCalendars();
      const data = Array.isArray(response) ? response : response?.data || [];
      setCalendars(sortCalendars(data));
    } catch (err) {
      console.error("Error loading activity calendars:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load activity calendars."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCalendars();
  }, [loadCalendars]);

  /* =====================================================
     FILTERS & COUNTS
  ===================================================== */
  const sessionOptions = useMemo(() => {
    const unique = Array.from(
      new Set(
        calendars
          .map((item) => String(item.academicSession || "").trim())
          .filter(Boolean)
      )
    );
    return ["All", ...unique];
  }, [calendars]);

  const semesterOptions = useMemo(() => {
    const unique = Array.from(
      new Set(
        calendars
          .map((item) => String(item.semester || "").trim())
          .filter(Boolean)
      )
    );
    return ["All", ...unique];
  }, [calendars]);

  const semesterCounts = useMemo(() => {
    const counts = { All: calendars.length };
    for (const item of calendars) {
      const sem = String(item.semester || "").trim();
      if (sem) counts[sem] = (counts[sem] || 0) + 1;
    }
    return counts;
  }, [calendars]);

  const sessionCounts = useMemo(() => {
    const counts = { All: calendars.length };
    for (const item of calendars) {
      const ses = String(item.academicSession || "").trim();
      if (ses) counts[ses] = (counts[ses] || 0) + 1;
    }
    return counts;
  }, [calendars]);

  const withPdfCount = useMemo(
    () => calendars.filter((item) => Boolean(item.pdfUrl)).length,
    [calendars]
  );

  const filteredCalendars = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    const list = calendars.filter((item) => {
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
  }, [calendars, searchText, selectedSession, selectedSemester, sortBy]);

  const hasActiveFilters =
    Boolean(searchText.trim()) ||
    selectedSession !== "All" ||
    selectedSemester !== "All";

  const clearFilters = () => {
    setSearchText("");
    setSelectedSession("All");
    setSelectedSemester("All");
  };

  const latestSession = calendars[0]?.academicSession || "";
  const sessionCount = Math.max(sessionOptions.length - 1, 0);

  /* =====================================================
     VIEW, PREVIEW & DOWNLOAD PDF
  ===================================================== */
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
    link.download = `${fileName || "Activity-Calendar"}.pdf`;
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

  /* =====================================================
     LOADING
  ===================================================== */
  if (loading) {
    return (
      <main className="pub-activity-calendar-page">
        <div className="pub-activity-calendar-loading">
          <Spinner animation="border" role="status" />
          <h3>Loading Activity Calendars</h3>
          <p>Fetching semester event schedules and student activity PDFs...</p>
        </div>
      </main>
    );
  }

  /* =====================================================
     PAGE
  ===================================================== */
  return (
    <main className="pub-activity-calendar-page">
      {/* ================= HERO HEADER (Solid #002147 + 2-Col Snapshot) ================= */}
      <section className="pub-activity-calendar-header">
        <div className="act-hero-grid">
          <div className="pub-activity-calendar-header-container">
            <span className="pub-activity-calendar-eyebrow">
              ACADEMICS • CO-CURRICULAR SCHEDULES
            </span>

            <h1>Activity Calendar</h1>

            <p className="act-hero-subtitle">
              Student Activities, Workshops, Cultural Fests &amp; Club Events
            </p>

            <p className="act-hero-lead">
              Explore semester-wise academic activity calendars featuring
              technical workshops, club events, cultural celebrations, and
              student engagement initiatives at IMS Engineering College.
            </p>

            <div className="act-hero-actions">
              <button
                type="button"
                className="act-hero-btn is-primary"
                onClick={() => scrollToSection("act-directory-section")}
              >
                <span>Activity Calendars</span>
                <FaArrowRight />
              </button>
              <button
                type="button"
                className="act-hero-btn is-secondary"
                onClick={() => scrollToSection("act-highlights-section")}
              >
                <span>Activity Tracks</span>
              </button>
              <Link
                to="/Academics/AcademicCalendar"
                className="act-hero-btn is-secondary"
              >
                <span>Academic Calendar</span>
              </Link>
              <Link
                to="/Academics/courses"
                className="act-hero-btn is-secondary"
              >
                <span>Offered Courses</span>
              </Link>
            </div>
          </div>

          <aside
            className="act-hero-panel"
            aria-label="Activity Calendar Snapshot"
          >
            <div className="act-hero-panel-head">
              <span>ACTIVITY SNAPSHOT</span>
              <span className="act-hero-panel-pill">CAMPUS EVENTS</span>
            </div>

            <div className="act-hero-panel-stats">
              <div className="act-panel-stat">
                <strong>{calendars.length}</strong>
                <span>Calendars</span>
              </div>
              <div className="act-panel-stat">
                <strong>{sessionCount}</strong>
                <span>Sessions</span>
              </div>
              <div className="act-panel-stat">
                <strong>{withPdfCount}</strong>
                <span>PDFs</span>
              </div>
            </div>

            <p className="act-hero-panel-note">
              {latestSession
                ? `Latest published activity session: ${latestSession}. Preview semester activity schedules inline or download official PDF copies.`
                : "Coordinated technical, cultural, and co-curricular schedules enriching campus life alongside academic instruction across IMSEC."}
            </p>
          </aside>
        </div>
      </section>

      <div className="pub-activity-calendar-container">
        {error ? (
          <div className="pub-activity-calendar-alert error" role="alert">
            <div className="act-error-text">
              <FaExclamationCircle />
              <span>{error}</span>
            </div>
            <button
              type="button"
              className="pub-activity-retry-btn"
              onClick={loadCalendars}
            >
              <FaSyncAlt />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <section className="act-section-card" id="act-directory-section">
            <div className="act-directory-head">
              <div className="act-section-head mb-0">
                <span className="act-section-eyebrow">
                  01 • SEMESTER EVENT SCHEDULES
                </span>
                <h2>Activity Calendars Archive</h2>
              </div>

              {calendars.length > 0 && (
                <div className="act-head-controls">
                  {calendars.length > 1 && (
                    <label className="act-sort-control">
                      <span>Sort</span>
                      <select
                        className="act-sort-select"
                        aria-label="Sort activity calendars"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                      >
                        <option value="default">Latest First</option>
                        <option value="oldest">Earliest First</option>
                        <option value="title-asc">Title: A to Z</option>
                      </select>
                    </label>
                  )}

                  <div className="pub-activity-count">
                    <FaCalendarDays />
                    <span>
                      Showing <strong>{filteredCalendars.length}</strong> of{" "}
                      {calendars.length}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <p className="act-directory-desc">
              Filter co-curricular activity calendars by academic session or
              semester term, preview event schedules inline, or download PDFs.
            </p>

            {calendars.length === 0 ? (
              <div className="pub-activity-calendar-empty">
                <div className="pub-activity-empty-icon">
                  <FaCalendarDays />
                </div>
                <h3>No Activity Calendar Available</h3>
                <p>Activity calendars will appear here when published.</p>
              </div>
            ) : (
              <>
                <div className="pub-activity-toolbar">
                  <div className="pub-activity-search">
                    <FaSearch
                      className="pub-activity-search-icon"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      placeholder="Search activity calendar by title, session, or semester..."
                      aria-label="Search Activity Calendars"
                    />
                    {searchText && (
                      <button
                        type="button"
                        className="pub-activity-clear-btn"
                        onClick={() => setSearchText("")}
                        aria-label="Clear search"
                      >
                        <FaTimes />
                      </button>
                    )}
                  </div>

                  <div className="pub-activity-filters">
                    {semesterOptions.length > 1 && (
                      <div className="pub-activity-filter-group">
                        <span className="pub-activity-filter-label">
                          Semester:
                        </span>
                        {semesterOptions.map((semester) => (
                          <button
                            key={semester}
                            type="button"
                            className={`pub-activity-filter-pill ${
                              selectedSemester === semester ? "is-active" : ""
                            }`}
                            onClick={() => setSelectedSemester(semester)}
                          >
                            <span>{semester}</span>
                            <span className="act-pill-count">
                              {semesterCounts[semester] || 0}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {sessionOptions.length > 1 && (
                      <div className="pub-activity-filter-group">
                        <span className="pub-activity-filter-label">
                          Session:
                        </span>
                        {sessionOptions.map((session) => (
                          <button
                            key={session}
                            type="button"
                            className={`pub-activity-filter-pill ${
                              selectedSession === session ? "is-active" : ""
                            }`}
                            onClick={() => setSelectedSession(session)}
                          >
                            <span>{session}</span>
                            <span className="act-pill-count">
                              {sessionCounts[session] || 0}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {hasActiveFilters && (
                      <button
                        type="button"
                        className="act-reset-pills-btn"
                        onClick={clearFilters}
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                </div>

                {filteredCalendars.length === 0 ? (
                  <div className="pub-activity-calendar-empty">
                    <div className="pub-activity-empty-icon">
                      <FaCalendarDays />
                    </div>
                    <h3>No Matching Calendars Found</h3>
                    <p>Try clearing your search or selected filters.</p>
                    <button
                      type="button"
                      className="pub-activity-retry-btn"
                      onClick={clearFilters}
                    >
                      Clear Filters
                    </button>
                  </div>
                ) : (
                  <div className="pub-activity-calendar-list">
                    {filteredCalendars.map((calendar, idx) => {
                      const itemId =
                        calendar._id || `${calendar.calendarName}-${idx}`;
                      const isPreviewOpen = previewId === itemId;
                      const resolvedPdfUrl = normalizePdfUrl(calendar.pdfUrl);

                      return (
                        <article
                          className={`pub-activity-calendar-card ${
                            isPreviewOpen ? "is-preview-open" : ""
                          }`}
                          key={itemId}
                        >
                          {/* CARD HEADER */}
                          <div className="pub-activity-calendar-card-header">
                            <div className="pub-activity-calendar-session">
                              <div
                                className="pub-activity-session-icon"
                                aria-hidden="true"
                              >
                                <FaCalendarDays />
                              </div>

                              <div>
                                <span>Academic Session</span>
                                <strong>{calendar.academicSession || "—"}</strong>
                              </div>
                            </div>

                            {calendar.semester && (
                              <span
                                className={`pub-activity-calendar-semester ${
                                  String(calendar.semester).toLowerCase() ===
                                  "even"
                                    ? "even"
                                    : "odd"
                                }`}
                              >
                                {calendar.semester} Semester
                              </span>
                            )}
                          </div>

                          {/* CARD CONTENT */}
                          <div className="pub-activity-calendar-card-content">
                            <div className="pub-activity-title-wrap">
                              <FaFilePdf aria-hidden="true" />
                              <h3>{calendar.calendarName}</h3>
                            </div>

                            {resolvedPdfUrl && (
                              <div className="pub-activity-actions">
                                <button
                                  type="button"
                                  className={`pub-activity-preview-btn ${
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

                                <button
                                  type="button"
                                  className="pub-activity-calendar-pdf-btn"
                                  onClick={() => handleViewPdf(calendar.pdfUrl)}
                                >
                                  <span>Open PDF</span>
                                  <FaArrowUpRightFromSquare />
                                </button>

                                <button
                                  type="button"
                                  className="pub-activity-download-btn"
                                  onClick={() =>
                                    handleDownloadPdf(
                                      calendar.pdfUrl,
                                      calendar.calendarName
                                    )
                                  }
                                  aria-label={`Download ${calendar.calendarName || "Activity Calendar"} PDF`}
                                >
                                  <FaDownload />
                                </button>
                              </div>
                            )}
                          </div>

                          {isPreviewOpen && resolvedPdfUrl && (
                            <div className="pub-activity-preview-frame">
                              <iframe
                                src={resolvedPdfUrl}
                                title={
                                  calendar.calendarName ||
                                  "Activity Calendar PDF"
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

        {/* ================= ACTIVITY TRACKS ================= */}
        <section className="act-section-card" id="act-highlights-section">
          <div className="act-section-head">
            <span className="act-section-eyebrow">
              02 • CO-CURRICULAR FRAMEWORK
            </span>
            <h2>Campus Engagement &amp; Activity Tracks</h2>
            <p>
              Activity calendars coordinate diverse technical, cultural, and
              community outreach programs to nurture holistic student development
              alongside classroom learning.
            </p>
          </div>

          <div className="act-highlights-grid">
            {ACTIVITY_HIGHLIGHTS.map((item) => (
              <article className="act-highlight-card" key={item.title}>
                <div className="act-highlight-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ================= BOTTOM CTA BANNER ================= */}
        <section className="act-cta-banner">
          <div className="act-cta-copy">
            <span className="act-cta-badge">IMS ENGINEERING COLLEGE</span>
            <h2>Explore Academic Schedules &amp; Campus Governance</h2>
            <p>
              View semester academic calendars, connect with departmental
              academic coordinators, or review offered courses and institutional
              regulations.
            </p>
          </div>

          <div className="act-cta-actions">
            <Link to="/Academics/AcademicCalendar" className="act-cta-btn">
              <span>Academic Calendar</span>
              <FaArrowRight />
            </Link>
            <Link
              to="/Academics/AcademicCoordinators"
              className="act-cta-btn-outline"
            >
              <span>Academic Coordinators</span>
            </Link>
            <Link to="/Academics/courses" className="act-cta-btn-outline">
              <span>Explore Courses</span>
            </Link>
            <Link
              to="/Academics/RulesRegulations"
              className="act-cta-btn-outline"
            >
              <span>Rules &amp; Regulations</span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
};

export default ActivityCalendar;

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Spinner } from "react-bootstrap";
import {
  FaCalendarAlt,
  FaChevronUp,
  FaDownload,
  FaExternalLinkAlt,
  FaEye,
  FaFilePdf,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";
import { getPublicAcademicCalendars } from "../../services/academicCalendarService";
import "./academics-calender.css";

const getAcademicYear = (session) => {
  if (!session) return 0;
  const match = String(session).match(/\d{4}/);
  return match ? Number(match[0]) : 0;
};

const AcademicCalendar = () => {
  const [calendars, setCalendars] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [selectedSession, setSelectedSession] = useState("All");
  const [selectedSemester, setSelectedSemester] = useState("All");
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
        err?.response?.data?.message || "Failed to load academic calendars.",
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
          .filter(Boolean),
      ),
    );
    return ["All", ...unique];
  }, [sortedCalendars]);

  const semesterOptions = useMemo(() => {
    const unique = Array.from(
      new Set(
        sortedCalendars
          .map((item) => String(item.semester || "").trim())
          .filter(Boolean),
      ),
    );
    return ["All", ...unique];
  }, [sortedCalendars]);

  const filteredCalendars = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return sortedCalendars.filter((item) => {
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
  }, [sortedCalendars, selectedSession, selectedSemester, searchText]);

  const latestSession = sortedCalendars[0]?.academicSession || "";

  /* =========================
     VIEW, PREVIEW & DOWNLOAD
  ========================= */

  const handleViewPdf = (pdfUrl) => {
    if (!pdfUrl) return;
    window.open(pdfUrl, "_blank", "noopener,noreferrer");
  };

  const handleDownloadPdf = (pdfUrl, fileName) => {
    if (!pdfUrl) return;
    const link = document.createElement("a");
    link.href = pdfUrl;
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

  /* =========================
     LOADING
  ========================= */

  if (loading) {
    return (
      <div className="academic-calendar-page">
        <div className="academic-calendar-loading">
          <Spinner animation="border" />
          <p>Loading Academic Calendars...</p>
        </div>
      </div>
    );
  }

  /* =========================
     ERROR
  ========================= */

  if (error) {
    return (
      <div className="academic-calendar-page">
        <div className="academic-calendar-container">
          <div className="academic-calendar-error">
            <h3>Unable to load academic calendar</h3>
            <p>{error}</p>
            <button
              type="button"
              className="academic-calendar-retry-btn"
              onClick={fetchCalendars}
            >
              <FaSyncAlt /> Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="academic-calendar-page">
      {/* HERO HEADER */}
      <section className="academic-calendar-header">
        <div className="academic-calendar-header-container text-center">
          <span className="academic-calendar-eyebrow">ACADEMICS</span>

          <h1 className="text-center">Academic Calendar</h1>

          <p className="text-center">
            Academic calendars and semester schedules for students, faculty, and
            staff.
          </p>

          {sortedCalendars.length > 0 && (
            <div className="academic-calendar-hero-meta">
              <span>
                <strong>{sortedCalendars.length}</strong>{" "}
                {sortedCalendars.length === 1 ? "Calendar" : "Calendars"}{" "}
                Published
              </span>
              {latestSession && (
                <span>
                  Latest Session: <strong>{latestSession}</strong>
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      <div className="academic-calendar-container">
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
                  placeholder="Search calendar by title, session or semester..."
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
                        {semester}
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
                        {session}
                      </button>
                    ))}
                  </div>
                )}

                <div className="academic-calendar-count">
                  <strong>{filteredCalendars.length}</strong>
                  <span>
                    {filteredCalendars.length === 1 ? "Calendar" : "Calendars"}
                  </span>
                </div>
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
                  onClick={() => {
                    setSearchText("");
                    setSelectedSession("All");
                    setSelectedSemester("All");
                  }}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="academic-calendar-list">
                {filteredCalendars.map((calendar, idx) => {
                  const itemId = calendar._id || `${calendar.calendarName}-${idx}`;
                  const isPreviewOpen = previewId === itemId;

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
                              <h2>
                                {calendar.calendarName || "Academic Calendar"}
                              </h2>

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
                          {calendar.pdfUrl && (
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
                                  <FaChevronUp /> Hide Preview
                                </>
                              ) : (
                                <>
                                  <FaEye /> Preview PDF
                                </>
                              )}
                            </button>
                          )}

                          <button
                            type="button"
                            className="academic-calendar-pdf-button"
                            onClick={() => handleViewPdf(calendar.pdfUrl)}
                            disabled={!calendar.pdfUrl}
                          >
                            <FaExternalLinkAlt /> Open PDF
                          </button>

                          <button
                            type="button"
                            className="academic-calendar-download-btn"
                            onClick={() =>
                              handleDownloadPdf(
                                calendar.pdfUrl,
                                calendar.calendarName,
                              )
                            }
                            disabled={!calendar.pdfUrl}
                            aria-label={`Download ${calendar.calendarName || "Academic Calendar"} PDF`}
                          >
                            <FaDownload />
                          </button>
                        </div>
                      </div>

                      {isPreviewOpen && calendar.pdfUrl && (
                        <div className="academic-calendar-preview-frame">
                          <iframe
                            src={calendar.pdfUrl}
                            title={
                              calendar.calendarName || "Academic Calendar PDF"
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
      </div>
    </div>
  );
};

export default AcademicCalendar;

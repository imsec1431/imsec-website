import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Spinner } from "react-bootstrap";
import {
  FaChevronUp,
  FaDownload,
  FaEye,
  FaFilePdf,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";
import { FaArrowUpRightFromSquare, FaCalendarDays } from "react-icons/fa6";

import { getPublicActivityCalendars } from "../../services/activityCalendarService";

import "./ActivityCalendar.css";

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
          "Failed to load activity calendars.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCalendars();
  }, [loadCalendars]);

  /* =====================================================
     FILTERS
  ===================================================== */

  const sessionOptions = useMemo(() => {
    const unique = Array.from(
      new Set(
        calendars
          .map((item) => String(item.academicSession || "").trim())
          .filter(Boolean),
      ),
    );
    return ["All", ...unique];
  }, [calendars]);

  const semesterOptions = useMemo(() => {
    const unique = Array.from(
      new Set(
        calendars
          .map((item) => String(item.semester || "").trim())
          .filter(Boolean),
      ),
    );
    return ["All", ...unique];
  }, [calendars]);

  const filteredCalendars = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return calendars.filter((item) => {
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
  }, [calendars, searchText, selectedSession, selectedSemester]);

  const latestSession = calendars[0]?.academicSession || "";

  /* =====================================================
     VIEW, PREVIEW & DOWNLOAD PDF
  ===================================================== */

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
    link.download = `${fileName || "Activity-Calendar"}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleTogglePreview = (id) => {
    setPreviewId((prev) => (prev === id ? null : id));
  };

  /* =====================================================
     LOADING
  ===================================================== */

  if (loading) {
    return (
      <div className="pub-activity-calendar-page">
        <div className="pub-activity-calendar-loading">
          <Spinner animation="border" />
          <p>Loading Activity Calendars...</p>
        </div>
      </div>
    );
  }

  /* =====================================================
     PAGE
  ===================================================== */

  return (
    <div className="pub-activity-calendar-page">
      {/* HEADER */}
      <section className="pub-activity-calendar-header">
        <div className="pub-activity-calendar-header-container text-center">
          <span className="pub-activity-calendar-eyebrow">ACADEMICS</span>

          <h1 className="text-center">Activity Calendar</h1>

          <p className="text-center">
            Academic activity calendars and semester schedules across sessions.
          </p>

          {calendars.length > 0 && (
            <div className="pub-activity-hero-meta">
              <span>
                <strong>{calendars.length}</strong>{" "}
                {calendars.length === 1 ? "Calendar" : "Calendars"} Published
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

      <div className="pub-activity-calendar-container">
        {/* ERROR */}
        {error && (
          <div className="pub-activity-calendar-alert error">
            <span>{error}</span>
            <button
              type="button"
              className="pub-activity-retry-btn"
              onClick={loadCalendars}
            >
              <FaSyncAlt /> Retry
            </button>
          </div>
        )}

        {/* EMPTY */}
        {!error && calendars.length === 0 && (
          <div className="pub-activity-calendar-empty">
            <div className="pub-activity-empty-icon">
              <FaCalendarDays />
            </div>

            <h3>No Activity Calendar Available</h3>

            <p>Activity calendars will appear here when published.</p>
          </div>
        )}

        {/* TOOLBAR & CALENDARS */}
        {calendars.length > 0 && (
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
                  placeholder="Search activity calendar by title, session or semester..."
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
                    <span className="pub-activity-filter-label">Semester:</span>
                    {semesterOptions.map((semester) => (
                      <button
                        key={semester}
                        type="button"
                        className={`pub-activity-filter-pill ${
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
                  <div className="pub-activity-filter-group">
                    <span className="pub-activity-filter-label">Session:</span>
                    {sessionOptions.map((session) => (
                      <button
                        key={session}
                        type="button"
                        className={`pub-activity-filter-pill ${
                          selectedSession === session ? "is-active" : ""
                        }`}
                        onClick={() => setSelectedSession(session)}
                      >
                        {session}
                      </button>
                    ))}
                  </div>
                )}

                <div className="pub-activity-count">
                  <strong>{filteredCalendars.length}</strong>
                  <span>
                    {filteredCalendars.length === 1 ? "Calendar" : "Calendars"}
                  </span>
                </div>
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
              <div className="pub-activity-calendar-list">
                {filteredCalendars.map((calendar, idx) => {
                  const itemId =
                    calendar._id || `${calendar.calendarName}-${idx}`;
                  const isPreviewOpen = previewId === itemId;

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
                            <h2>{calendar.academicSession}</h2>
                          </div>
                        </div>

                        {calendar.semester && (
                          <span
                            className={`pub-activity-calendar-semester ${
                              String(calendar.semester).toLowerCase() === "even"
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

                        {calendar.pdfUrl && (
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
                                  <FaChevronUp /> Hide Preview
                                </>
                              ) : (
                                <>
                                  <FaEye /> Preview PDF
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              className="pub-activity-calendar-pdf-btn"
                              onClick={() => handleViewPdf(calendar.pdfUrl)}
                            >
                              Open PDF <FaArrowUpRightFromSquare />
                            </button>

                            <button
                              type="button"
                              className="pub-activity-download-btn"
                              onClick={() =>
                                handleDownloadPdf(
                                  calendar.pdfUrl,
                                  calendar.calendarName,
                                )
                              }
                              aria-label={`Download ${calendar.calendarName || "Activity Calendar"} PDF`}
                            >
                              <FaDownload />
                            </button>
                          </div>
                        )}
                      </div>

                      {isPreviewOpen && calendar.pdfUrl && (
                        <div className="pub-activity-preview-frame">
                          <iframe
                            src={calendar.pdfUrl}
                            title={calendar.calendarName || "Activity Calendar PDF"}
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

export default ActivityCalendar;

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Form, Pagination, Row, Spinner } from "react-bootstrap";
import {
  FaBell,
  FaBullhorn,
  FaCalendarAlt,
  FaCheckCircle,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaFilePdf,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";
import { fetchPlacementNotices } from "../../services/placementNoticeService";
import "./PlacementNotices.css";

const CATEGORY_LABELS = {
  placement: "Placement",
  internship: "Internship",
  training: "Training",
  drive: "Campus Drive",
  general: "General",
  other: "Other",
};

const getCategoryLabel = (category) =>
  CATEGORY_LABELS[category] || "Placement";

const formatDate = (date) => {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const isRecentNotice = (date) => {
  if (!date) return false;
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return false;
  const diffDays = (Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= 14;
};

const normalizeUrl = (url) => {
  if (!url) return "";
  return url.startsWith("http") ? url : `https://${url}`;
};

const PlacementNotices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const loadNotices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await fetchPlacementNotices();
      setNotices(Array.isArray(result?.data) ? result.data : []);
    } catch (err) {
      console.error("Public Placement Notices:", err);
      setError(
        err?.message || "Unable to load placement notices right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotices();
  }, [loadNotices]);

  const sortedNotices = useMemo(() => {
    return [...notices]
      .filter((item) => item?.isPublished !== false)
      .sort((a, b) => {
        if ((a.order || 0) !== (b.order || 0)) {
          return (a.order || 0) - (b.order || 0);
        }
        const dateA = a.noticeDate ? new Date(a.noticeDate).getTime() : 0;
        const dateB = b.noticeDate ? new Date(b.noticeDate).getTime() : 0;
        return dateB - dateA;
      });
  }, [notices]);

  const attachmentCount = useMemo(
    () => sortedNotices.filter((n) => Boolean(n.documentLink)).length,
    [sortedNotices]
  );

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const n of sortedNotices) {
      const cat = (n.category || "placement").toLowerCase();
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return [
      { key: "All", label: "All Notices", count: sortedNotices.length },
      ...Object.keys(counts).map((key) => ({
        key,
        label: getCategoryLabel(key),
        count: counts[key],
      })),
    ];
  }, [sortedNotices]);

  const filteredNotices = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sortedNotices.filter((notice) => {
      const cat = (notice.category || "placement").toLowerCase();
      const matchesCat = categoryFilter === "All" || cat === categoryFilter;
      const matchesQuery =
        !query ||
        [
          notice.title,
          notice.description,
          getCategoryLabel(cat),
          notice.documentLabel,
          formatDate(notice.noticeDate),
        ]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(query));

      return matchesCat && matchesQuery;
    });
  }, [sortedNotices, search, categoryFilter]);

  const totalPages = Math.ceil(filteredNotices.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentNotices = filteredNotices.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const hasActiveFilters =
    Boolean(search.trim()) || categoryFilter !== "All";

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("All");
    setCurrentPage(1);
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    const listEl = document.getElementById("notices-board-view");
    if (listEl) {
      listEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (loading) {
    return (
      <main className="placement-notices-page">
        <div className="placement-notices-status">
          <Spinner animation="border" role="status" />
          <h2>Loading Placement Notices...</h2>
          <p>Fetching the latest CDC circulars and campus drive schedules.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="placement-notices-page">
      {/* ================= Hero Banner (90% Width, Centered, Simple Solid Navy) ================= */}
      <section className="placement-notices-hero">
        <div className="placement-notices-hero-content">
          <span className="notices-hero-eyebrow">
            CDC ANNOUNCEMENTS &amp; CIRCULARS
          </span>
          <h1>Placement Notices</h1>
          <p>
            Stay updated with the latest campus placement drives, interview
            schedules, training notifications, and official CDC announcements.
          </p>

          <div className="notices-hero-meta">
            <span>
              <FaBullhorn />
              <strong>{sortedNotices.length}</strong>{" "}
              {sortedNotices.length === 1 ? "Active Notice" : "Active Notices"}
            </span>
            <span>
              <FaFilePdf />
              <strong>{attachmentCount}</strong> Circular Attachments
            </span>
            <span>
              <FaBell />
              Campus Drives &amp; Schedules
            </span>
          </div>
        </div>
      </section>

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="placement-notices-content">
        <div className="placement-notices-container">
          {error && (
            <div className="notices-error-banner">
              <div className="notices-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="notices-retry-btn"
                onClick={loadNotices}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* ================= Overview Strip ================= */}
          <section className="notices-section">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="notices-section-eyebrow">
                  CORPORATE DEVELOPMENT CELL
                </span>
                <h2>Placement Circulars &amp; Drive Updates</h2>
                <p>
                  Official recruitment schedules, eligibility circulars,
                  shortlisting rosters, and internship notifications issued by
                  IMS Engineering College&apos;s Corporate Development Cell are
                  published chronologically below.
                </p>
                <div className="notices-intro-chips">
                  <span>
                    <FaCheckCircle /> Campus Drive Alerts
                  </span>
                  <span>
                    <FaCheckCircle /> Internship Circulars
                  </span>
                  <span>
                    <FaCheckCircle /> Pre-Placement Schedules
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="notices-highlight-box">
                  <div className="notices-highlight-icon">
                    <FaBell />
                  </div>
                  <h3>Stay Drive-Ready</h3>
                  <p>
                    Check notice attachments regularly for registration
                    deadlines, venue schedules, and document verification lists.
                  </p>
                </div>
              </Col>
            </Row>
          </section>

          {/* ================= Notices Noticeboard Section ================= */}
          <section className="notices-section" id="notices-board-view">
            <div className="notices-board-head">
              <div>
                <span className="notices-section-eyebrow">NOTICE BOARD</span>
                <h2>Latest Placement Notices</h2>
                <p>
                  Search circulars or filter by placement, internship, training,
                  or campus drive announcements.
                </p>
              </div>

              <div className="notices-count-chip">
                <FaBullhorn />
                <span>
                  Showing <strong>{filteredNotices.length}</strong> of{" "}
                  {sortedNotices.length}
                </span>
              </div>
            </div>

            {sortedNotices.length > 0 && (
              <div className="notices-filter-bar">
                <Row className="g-3 align-items-center">
                  <Col lg={8} md={8}>
                    <div className="notices-search-box">
                      <FaSearch className="notices-search-icon" />
                      <input
                        type="text"
                        placeholder="Search notices by title, company, schedule, or category..."
                        aria-label="Search placement notices"
                        value={search}
                        onChange={(e) => {
                          setSearch(e.target.value);
                          setCurrentPage(1);
                        }}
                      />
                      {search && (
                        <button
                          type="button"
                          className="notices-search-clear-btn"
                          onClick={() => {
                            setSearch("");
                            setCurrentPage(1);
                          }}
                          aria-label="Clear search"
                        >
                          <FaTimes />
                        </button>
                      )}
                    </div>
                  </Col>

                  <Col lg={4} md={4}>
                    <Form.Select
                      aria-label="Filter notices by category"
                      value={categoryFilter}
                      onChange={(e) => {
                        setCategoryFilter(e.target.value);
                        setCurrentPage(1);
                      }}
                    >
                      {categoryCounts.map((cat) => (
                        <option key={cat.key} value={cat.key}>
                          {cat.label} ({cat.count})
                        </option>
                      ))}
                    </Form.Select>
                  </Col>
                </Row>

                {categoryCounts.length > 2 && (
                  <div className="notices-cat-pills">
                    {categoryCounts.map((cat) => (
                      <button
                        key={cat.key}
                        type="button"
                        className={`notices-cat-pill ${
                          categoryFilter === cat.key ? "is-active" : ""
                        }`}
                        onClick={() => {
                          setCategoryFilter(cat.key);
                          setCurrentPage(1);
                        }}
                      >
                        {cat.label}
                        <span>{cat.count}</span>
                      </button>
                    ))}

                    {hasActiveFilters && (
                      <button
                        type="button"
                        className="notices-reset-btn"
                        onClick={clearFilters}
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {currentNotices.length === 0 ? (
              <div className="placement-notices-empty">
                <FaBullhorn />
                <h3>
                  {sortedNotices.length === 0
                    ? "No Placement Notices Available Yet"
                    : "No Matching Notices Found"}
                </h3>
                <p>
                  {sortedNotices.length === 0
                    ? "There are currently no published placement notices."
                    : "Try clearing your search query or switching the category filter."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="notices-retry-btn mt-2"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="placement-notices-list">
                {currentNotices.map((notice, index) => {
                  const categorySlug = (
                    notice.category || "placement"
                  ).toLowerCase();
                  const dateLabel = formatDate(notice.noticeDate);
                  const recent = isRecentNotice(notice.noticeDate);

                  return (
                    <article
                      className="placement-notice-item"
                      key={notice._id || `notice-${index}`}
                    >
                      <div className="placement-notice-number">
                        {String(indexOfFirstItem + index + 1).padStart(
                          2,
                          "0"
                        )}
                      </div>

                      <div className="placement-notice-main">
                        <div className="placement-notice-meta">
                          <span
                            className={`placement-notice-category ${categorySlug}`}
                          >
                            {getCategoryLabel(categorySlug)}
                          </span>

                          {dateLabel && (
                            <span className="placement-notice-date">
                              <FaCalendarAlt />
                              {dateLabel}
                            </span>
                          )}

                          {recent && (
                            <span className="placement-notice-new-pill">
                              Recent
                            </span>
                          )}
                        </div>

                        <h3>{notice.title}</h3>

                        {notice.description && <p>{notice.description}</p>}

                        {notice.documentLink && (
                          <div className="placement-notice-actions">
                            <a
                              href={normalizeUrl(notice.documentLink)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="placement-notice-view-button"
                            >
                              <FaFilePdf />
                              <span>
                                {notice.documentLabel || "View Notice"}
                              </span>
                              <FaExternalLinkAlt />
                            </a>

                            <a
                              href={normalizeUrl(notice.documentLink)}
                              download
                              target="_blank"
                              rel="noopener noreferrer"
                              className="placement-notice-download-button"
                            >
                              <FaDownload />
                              <span>Download</span>
                            </a>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {filteredNotices.length > itemsPerPage && (
              <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2 notices-pagination-wrapper">
                <span className="text-muted small">
                  Showing {indexOfFirstItem + 1} to{" "}
                  {Math.min(indexOfLastItem, filteredNotices.length)} of{" "}
                  {filteredNotices.length} notices
                </span>

                <Pagination className="mb-0">
                  <Pagination.First
                    onClick={() => handlePageChange(1)}
                    disabled={currentPage === 1}
                  />
                  <Pagination.Prev
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  />

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      return (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      );
                    })
                    .map((page, idx, array) => {
                      const previousPage = array[idx - 1];
                      return (
                        <React.Fragment key={page}>
                          {previousPage && page - previousPage > 1 && (
                            <Pagination.Ellipsis disabled />
                          )}
                          <Pagination.Item
                            active={page === currentPage}
                            onClick={() => handlePageChange(page)}
                          >
                            {page}
                          </Pagination.Item>
                        </React.Fragment>
                      );
                    })}

                  <Pagination.Next
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  />
                  <Pagination.Last
                    onClick={() => handlePageChange(totalPages)}
                    disabled={currentPage === totalPages}
                  />
                </Pagination>
              </div>
            )}
          </section>

          {/* ================= Bottom CTA Banner ================= */}
          <div className="notices-cta-banner">
            <span className="notices-cta-badge">
              CORPORATE DEVELOPMENT CELL
            </span>
            <h3>Never Miss an Upcoming Campus Drive</h3>
            <p>
              Keep your CDC profile updated and monitor official placement
              notices frequently for drive eligibility lists, training timings,
              and interview updates.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default PlacementNotices;

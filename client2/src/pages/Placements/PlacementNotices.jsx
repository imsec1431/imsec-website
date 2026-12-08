import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Col, Form, Modal, Pagination, Row, Spinner } from "react-bootstrap";
import {
  FaArrowRight,
  FaBell,
  FaBullhorn,
  FaCalendarAlt,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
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
  const [recentOnly, setRecentOnly] = useState(false);
  const [sortBy, setSortBy] = useState("order");
  const [itemsPerPage, setItemsPerPage] = useState(15);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedNotice, setSelectedNotice] = useState(null);

  const loadNotices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await fetchPlacementNotices();
      setNotices(Array.isArray(result?.data) ? result.data : []);
    } catch (err) {
      console.error("Public Placement Notices:", err);
      setError(err?.message || "Unable to load placement notices right now.");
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

  const recentCount = useMemo(
    () => sortedNotices.filter((n) => isRecentNotice(n.noticeDate)).length,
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

    const matched = sortedNotices.filter((notice) => {
      const cat = (notice.category || "placement").toLowerCase();
      const matchesCat = categoryFilter === "All" || cat === categoryFilter;
      const matchesRecent = !recentOnly || isRecentNotice(notice.noticeDate);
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

      return matchesCat && matchesRecent && matchesQuery;
    });

    if (sortBy === "newest") {
      return [...matched].sort((a, b) => {
        const da = a.noticeDate ? new Date(a.noticeDate).getTime() : 0;
        const db = b.noticeDate ? new Date(b.noticeDate).getTime() : 0;
        return db - da;
      });
    }
    if (sortBy === "oldest") {
      return [...matched].sort((a, b) => {
        const da = a.noticeDate ? new Date(a.noticeDate).getTime() : 0;
        const db = b.noticeDate ? new Date(b.noticeDate).getTime() : 0;
        return da - db;
      });
    }
    if (sortBy === "title-asc") {
      return [...matched].sort((a, b) =>
        (a.title || "").localeCompare(b.title || "")
      );
    }
    return matched;
  }, [sortedNotices, search, categoryFilter, recentOnly, sortBy]);

  const totalPages = Math.ceil(filteredNotices.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentNotices = filteredNotices.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const hasActiveFilters =
    Boolean(search.trim()) ||
    categoryFilter !== "All" ||
    recentOnly ||
    sortBy !== "order";

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("All");
    setRecentOnly(false);
    setSortBy("order");
    setCurrentPage(1);
  };

  const activeFilterTags = useMemo(() => {
    const tags = [];
    if (search.trim()) {
      tags.push({
        key: "search",
        label: `Search: "${search.trim()}"`,
        onRemove: () => {
          setSearch("");
          setCurrentPage(1);
        },
      });
    }
    if (categoryFilter !== "All") {
      tags.push({
        key: "category",
        label: `Category: ${getCategoryLabel(categoryFilter)}`,
        onRemove: () => {
          setCategoryFilter("All");
          setCurrentPage(1);
        },
      });
    }
    if (recentOnly) {
      tags.push({
        key: "recent",
        label: "Recent (Last 14 Days)",
        onRemove: () => {
          setRecentOnly(false);
          setCurrentPage(1);
        },
      });
    }
    return tags;
  }, [search, categoryFilter, recentOnly]);

  const selectedModalIndex = useMemo(() => {
    if (!selectedNotice) return -1;
    return filteredNotices.findIndex(
      (item, idx) =>
        (item._id || item.id || `notice-${idx}`) ===
        (selectedNotice._id || selectedNotice.id)
    );
  }, [selectedNotice, filteredNotices]);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    const listEl = document.getElementById("notices-board-view");
    if (listEl) {
      listEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollToBoard = () => {
    const listEl = document.getElementById("notices-board-view");
    if (listEl) {
      listEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="placement-notices-hero">
      <div className="notices-hero-grid">
        <div className="placement-notices-hero-content">
          <span className="notices-hero-eyebrow">
            CDC Announcements &amp; Circulars
          </span>
          <h1>Placement Notices</h1>
          <p>
            Stay updated with the latest campus placement drives, interview
            schedules, training notifications, and official CDC announcements.
          </p>

          <div className="notices-hero-actions">
            <button
              type="button"
              className="notices-hero-btn is-primary"
              onClick={scrollToBoard}
            >
              Browse Notice Board <FaArrowRight />
            </button>
            <Link
              to="/Placements/PlacementsRecords"
              className="notices-hero-btn is-secondary"
            >
              Placement Records <FaArrowRight />
            </Link>
            <Link
              to="/Placements/PlacementPolicy"
              className="notices-hero-btn is-secondary"
            >
              Placement Policy
            </Link>
          </div>
        </div>

        <aside
          className="notices-hero-panel"
          aria-label="Placement Notice Board Snapshot"
        >
          <div className="notices-hero-panel-head">
            <span>Notice Board</span>
            <span className="notices-hero-panel-pill">Live Circulars</span>
          </div>

          <div className="notices-hero-panel-stats">
            <div className="notices-panel-stat">
              <strong>{sortedNotices.length}</strong>
              <span>Notices</span>
            </div>
            <div className="notices-panel-stat">
              <strong>{attachmentCount}</strong>
              <span>Circular PDFs</span>
            </div>
            <div className="notices-panel-stat">
              <strong>{recentCount}</strong>
              <span>Recent</span>
            </div>
          </div>

          <p className="notices-hero-panel-note">
            Centralized CDC circular feed with drive schedules, eligibility
            rosters, internship openings, and downloadable attachments.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <main className="placement-notices-page">
        {renderHero()}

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
      {/* ================= Hero Banner (Solid #002147 Navy + 2-Col Snapshot Panel) ================= */}
      {renderHero()}

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="placement-notices-content">
        <div className="placement-notices-container">
          {error && (
            <div className="notices-error-banner" role="alert">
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
                  Corporate Development Cell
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
                <span className="notices-section-eyebrow">Notice Board</span>
                <h2>Latest Placement Notices</h2>
                <p>
                  Search circulars or filter by placement, internship, training,
                  or campus drive announcements.
                </p>
              </div>

              <div className="notices-head-controls">
                <div className="notices-count-chip">
                  <FaBullhorn />
                  <span>
                    Showing <strong>{filteredNotices.length}</strong> of{" "}
                    {sortedNotices.length}
                  </span>
                </div>

                {sortedNotices.length > 0 && (
                  <>
                    <select
                      className="notices-sort-select"
                      aria-label="Sort placement notices"
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value);
                        setCurrentPage(1);
                      }}
                    >
                      <option value="order">Sort: Default Order</option>
                      <option value="newest">Date: Newest First</option>
                      <option value="oldest">Date: Oldest First</option>
                      <option value="title-asc">Title: A to Z</option>
                    </select>

                    <select
                      className="notices-sort-select"
                      aria-label="Notices per page"
                      value={itemsPerPage}
                      onChange={(e) => {
                        setItemsPerPage(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                    >
                      <option value={10}>10 / page</option>
                      <option value={15}>15 / page</option>
                      <option value={30}>30 / page</option>
                    </select>
                  </>
                )}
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

                {(categoryCounts.length > 2 || recentCount > 0) && (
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

                    {recentCount > 0 && (
                      <button
                        type="button"
                        className={`notices-cat-pill ${
                          recentOnly ? "is-active" : ""
                        }`}
                        onClick={() => {
                          setRecentOnly((prev) => !prev);
                          setCurrentPage(1);
                        }}
                      >
                        Recent Only
                        <span>{recentCount}</span>
                      </button>
                    )}

                    {hasActiveFilters && (
                      <button
                        type="button"
                        className="notices-reset-btn"
                        onClick={clearFilters}
                      >
                        <FaTimes /> Clear All
                      </button>
                    )}
                  </div>
                )}

                {activeFilterTags.length > 0 && (
                  <div
                    className="notices-active-tags"
                    aria-label="Active filters"
                  >
                    {activeFilterTags.map((tag) => (
                      <button
                        key={tag.key}
                        type="button"
                        className="notices-active-tag"
                        onClick={tag.onRemove}
                      >
                        <span>{tag.label}</span>
                        <FaTimes />
                      </button>
                    ))}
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
                    className="notices-retry-btn mt-3"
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
                        {String(indexOfFirstItem + index + 1).padStart(2, "0")}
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
                      </div>

                      <div className="placement-notice-actions">
                        <button
                          type="button"
                          className="placement-notice-detail-button"
                          onClick={() => setSelectedNotice(notice)}
                        >
                          <FaEye />
                          <span>Details</span>
                        </button>

                        {notice.documentLink && (
                          <>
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
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {filteredNotices.length > itemsPerPage && (
              <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2 notices-pagination-wrapper">
                <span className="notices-pagination-summary">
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
            <div className="notices-cta-copy">
              <span className="notices-cta-badge">
                Corporate Development Cell
              </span>
              <h3>Never Miss an Upcoming Campus Drive</h3>
              <p>
                Keep your CDC profile updated and monitor official placement
                notices frequently for drive eligibility lists, training
                timings, and interview updates.
              </p>
            </div>

            <div className="notices-cta-actions">
              <Link
                to="/Placements/PlacementsRecords"
                className="notices-cta-btn is-gold"
              >
                Placement Records <FaArrowRight />
              </Link>
              <Link
                to="/Placements/PlacementPolicy"
                className="notices-cta-btn is-outline"
              >
                Placement Policy
              </Link>
              <Link
                to="/Placements/CDCTeam"
                className="notices-cta-btn is-outline"
              >
                CDC Team
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ================= Notice Detail Modal ================= */}
      <Modal
        show={Boolean(selectedNotice)}
        onHide={() => setSelectedNotice(null)}
        centered
        size="lg"
        dialogClassName="notices-detail-modal"
      >
        {selectedNotice && (
          <>
            <Modal.Header closeButton>
              <div>
                <small>
                  {getCategoryLabel(
                    (selectedNotice.category || "placement").toLowerCase()
                  )}{" "}
                  Circular
                </small>
                <Modal.Title>{selectedNotice.title}</Modal.Title>
              </div>
            </Modal.Header>

            <Modal.Body>
              <div className="notices-modal-meta-row">
                <span className="notices-modal-cat-badge">
                  {getCategoryLabel(
                    (selectedNotice.category || "placement").toLowerCase()
                  )}
                </span>
                {formatDate(selectedNotice.noticeDate) && (
                  <span className="notices-modal-date">
                    <FaCalendarAlt /> {formatDate(selectedNotice.noticeDate)}
                  </span>
                )}
                {isRecentNotice(selectedNotice.noticeDate) && (
                  <span className="notices-modal-new">Recent</span>
                )}
              </div>

              <div className="notices-modal-body-card">
                <h4>Notice Summary</h4>
                <p>
                  {selectedNotice.description ||
                    "Refer to the attached official CDC circular document for complete drive schedule, eligibility criteria, and instructions."}
                </p>
              </div>
            </Modal.Body>

            <Modal.Footer>
              <div className="notices-modal-nav">
                <button
                  type="button"
                  className="notices-modal-nav-btn"
                  disabled={selectedModalIndex <= 0}
                  onClick={() =>
                    selectedModalIndex > 0 &&
                    setSelectedNotice(
                      filteredNotices[selectedModalIndex - 1]
                    )
                  }
                >
                  <FaChevronLeft /> Previous
                </button>
                <span className="notices-modal-pos">
                  {selectedModalIndex >= 0
                    ? `${selectedModalIndex + 1} of ${filteredNotices.length}`
                    : ""}
                </span>
                <button
                  type="button"
                  className="notices-modal-nav-btn"
                  disabled={
                    selectedModalIndex < 0 ||
                    selectedModalIndex >= filteredNotices.length - 1
                  }
                  onClick={() =>
                    selectedModalIndex >= 0 &&
                    selectedModalIndex < filteredNotices.length - 1 &&
                    setSelectedNotice(
                      filteredNotices[selectedModalIndex + 1]
                    )
                  }
                >
                  Next <FaChevronRight />
                </button>
              </div>

              <div className="notices-modal-footer-actions">
                {selectedNotice.documentLink && (
                  <>
                    <a
                      href={normalizeUrl(selectedNotice.documentLink)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="notices-modal-open-btn"
                    >
                      <FaFilePdf /> Open Circular <FaExternalLinkAlt />
                    </a>
                    <a
                      href={normalizeUrl(selectedNotice.documentLink)}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="notices-modal-dl-btn"
                    >
                      <FaDownload /> Download
                    </a>
                  </>
                )}
                <button
                  type="button"
                  className="notices-modal-close-btn"
                  onClick={() => setSelectedNotice(null)}
                >
                  Close
                </button>
              </div>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </main>
  );
};

export default PlacementNotices;

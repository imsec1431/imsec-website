import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Container, Form, Modal, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBullhorn,
  FaCalendarAlt,
  FaDownload,
  FaExternalLinkAlt,
  FaEye,
  FaFilePdf,
  FaSearch,
  FaSyncAlt,
  FaThumbtack,
  FaTimes,
} from "react-icons/fa";

import "./circular-noticed.css";
import { getCircularNotices } from "../../services/circularNoticeService";

const ITEMS_PER_PAGE = 10;

const CircularNotice = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [previewNotice, setPreviewNotice] = useState(null);

  const fetchNotices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getCircularNotices();
      if (res.data?.data) {
        const activeNotices = res.data.data.filter((item) => item.active);
        setNotices(activeNotices);
      } else {
        setNotices([]);
      }
    } catch (err) {
      console.error("Failed to fetch circulars & notices:", err);
      setError(
        err?.response?.data?.message ||
        "Unable to load circulars and notices right now.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  const categoryCounts = useMemo(() => {
    const counts = { All: notices.length };
    for (const item of notices) {
      if (item.category) {
        counts[item.category] = (counts[item.category] || 0) + 1;
      }
    }
    return counts;
  }, [notices]);

  const categories = useMemo(
    () => [
      "All",
      ...new Set(notices.map((item) => item.category).filter(Boolean)),
    ],
    [notices],
  );

  const importantCount = useMemo(
    () => notices.filter((item) => item.important).length,
    [notices],
  );

  const filteredData = useMemo(() => {
    const query = search.trim().toLowerCase();

    return notices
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

        if (Number(a.displayOrder || 0) !== Number(b.displayOrder || 0)) {
          return Number(a.displayOrder || 0) - Number(b.displayOrder || 0);
        }

        return new Date(b.publishDate) - new Date(a.publishDate);
      });
  }, [notices, search, category]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, category]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredData.length / ITEMS_PER_PAGE),
  );

  const safePage = Math.min(currentPage, totalPages);
  const showPagination = filteredData.length > ITEMS_PER_PAGE;
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;

  const paginatedData = useMemo(() => {
    if (!showPagination) {
      return filteredData;
    }

    return filteredData.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredData, showPagination, startIndex]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const pages = [1];
    if (safePage > 3) pages.push("ellipsis-start");

    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let page = start; page <= end; page += 1) {
      pages.push(page);
    }

    if (safePage < totalPages - 2) pages.push("ellipsis-end");
    pages.push(totalPages);
    return pages;
  }, [safePage, totalPages]);

  const scrollToNotices = () => {
    const el = document.getElementById("notice-directory-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (loading) {
    return (
      <main className="circularNoticePage">
        <div className="noticeLoadingState">
          <Spinner animation="border" />
          <p>Loading circulars &amp; notices...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="circularNoticePage">
      {/* ================= HERO (Solid #002147 + 2-Col Snapshot, 90% WIDTH) ================= */}
      <section className="notice-hero">
        <div className="notice-hero-grid">
          <div className="noticeHeroContainer">
            <span className="noticeEyebrow">
              ACADEMICS • OFFICIAL ANNOUNCEMENTS
            </span>

            <h1>Circulars &amp; Notices</h1>

            <p className="notice-hero-subtitle">
              Official Circulars, Academic Directives &amp; Office Orders
            </p>

            <p className="notice-hero-lead">
              Stay updated with official circulars, examination schedules,
              academic advisories, office orders, and priority announcements
              issued for students and faculty at IMS Engineering College.
            </p>

            <div className="notice-hero-actions">
              <button
                type="button"
                className="notice-hero-btn is-primary"
                onClick={scrollToNotices}
              >
                <span>Latest Announcements</span>
                <FaArrowRight />
              </button>
              <Link
                to="/Academics/AcademicCalendar"
                className="notice-hero-btn is-secondary"
              >
                <span>Academic Calendar</span>
              </Link>
              <Link
                to="/Academics/RulesRegulations"
                className="notice-hero-btn is-secondary"
              >
                <span>Rules &amp; Regulations</span>
              </Link>
              <Link
                to="/Academics/courses"
                className="notice-hero-btn is-secondary"
              >
                <span>Offered Courses</span>
              </Link>
            </div>
          </div>

          <aside
            className="notice-hero-panel"
            aria-label="Circulars and Notices Snapshot"
          >
            <div className="notice-hero-panel-head">
              <span>NOTICEBOARD SNAPSHOT</span>
              <span className="notice-hero-panel-pill">OFFICIAL FEED</span>
            </div>

            <div className="notice-hero-panel-stats">
              <div className="notice-panel-stat">
                <strong>{notices.length}</strong>
                <span>Notices</span>
              </div>
              <div className="notice-panel-stat">
                <strong>{importantCount}</strong>
                <span>Pinned</span>
              </div>
              <div className="notice-panel-stat">
                <strong>{Math.max(categories.length - 1, 0)}</strong>
                <span>Categories</span>
              </div>
            </div>

            <p className="notice-hero-panel-note">
              Filter notices by category or keyword below to preview circular
              PDFs inline or download official institutional documents.
            </p>
          </aside>
        </div>
      </section>

      <div className="circularNoticeContainer" id="notice-directory-section">
        {error && (
          <div className="noticeErrorCard">
            <p>{error}</p>
            <button
              type="button"
              className="noticeRetryBtn"
              onClick={fetchNotices}
            >
              <FaSyncAlt /> Retry
            </button>
          </div>
        )}

        {/* ================= SEARCH & FILTER TOOLBAR ================= */}
        {notices.length > 0 && (
          <section className="search-section">
            <Container fluid className="px-0">
              <Row className="g-3 align-items-center">
                <Col lg={7}>
                  <div className="search-box">
                    <FaSearch className="search-box-icon" aria-hidden="true" />

                    <Form.Control
                      type="text"
                      placeholder="Search by title, keyword or category..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      aria-label="Search circulars and notices"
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

                <Col lg={3} sm={7}>
                  <Form.Select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    aria-label="Filter by notice category"
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item} ({categoryCounts[item] ?? 0})
                      </option>
                    ))}
                  </Form.Select>
                </Col>

                <Col lg={2} sm={5}>
                  <div className="notice-count-chip">
                    <strong>{filteredData.length}</strong>
                    <span>
                      {filteredData.length === 1 ? "Notice" : "Notices"}
                    </span>
                  </div>
                </Col>
              </Row>

              {categories.length > 2 && (
                <div className="notice-category-pills">
                  {categories.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`notice-category-pill ${category === item ? "is-active" : ""
                        }`}
                      onClick={() => setCategory(item)}
                    >
                      <span>{item}</span>
                      <small>{categoryCounts[item] ?? 0}</small>
                    </button>
                  ))}
                </div>
              )}
            </Container>
          </section>
        )}

        {/* ================= NOTICES ================= */}
        <section className="notice-section">
          <Container fluid className="px-0">
            <div className="notice-section-head">
              <div>
                <span className="notice-section-tag"></span>
                <h2 className="section-title">
                  ANNOUNCEMENTS
                  {/* Circulars &amp; <span>Notices</span> */}
                </h2>
              </div>
            </div>

            {notices.length === 0 ? (
              <div className="noticeEmptyState">
                <div className="noticeEmptyIcon">
                  <FaFilePdf />
                </div>
                <h3>No Circulars or Notices Available</h3>
                <p>Official notices and circulars will appear here when published.</p>
              </div>
            ) : filteredData.length === 0 ? (
              <div className="noticeEmptyState">
                <div className="noticeEmptyIcon">
                  <FaSearch />
                </div>
                <h3>No Matching Notices Found</h3>
                <p>Try adjusting your search keywords or selected category.</p>
                <button
                  type="button"
                  className="noticeRetryBtn"
                  onClick={() => {
                    setSearch("");
                    setCategory("All");
                  }}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="notice-table-card">
                <div className="notice-table-wrap">
                  <table className="notice-table">
                    <thead>
                      <tr>
                        <th className="col-sno">S.No.</th>
                        <th className="col-title">Notice / Circular</th>
                        <th className="col-category">Category</th>
                        <th className="col-date">Published Date</th>
                        <th className="col-actions">Document</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedData.map((item, idx) => (
                        <tr
                          key={item._id || `${item.title}-${startIndex + idx}`}
                          className={item.important ? "is-important" : ""}
                        >
                          <td className="col-sno">
                            <span className="notice-sno-pill">
                              {String(startIndex + idx + 1).padStart(2, "0")}
                            </span>
                          </td>

                          <td className="col-title">
                            <div className="notice-table-title-wrap">
                              <div className="notice-table-title-row">
                                <span
                                  className="notice-row-icon"
                                  aria-hidden="true"
                                >
                                  <FaBullhorn />
                                </span>
                                <div>
                                  <div className="notice-table-heading">
                                    <h4>{item.title}</h4>
                                    {item.important && (
                                      <span className="important-tag">
                                        <FaThumbtack aria-hidden="true" />
                                        Important
                                      </span>
                                    )}
                                  </div>
                                  {item.description && (
                                    <p className="notice-table-desc">
                                      {item.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="col-category">
                            {item.category ? (
                              <span className="notice-category">
                                {item.category}
                              </span>
                            ) : (
                              <span className="notice-na">—</span>
                            )}
                          </td>

                          <td className="col-date">
                            <div className="notice-date">
                              <FaCalendarAlt aria-hidden="true" />
                              <span>
                                {new Date(item.publishDate).toLocaleDateString(
                                  "en-GB",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )}
                              </span>
                            </div>
                          </td>

                          <td className="col-actions">
                            {item.pdfLink ? (
                              <div className="notice-buttons">
                                <button
                                  type="button"
                                  className="btn notice-preview-btn"
                                  onClick={() => setPreviewNotice(item)}
                                  title="Preview PDF"
                                >
                                  <FaEye />
                                  <span>Preview</span>
                                </button>

                                <a
                                  href={item.pdfLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-outline-primary"
                                  title="Open PDF in new tab"
                                >
                                  <FaExternalLinkAlt />
                                  <span>Open</span>
                                </a>

                                <a
                                  href={item.pdfLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  download
                                  className="btn btn-warning"
                                  title="Download PDF"
                                >
                                  <FaDownload />
                                  <span>Download</span>
                                </a>
                              </div>
                            ) : (
                              <span className="notice-na">No PDF</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {showPagination && (
                  <div className="notice-pagination">
                    <div className="notice-pagination-info">
                      Showing{" "}
                      <strong>
                        {startIndex + 1}–
                        {Math.min(
                          startIndex + ITEMS_PER_PAGE,
                          filteredData.length,
                        )}
                      </strong>{" "}
                      of <strong>{filteredData.length}</strong> notices
                    </div>

                    <nav
                      className="notice-pagination-controls"
                      aria-label="Circulars and notices pagination"
                    >
                      <button
                        type="button"
                        className="notice-page-btn"
                        disabled={safePage <= 1}
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(1, prev - 1))
                        }
                      >
                        Prev
                      </button>

                      {pageNumbers.map((entry) =>
                        typeof entry === "string" ? (
                          <span key={entry} className="notice-page-ellipsis">
                            ...
                          </span>
                        ) : (
                          <button
                            key={entry}
                            type="button"
                            className={`notice-page-btn ${safePage === entry ? "is-active" : ""
                              }`}
                            onClick={() => setCurrentPage(entry)}
                            aria-current={
                              safePage === entry ? "page" : undefined
                            }
                          >
                            {entry}
                          </button>
                        ),
                      )}

                      <button
                        type="button"
                        className="notice-page-btn"
                        disabled={safePage >= totalPages}
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(totalPages, prev + 1),
                          )
                        }
                      >
                        Next
                      </button>
                    </nav>
                  </div>
                )}
              </div>
            )}
          </Container>
        </section>

        {/* ================= CTA ================= */}
        <section className="notice-cta">
          <Container fluid className="px-0">
            <Row className="align-items-center">
              <Col lg={12}>
                <h2>Stay Updated With Every Announcement</h2>
                <p>
                  Check the latest circulars, notices, office orders, and
                  academic announcements regularly.
                </p>
              </Col>
            </Row>
          </Container>
        </section>
      </div>

      {/* ================= PDF PREVIEW MODAL ================= */}
      <Modal
        show={Boolean(previewNotice)}
        onHide={() => setPreviewNotice(null)}
        centered
        size="xl"
        className="notice-pdf-modal"
      >
        <Modal.Header className="notice-pdf-modal-header">
          <Modal.Title>
            <FaFilePdf /> {previewNotice?.title || "Notice Document"}
          </Modal.Title>
          <button
            type="button"
            className="notice-pdf-modal-close"
            onClick={() => setPreviewNotice(null)}
            aria-label="Close"
          >
            <FaTimes />
          </button>
        </Modal.Header>

        <Modal.Body className="notice-pdf-modal-body">
          {previewNotice?.pdfLink && (
            <iframe
              src={previewNotice.pdfLink}
              title={previewNotice.title || "Circular PDF"}
            />
          )}
        </Modal.Body>

        <Modal.Footer className="notice-pdf-modal-footer">
          {previewNotice?.pdfLink && (
            <a
              href={previewNotice.pdfLink}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="btn notice-modal-download-btn"
            >
              <FaDownload /> Download PDF
            </a>
          )}
          <button
            type="button"
            className="btn notice-modal-close-btn"
            onClick={() => setPreviewNotice(null)}
          >
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </main>
  );
};

export default CircularNotice;

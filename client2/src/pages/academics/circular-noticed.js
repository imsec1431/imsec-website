import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Container, Form, Modal, Row, Spinner } from "react-bootstrap";
import {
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

const CircularNotice = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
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

  if (loading) {
    return (
      <div className="circularNoticePage">
        <div className="noticeLoadingState">
          <Spinner animation="border" />
          <p>Loading circulars &amp; notices...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="circularNoticePage">
      {/* ================= HERO (90% WIDTH) ================= */}
      <section className="notice-hero">
        <div className="noticeHeroContainer text-center">
          <span className="noticeEyebrow">ACADEMICS</span>

          <h1 className="text-center">Circulars &amp; Notices</h1>

          <p className="text-center">
            Official circulars, academic notices, office orders, and important
            institutional announcements.
          </p>

          {notices.length > 0 && (
            <div className="noticeHeroMeta">
              <span>
                <FaBullhorn aria-hidden="true" />
                <strong>{notices.length}</strong>{" "}
                {notices.length === 1 ? "Notice" : "Notices"} Published
              </span>
              {importantCount > 0 && (
                <span>
                  <FaThumbtack aria-hidden="true" />
                  <strong>{importantCount}</strong> Important
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      <div className="circularNoticeContainer">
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
                      className={`notice-category-pill ${
                        category === item ? "is-active" : ""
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
                <span className="notice-section-tag">ANNOUNCEMENTS</span>
                <h2 className="section-title">
                  Circulars &amp; <span>Notices</span>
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
              <Row className="g-4">
                {filteredData.map((item) => (
                  <Col lg={6} key={item._id}>
                    <article
                      className={`notice-card ${
                        item.important ? "is-important" : ""
                      }`}
                    >
                      <div className="notice-icon" aria-hidden="true">
                        <FaBullhorn />
                      </div>

                      <div className="notice-content">
                        <div className="notice-card-badges">
                          {item.category && (
                            <span className="notice-category">
                              {item.category}
                            </span>
                          )}

                          {item.important && (
                            <span className="important-tag">
                              <FaThumbtack aria-hidden="true" />
                              Important
                            </span>
                          )}
                        </div>

                        <h4>{item.title}</h4>

                        {item.description && <p>{item.description}</p>}

                        <div className="notice-date">
                          <FaCalendarAlt aria-hidden="true" />
                          <span>
                            Published:{" "}
                            {new Date(item.publishDate).toLocaleDateString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "long",
                                year: "numeric",
                              },
                            )}
                          </span>
                        </div>

                        {item.pdfLink && (
                          <div className="notice-buttons">
                            <button
                              type="button"
                              className="btn notice-preview-btn"
                              onClick={() => setPreviewNotice(item)}
                            >
                              <FaEye />
                              Preview PDF
                            </button>

                            <a
                              href={item.pdfLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-outline-primary"
                            >
                              <FaExternalLinkAlt />
                              Open PDF
                            </a>

                            <a
                              href={item.pdfLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              download
                              className="btn btn-warning"
                            >
                              <FaDownload />
                              Download
                            </a>
                          </div>
                        )}
                      </div>
                    </article>
                  </Col>
                ))}
              </Row>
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
    </div>
  );
};

export default CircularNotice;

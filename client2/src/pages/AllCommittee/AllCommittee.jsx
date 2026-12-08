import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Col, Pagination, Row, Spinner } from "react-bootstrap";
import {
  FaArrowRight,
  FaBalanceScale,
  FaCalendarAlt,
  FaCheckCircle,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaEyeSlash,
  FaFilePdf,
  FaSearch,
  FaShieldAlt,
  FaSyncAlt,
  FaTimes,
  FaUsers,
} from "react-icons/fa";

import { getPublishedCommittees } from "../../../src/admin/services/allCommitteeService";
import "./AllCommittee.css";

const safeHref = (url) => {
  if (!url || typeof url !== "string") {
    return "";
  }

  const trimmed = url.trim();
  if (!trimmed) {
    return "";
  }

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }

  return `https://${trimmed}`;
};

const formatUpdatedDate = (dateValue) => {
  if (!dateValue) return "";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const AllCommittee = () => {
  const [committees, setCommittees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("order");
  const [itemsPerPage, setItemsPerPage] = useState(15);
  const [currentPage, setCurrentPage] = useState(1);
  const [previewId, setPreviewId] = useState(null);

  const loadCommittees = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublishedCommittees();
      const rawData = Array.isArray(response?.data?.data)
        ? response.data.data
        : [];

      const sorted = rawData
        .filter((item) => item && item.status !== "draft")
        .sort((a, b) => {
          const orderDiff =
            (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0);
          if (orderDiff !== 0) {
            return orderDiff;
          }

          const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return timeB - timeA;
        });

      setCommittees(sorted);
    } catch (err) {
      console.error("Unable to load committees:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load committee information right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCommittees();
  }, [loadCommittees]);

  const pdfCount = useMemo(
    () => committees.filter((item) => Boolean(safeHref(item?.pdfLink))).length,
    [committees]
  );

  const filteredCommittees = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const matched = !query
      ? committees
      : committees.filter((committee) =>
          String(committee?.committeeName || "")
            .toLowerCase()
            .includes(query)
        );

    if (sortBy === "name-asc") {
      return [...matched].sort((a, b) =>
        String(a?.committeeName || "").localeCompare(
          String(b?.committeeName || "")
        )
      );
    }
    if (sortBy === "name-desc") {
      return [...matched].sort((a, b) =>
        String(b?.committeeName || "").localeCompare(
          String(a?.committeeName || "")
        )
      );
    }
    return matched;
  }, [committees, searchTerm, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCommittees.length / itemsPerPage)
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sortBy, itemsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const indexOfFirstItem = (currentPage - 1) * itemsPerPage;
  const paginatedCommittees = useMemo(() => {
    return filteredCommittees.slice(
      indexOfFirstItem,
      indexOfFirstItem + itemsPerPage
    );
  }, [filteredCommittees, indexOfFirstItem, itemsPerPage]);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    const dirEl = document.getElementById("ac-directory-view");
    if (dirEl) {
      dirEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollToDirectory = () => {
    const dirEl = document.getElementById("ac-directory-view");
    if (dirEl) {
      dirEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="ac-hero">
      <div className="ac-hero-grid">
        <div className="ac-hero-content">
          <span className="ac-hero-eyebrow">Institutional Governance</span>
          <h1>Important Committees</h1>
          <p>
            Access official notifications, composition orders, and charter
            documents of statutory, academic, and student welfare committees at
            IMS Engineering College.
          </p>

          <div className="ac-hero-actions">
            <button
              type="button"
              className="ac-hero-btn is-primary"
              onClick={scrollToDirectory}
            >
              Browse Committees <FaArrowRight />
            </button>
            <Link
              to="/mandatory-disclosure"
              className="ac-hero-btn is-secondary"
            >
              Mandatory Disclosure <FaArrowRight />
            </Link>
            <Link
              to="/Grievance/InternalGrievanceCommittee"
              className="ac-hero-btn is-secondary"
            >
              Grievance Redressal
            </Link>
          </div>
        </div>

        <aside className="ac-hero-panel" aria-label="Committees Snapshot">
          <div className="ac-hero-panel-head">
            <span>Governance Desk</span>
            <span className="ac-hero-panel-pill">Statutory &amp; Academic</span>
          </div>

          <div className="ac-hero-panel-stats">
            <div className="ac-panel-stat">
              <strong>{committees.length}</strong>
              <span>Committees</span>
            </div>
            <div className="ac-panel-stat">
              <strong>{pdfCount}</strong>
              <span>Official PDFs</span>
            </div>
            <div className="ac-panel-stat">
              <strong>{totalPages}</strong>
              <span>{totalPages === 1 ? "Page" : "Pages"}</span>
            </div>
          </div>

          <p className="ac-hero-panel-note">
            Official institutional constitution orders, member rosters, and
            statutory mandates maintaining campus transparency and accountability.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <main className="publicAllCommitteePage">
        {renderHero()}

        <div className="ac-status">
          <Spinner animation="border" className="ac-spinner" />
          <h2>Loading Institutional Committees</h2>
          <p>Please wait while we fetch published committee documents.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="publicAllCommitteePage">
      {renderHero()}

      <section className="ac-content">
        <div className="ac-container">
          {error && (
            <div className="ac-error-banner" role="alert">
              <div className="ac-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="ac-retry-btn"
                onClick={loadCommittees}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* Overview Card */}
          <div className="ac-section-card">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="ac-section-eyebrow">
                  Governance &amp; Compliance
                </span>
                <h2>Transparent Institutional Oversight</h2>
                <p className="ac-intro-text">
                  In alignment with AICTE, UGC, and university norms, IMS
                  Engineering College constitutes dedicated committees covering
                  academic quality, student welfare, anti-ragging, grievance
                  redressal, and campus discipline.
                </p>

                <div className="ac-intro-chips">
                  <span>
                    <FaCheckCircle /> Statutory Compliance
                  </span>
                  <span>
                    <FaShieldAlt /> Student Safety &amp; Welfare
                  </span>
                  <span>
                    <FaBalanceScale /> Transparent Redressal
                  </span>
                  <span>
                    <FaFilePdf /> Official Constitution PDFs
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="ac-highlight-box">
                  <div className="ac-highlight-icon">
                    <FaBalanceScale />
                  </div>
                  <h3>Regulatory Alignment</h3>
                  <p>
                    Every committee notification details its constituted
                    members, jurisdiction, and redressal mechanism in accordance
                    with statutory norms.
                  </p>
                </div>
              </Col>
            </Row>
          </div>

          {/* Committee Directory Card */}
          <div className="ac-section-card" id="ac-directory-view">
            <div className="ac-board-head">
              <div>
                <span className="ac-section-eyebrow">Committee Directory</span>
                <h2>All Published Committees</h2>
                <p>
                  Search by committee title, preview notifications inline, or
                  download official constitution PDFs.
                </p>
              </div>

              <div className="ac-head-controls">
                <div className="ac-count-chip">
                  <span>Showing</span>
                  <strong>
                    {filteredCommittees.length} of {committees.length}
                  </strong>
                </div>

                {committees.length > 1 && (
                  <>
                    <select
                      className="ac-sort-select"
                      aria-label="Sort committees"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="order">Sort: Default Order</option>
                      <option value="name-asc">Name: A to Z</option>
                      <option value="name-desc">Name: Z to A</option>
                    </select>

                    <select
                      className="ac-sort-select"
                      aria-label="Committees per page"
                      value={itemsPerPage}
                      onChange={(e) => setItemsPerPage(Number(e.target.value))}
                    >
                      <option value={10}>10 / page</option>
                      <option value={15}>15 / page</option>
                      <option value={30}>30 / page</option>
                    </select>
                  </>
                )}
              </div>
            </div>

            {committees.length > 0 && (
              <div className="ac-search-bar">
                <div className="ac-search-box">
                  <FaSearch className="ac-search-icon" />
                  <input
                    type="text"
                    placeholder="Search committee by name (e.g., Anti-Ragging, Grievance, IQAC)..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    aria-label="Search institutional committees"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      className="ac-search-clear-btn"
                      onClick={() => setSearchTerm("")}
                      aria-label="Clear search"
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>
              </div>
            )}

            {paginatedCommittees.length === 0 ? (
              <div className="ac-empty">
                <FaUsers />
                <h3>
                  {committees.length === 0
                    ? "No Committee Information Available"
                    : "No Matching Committees Found"}
                </h3>
                <p>
                  {committees.length === 0
                    ? "Published committee documents will appear here soon."
                    : "Try adjusting your search keywords to view all committees."}
                </p>
                {searchTerm && (
                  <button
                    type="button"
                    className="ac-reset-btn"
                    onClick={() => setSearchTerm("")}
                  >
                    <FaTimes /> Reset Search
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="ac-list">
                  {paginatedCommittees.map((committee, index) => {
                    const serialNumber = indexOfFirstItem + index + 1;
                    const docId = committee._id || serialNumber;
                    const docHref = safeHref(committee.pdfLink);
                    const isPreviewOpen = previewId === docId;
                    const updatedStr = formatUpdatedDate(
                      committee.updatedAt || committee.createdAt
                    );

                    return (
                      <article className="ac-card" key={docId}>
                        <div className="ac-card-row">
                          <div className="ac-card-left">
                            <div className="ac-number">
                              #{String(serialNumber).padStart(2, "0")}
                            </div>

                            <div className="ac-pdf-icon">
                              <FaFilePdf />
                            </div>

                            <div className="ac-info">
                              <div className="ac-info-meta">
                                <span className="ac-doc-badge">
                                  Committee Document
                                </span>
                                {updatedStr && (
                                  <span className="ac-updated-pill">
                                    <FaCalendarAlt /> Updated {updatedStr}
                                  </span>
                                )}
                              </div>
                              <h3>{committee.committeeName}</h3>
                            </div>
                          </div>

                          {docHref && (
                            <div className="ac-actions">
                              <button
                                type="button"
                                className="ac-preview-btn"
                                onClick={() =>
                                  setPreviewId(isPreviewOpen ? null : docId)
                                }
                              >
                                {isPreviewOpen ? <FaEyeSlash /> : <FaEye />}
                                {isPreviewOpen ? "Hide Preview" : "Preview"}
                              </button>

                              <a
                                href={docHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ac-view-btn"
                              >
                                <FaExternalLinkAlt /> View PDF
                              </a>

                              <a
                                href={docHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                download
                                className="ac-download-btn"
                              >
                                <FaDownload /> Download
                              </a>
                            </div>
                          )}
                        </div>

                        {isPreviewOpen && docHref && (
                          <div className="ac-preview-frame-wrap">
                            <iframe
                              title={
                                committee.committeeName || "Committee Document"
                              }
                              src={docHref}
                              className="ac-preview-iframe"
                            />
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>

                {totalPages > 1 && (
                  <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2 ac-pagination-wrapper">
                    <span className="ac-pagination-summary">
                      Showing {indexOfFirstItem + 1} to{" "}
                      {Math.min(
                        indexOfFirstItem + itemsPerPage,
                        filteredCommittees.length
                      )}{" "}
                      of {filteredCommittees.length} committees
                    </span>

                    <Pagination className="mb-0">
                      <Pagination.First
                        disabled={currentPage === 1}
                        onClick={() => handlePageChange(1)}
                      />
                      <Pagination.Prev
                        disabled={currentPage === 1}
                        onClick={() =>
                          handlePageChange(Math.max(1, currentPage - 1))
                        }
                      />
                      {Array.from({ length: totalPages }, (_, index) => {
                        const pageNumber = index + 1;
                        return (
                          <Pagination.Item
                            key={pageNumber}
                            active={pageNumber === currentPage}
                            onClick={() => handlePageChange(pageNumber)}
                          >
                            {pageNumber}
                          </Pagination.Item>
                        );
                      })}
                      <Pagination.Next
                        disabled={currentPage === totalPages}
                        onClick={() =>
                          handlePageChange(
                            Math.min(totalPages, currentPage + 1)
                          )
                        }
                      />
                      <Pagination.Last
                        disabled={currentPage === totalPages}
                        onClick={() => handlePageChange(totalPages)}
                      />
                    </Pagination>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Bottom Institutional Callout */}
          <div className="ac-cta-banner">
            <div className="ac-cta-copy">
              <span className="ac-cta-badge">Accountability &amp; Support</span>
              <h3>Committed to Fair &amp; Participative Governance</h3>
              <p>
                All institutional committees uphold transparency, academic
                integrity, and student welfare across every department and
                campus facility at IMS Engineering College.
              </p>
            </div>

            <div className="ac-cta-actions">
              <Link to="/mandatory-disclosure" className="ac-cta-btn is-gold">
                Mandatory Disclosure <FaArrowRight />
              </Link>
              <Link
                to="/Grievance/InternalGrievanceCommittee"
                className="ac-cta-btn is-outline"
              >
                Grievance Redressal
              </Link>
              <Link to="/iqac/iqac" className="ac-cta-btn is-outline">
                IQAC Cell
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AllCommittee;

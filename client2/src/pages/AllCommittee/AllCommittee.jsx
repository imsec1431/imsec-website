import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Pagination, Spinner } from "react-bootstrap";
import {
  FaBalanceScale,
  FaCheckCircle,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaFilePdf,
  FaSearch,
  FaShieldAlt,
  FaSyncAlt,
  FaTimes,
  FaUsers,
} from "react-icons/fa";

import { getPublishedCommittees } from "../../../src/admin/services/allCommitteeService";
import "./AllCommittee.css";

const ITEMS_PER_PAGE = 15;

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

const AllCommittee = () => {
  const [committees, setCommittees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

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

  const filteredCommittees = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return committees;
    }

    return committees.filter((committee) =>
      String(committee?.committeeName || "")
        .toLowerCase()
        .includes(query)
    );
  }, [committees, searchTerm]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCommittees.length / ITEMS_PER_PAGE)
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedCommittees = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCommittees.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredCommittees, currentPage]);

  const renderHero = () => (
    <section className="ac-hero">
      <div className="ac-hero-content">
        <span className="ac-hero-eyebrow">Institutional Governance</span>
        <h1>Important Committees</h1>
        <p>
          Access official notifications, composition orders, and charter
          documents of statutory, academic, and student welfare committees at
          IMS Engineering College.
        </p>

        <div className="ac-hero-meta">
          <span>
            <FaUsers /> {committees.length} Active Committee
            {committees.length === 1 ? "" : "s"}
          </span>
          <span>
            <FaBalanceScale /> Statutory &amp; Regulatory Cells
          </span>
          <span>
            <FaFilePdf /> Official PDF Notifications
          </span>
        </div>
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
          </div>

          {/* Committee Directory Card */}
          <div className="ac-section-card">
            <div className="ac-board-head">
              <div>
                <span className="ac-section-eyebrow">Committee Directory</span>
                <h2>All Published Committees</h2>
                <p>
                  Search by committee title or open any official PDF to view
                  members, roles, and institutional guidelines.
                </p>
              </div>

              <div className="ac-count-chip">
                <span>Showing</span>
                <strong>
                  {filteredCommittees.length} of {committees.length}
                </strong>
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
                    const serialNumber =
                      (currentPage - 1) * ITEMS_PER_PAGE + index + 1;
                    const docHref = safeHref(committee.pdfLink);

                    return (
                      <article
                        className="ac-card"
                        key={committee._id || serialNumber}
                      >
                        <div className="ac-number">
                          #{String(serialNumber).padStart(2, "0")}
                        </div>

                        <div className="ac-pdf-icon">
                          <FaFilePdf />
                        </div>

                        <div className="ac-info">
                          <span>Committee Document</span>
                          <h3>{committee.committeeName}</h3>
                        </div>

                        {docHref && (
                          <div className="ac-actions">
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
                      </article>
                    );
                  })}
                </div>

                {totalPages > 1 && (
                  <div className="ac-pagination-wrapper">
                    <Pagination>
                      <Pagination.Prev
                        disabled={currentPage === 1}
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(1, prev - 1))
                        }
                      />
                      {Array.from({ length: totalPages }, (_, index) => {
                        const pageNumber = index + 1;
                        return (
                          <Pagination.Item
                            key={pageNumber}
                            active={pageNumber === currentPage}
                            onClick={() => setCurrentPage(pageNumber)}
                          >
                            {pageNumber}
                          </Pagination.Item>
                        );
                      })}
                      <Pagination.Next
                        disabled={currentPage === totalPages}
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(totalPages, prev + 1)
                          )
                        }
                      />
                    </Pagination>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Bottom Institutional Callout */}
          <div className="ac-cta-banner">
            <span className="ac-cta-badge">Accountability &amp; Support</span>
            <h3>Committed to Fair &amp; Participative Governance</h3>
            <p>
              All institutional committees uphold transparency, academic
              integrity, and student welfare across every department and campus
              facility at IMS Engineering College.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AllCommittee;

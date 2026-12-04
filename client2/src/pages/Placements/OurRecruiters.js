import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Pagination, Row, Spinner } from "react-bootstrap";
import {
  FaAward,
  FaBriefcase,
  FaBuilding,
  FaCheckCircle,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaGlobe,
  FaHandshake,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";
import { fetchMajorRecruiters } from "../../services/majorRecruiterService";
import "./OurRecruiters.css";

const CATEGORY_LABELS = {
  "major-recruiter": "Major Recruiter",
  "top-recruiter": "Top Recruiter",
  "industry-partner": "Industry Partner",
  other: "Corporate Partner",
};

const getCategoryLabel = (category) =>
  CATEGORY_LABELS[category] || "Major Recruiter";

const normalizeWebsiteUrl = (url) => {
  if (!url) return "";
  return url.startsWith("http") ? url : `https://${url}`;
};

const OurRecruiters = () => {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 24;

  const loadRecruiters = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await fetchMajorRecruiters();
      setRecruiters(Array.isArray(result?.data) ? result.data : []);
    } catch (err) {
      console.error("Major Recruiters public error:", err);
      setError(err?.message || "Unable to load major recruiters right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecruiters();
  }, [loadRecruiters]);

  const sortedRecruiters = useMemo(() => {
    return [...recruiters]
      .filter((item) => item?.isPublished !== false)
      .sort((a, b) => {
        if ((a.order || 0) !== (b.order || 0)) {
          return (a.order || 0) - (b.order || 0);
        }
        return (a.companyName || "").localeCompare(b.companyName || "");
      });
  }, [recruiters]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const r of sortedRecruiters) {
      const cat = r.category || "major-recruiter";
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return [
      { key: "All", label: "All Recruiters", count: sortedRecruiters.length },
      ...Object.keys(counts).map((key) => ({
        key,
        label: getCategoryLabel(key),
        count: counts[key],
      })),
    ];
  }, [sortedRecruiters]);

  const filteredRecruiters = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sortedRecruiters.filter((recruiter) => {
      const cat = recruiter.category || "major-recruiter";
      const matchesCategory =
        categoryFilter === "All" || cat === categoryFilter;
      const matchesQuery =
        !query ||
        [
          recruiter.companyName,
          recruiter.description,
          getCategoryLabel(cat),
        ]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(query));

      return matchesCategory && matchesQuery;
    });
  }, [sortedRecruiters, search, categoryFilter]);

  const totalPages = Math.ceil(filteredRecruiters.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentRecruiters = filteredRecruiters.slice(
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
    const gridEl = document.getElementById("recruiters-directory-view");
    if (gridEl) {
      gridEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (loading) {
    return (
      <main className="major-public-page">
        <div className="major-public-status">
          <Spinner animation="border" role="status" />
          <h3>Loading Major Recruiters...</h3>
          <p>Fetching corporate hiring partners and recruiter directory.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="major-public-page">
      {/* ================= Hero Banner (90% Width, Centered, Simple Solid Navy) ================= */}
      <section className="major-public-hero">
        <div className="major-public-hero-content">
          <span className="major-hero-eyebrow">CORPORATE PARTNERSHIPS</span>
          <h1>Major Recruiters &amp; Industry Partners</h1>
          <p>
            Leading enterprises, global technology innovators, and core
            engineering employers recruiting talent from IMS Engineering
            College.
          </p>

          <div className="major-hero-meta">
            <span>
              <FaBuilding />
              <strong>{sortedRecruiters.length}</strong> Hiring Partners
            </span>
            <span>
              <FaHandshake />
              Corporate Connect
            </span>
            <span>
              <FaBriefcase />
              Placements &amp; Internships
            </span>
          </div>
        </div>
      </section>

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="major-public-content">
        <div className="major-recruiters-container">
          {error && (
            <div className="major-error-banner">
              <div className="major-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="major-retry-btn"
                onClick={loadRecruiters}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* ================= Overview Box ================= */}
          <section className="major-section">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="major-section-eyebrow">
                  INDUSTRY ALLIANCES
                </span>
                <h2>Trusted by Leading Organizations</h2>
                <p>
                  IMS Engineering College fosters enduring partnerships with
                  multinational technology firms, core manufacturing leaders,
                  consulting practices, and emerging product startups through its
                  Corporate Development Cell.
                </p>
                <div className="major-intro-chips">
                  <span>
                    <FaCheckCircle /> IT &amp; Product Engineering
                  </span>
                  <span>
                    <FaCheckCircle /> Core &amp; Manufacturing
                  </span>
                  <span>
                    <FaCheckCircle /> Consulting &amp; FinTech
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="major-highlight-box">
                  <div className="major-highlight-icon">
                    <FaAward />
                  </div>
                  <h3>Campus Hiring Excellence</h3>
                  <p>
                    Structured technical assessments, pre-placement talks, and
                    collaborative internship pipelines ensure seamless talent
                    onboarding.
                  </p>
                </div>
              </Col>
            </Row>
          </section>

          {/* ================= Recruiters Grid Section ================= */}
          <section className="major-section" id="recruiters-directory-view">
            <div className="major-directory-head">
              <div>
                <span className="major-section-eyebrow">
                  CORPORATE CONNECT
                </span>
                <h2>Our Major Recruiters</h2>
                <p>
                  Search and explore partner organizations across sectors hiring
                  IMSEC students.
                </p>
              </div>

              <div className="major-count-chip">
                <FaBuilding />
                <span>
                  Showing <strong>{filteredRecruiters.length}</strong> of{" "}
                  {sortedRecruiters.length}
                </span>
              </div>
            </div>

            {sortedRecruiters.length > 0 && (
              <div className="major-filter-bar">
                <div className="major-search-box">
                  <FaSearch className="major-search-icon" />
                  <input
                    type="text"
                    placeholder="Search recruiters by company name, domain, or description..."
                    aria-label="Search major recruiters"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                  {search && (
                    <button
                      type="button"
                      className="major-search-clear-btn"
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

                {categoryCounts.length > 2 && (
                  <div className="major-cat-pills">
                    {categoryCounts.map((cat) => (
                      <button
                        key={cat.key}
                        type="button"
                        className={`major-cat-pill ${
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
                        className="major-reset-btn"
                        onClick={clearFilters}
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {currentRecruiters.length === 0 ? (
              <div className="major-public-empty">
                <div className="major-public-empty-icon">
                  <FaBuilding />
                </div>
                <h3>
                  {sortedRecruiters.length === 0
                    ? "Recruiter information will be updated soon."
                    : "No Matching Recruiters Found"}
                </h3>
                <p>
                  {sortedRecruiters.length === 0
                    ? "Please check back later for the latest corporate hiring partners."
                    : "Try clearing your search query or switching the recruiter category filter."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="major-retry-btn mt-2"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="major-recruiter-grid">
                {currentRecruiters.map((recruiter, index) => (
                  <article
                    className="major-recruiter-card"
                    key={recruiter._id || recruiter.id || `rec-${index}`}
                  >
                    <div className="major-recruiter-logo">
                      {recruiter.logo ? (
                        <img
                          src={recruiter.logo}
                          alt={recruiter.logoAlt || recruiter.companyName}
                          loading="lazy"
                        />
                      ) : (
                        <FaBuilding />
                      )}
                      {recruiter.category && (
                        <span className="major-recruiter-cat-badge">
                          {getCategoryLabel(recruiter.category)}
                        </span>
                      )}
                    </div>

                    <div className="major-recruiter-body">
                      <h3>{recruiter.companyName}</h3>

                      {recruiter.description && (
                        <p className="major-recruiter-description">
                          {recruiter.description}
                        </p>
                      )}

                      {recruiter.website && (
                        <a
                          href={normalizeWebsiteUrl(recruiter.website)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="major-recruiter-website"
                        >
                          <FaGlobe />
                          <span>Visit Website</span>
                          <FaExternalLinkAlt />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {filteredRecruiters.length > itemsPerPage && (
              <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2 major-pagination-wrapper">
                <span className="text-muted small">
                  Showing {indexOfFirstItem + 1} to{" "}
                  {Math.min(indexOfLastItem, filteredRecruiters.length)} of{" "}
                  {filteredRecruiters.length} recruiters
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
          <div className="major-cta-banner">
            <span className="major-cta-badge">CAMPUS RECRUITMENT DRIVE</span>
            <h3>Invite Your Organization to Campus</h3>
            <p>
              IMSEC welcomes industry leaders for full-time campus hiring,
              internship drives, technical mentoring, and collaborative
              innovation programs.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default OurRecruiters;

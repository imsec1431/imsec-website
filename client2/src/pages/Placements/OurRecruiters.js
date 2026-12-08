import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Col, Modal, Pagination, Row, Spinner } from "react-bootstrap";
import {
  FaArrowRight,
  FaAward,
  FaBuilding,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaGlobe,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaTrophy,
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
  const [sortBy, setSortBy] = useState("order");
  const [itemsPerPage, setItemsPerPage] = useState(24);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecruiter, setSelectedRecruiter] = useState(null);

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

    const matched = sortedRecruiters.filter((recruiter) => {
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

    if (sortBy === "name-asc") {
      return [...matched].sort((a, b) =>
        (a.companyName || "").localeCompare(b.companyName || "")
      );
    }
    if (sortBy === "name-desc") {
      return [...matched].sort((a, b) =>
        (b.companyName || "").localeCompare(a.companyName || "")
      );
    }
    return matched;
  }, [sortedRecruiters, search, categoryFilter, sortBy]);

  const totalPages = Math.ceil(filteredRecruiters.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentRecruiters = filteredRecruiters.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const hasActiveFilters =
    Boolean(search.trim()) || categoryFilter !== "All" || sortBy !== "order";

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("All");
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
    return tags;
  }, [search, categoryFilter]);

  const selectedModalIndex = useMemo(() => {
    if (!selectedRecruiter) return -1;
    return filteredRecruiters.findIndex(
      (item, idx) =>
        (item._id || item.id || `rec-${idx}`) ===
        (selectedRecruiter._id || selectedRecruiter.id)
    );
  }, [selectedRecruiter, filteredRecruiters]);

  const websiteCount = useMemo(
    () => sortedRecruiters.filter((r) => Boolean(r.website)).length,
    [sortedRecruiters]
  );

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    const gridEl = document.getElementById("recruiters-directory-view");
    if (gridEl) {
      gridEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollToDirectory = () => {
    const gridEl = document.getElementById("recruiters-directory-view");
    if (gridEl) {
      gridEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="major-public-hero">
      <div className="major-hero-grid">
        <div className="major-public-hero-content">
          <span className="major-hero-eyebrow">Corporate Partnerships</span>
          <h1>Major Recruiters &amp; Industry Partners</h1>
          <p>
            Leading enterprises, global technology innovators, and core
            engineering employers recruiting talent from IMS Engineering
            College.
          </p>

          <div className="major-hero-actions">
            <button
              type="button"
              className="major-hero-btn is-primary"
              onClick={scrollToDirectory}
            >
              Explore Recruiters <FaArrowRight />
            </button>
            <Link
              to="/Placements/PlacementsRecords"
              className="major-hero-btn is-secondary"
            >
              Placement Records <FaArrowRight />
            </Link>
            <Link
              to="/placements/shining-stars"
              className="major-hero-btn is-secondary"
            >
              <FaTrophy /> Shining Stars
            </Link>
          </div>
        </div>

        <aside
          className="major-hero-panel"
          aria-label="Corporate Partnerships Snapshot"
        >
          <div className="major-hero-panel-head">
            <span>Recruiter Network</span>
            <span className="major-hero-panel-pill">Industry Connect</span>
          </div>

          <div className="major-hero-panel-stats">
            <div className="major-panel-stat">
              <strong>{sortedRecruiters.length}</strong>
              <span>Partners</span>
            </div>
            <div className="major-panel-stat">
              <strong>{Math.max(categoryCounts.length - 1, 0)}</strong>
              <span>Categories</span>
            </div>
            <div className="major-panel-stat">
              <strong>{websiteCount}</strong>
              <span>Portals</span>
            </div>
          </div>

          <p className="major-hero-panel-note">
            Long-standing campus hiring collaborations spanning IT services,
            product engineering, consulting, and core manufacturing sectors.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <main className="major-public-page">
        {renderHero()}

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
      {/* ================= Hero Banner (Solid #002147 Navy + 2-Col Snapshot Panel) ================= */}
      {renderHero()}

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="major-public-content">
        <div className="major-recruiters-container">
          {error && (
            <div className="major-error-banner" role="alert">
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
                <span className="major-section-eyebrow">Industry Alliances</span>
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
                <span className="major-section-eyebrow">Corporate Connect</span>
                <h2>Our Major Recruiters</h2>
                <p>
                  Search and explore partner organizations across sectors hiring
                  IMSEC students.
                </p>
              </div>

              <div className="major-head-controls">
                <div className="major-count-chip">
                  <FaBuilding />
                  <span>
                    Showing <strong>{filteredRecruiters.length}</strong> of{" "}
                    {sortedRecruiters.length}
                  </span>
                </div>

                {sortedRecruiters.length > 0 && (
                  <>
                    <select
                      className="major-sort-select"
                      aria-label="Sort recruiters"
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value);
                        setCurrentPage(1);
                      }}
                    >
                      <option value="order">Sort: Default Order</option>
                      <option value="name-asc">Name: A to Z</option>
                      <option value="name-desc">Name: Z to A</option>
                    </select>

                    <select
                      className="major-sort-select"
                      aria-label="Recruiters per page"
                      value={itemsPerPage}
                      onChange={(e) => {
                        setItemsPerPage(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                    >
                      <option value={12}>12 / page</option>
                      <option value={24}>24 / page</option>
                      <option value={48}>48 / page</option>
                    </select>
                  </>
                )}
              </div>
            </div>

            {sortedRecruiters.length > 0 && (
              <div className="major-filter-bar">
                <div className="major-search-row">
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

                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="major-reset-btn"
                      onClick={clearFilters}
                    >
                      <FaTimes /> Clear All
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
                  </div>
                )}

                {activeFilterTags.length > 0 && (
                  <div className="major-active-tags" aria-label="Active filters">
                    {activeFilterTags.map((tag) => (
                      <button
                        key={tag.key}
                        type="button"
                        className="major-active-tag"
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
                    className="major-retry-btn mt-3"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="major-recruiter-grid">
                {currentRecruiters.map((recruiter, index) => {
                  const categoryLabel = getCategoryLabel(recruiter.category);

                  return (
                    <article
                      className="major-recruiter-card"
                      key={recruiter._id || recruiter.id || `rec-${index}`}
                    >
                      <button
                        type="button"
                        className="major-recruiter-logo"
                        onClick={() => setSelectedRecruiter(recruiter)}
                        aria-label={`View details for ${recruiter.companyName}`}
                      >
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
                            {categoryLabel}
                          </span>
                        )}
                        <span className="major-recruiter-quickview">
                          <FaEye /> Quick View
                        </span>
                      </button>

                      <div className="major-recruiter-body">
                        <h3>{recruiter.companyName}</h3>

                        {recruiter.description && (
                          <p className="major-recruiter-description">
                            {recruiter.description}
                          </p>
                        )}

                        <div className="major-recruiter-actions">
                          {recruiter.website ? (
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
                          ) : (
                            <button
                              type="button"
                              className="major-recruiter-website is-details"
                              onClick={() => setSelectedRecruiter(recruiter)}
                            >
                              <FaEye />
                              <span>View Profile</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {filteredRecruiters.length > itemsPerPage && (
              <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2 major-pagination-wrapper">
                <span className="major-pagination-summary">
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
            <div className="major-cta-copy">
              <span className="major-cta-badge">Campus Recruitment Drive</span>
              <h3>Invite Your Organization to Campus</h3>
              <p>
                IMSEC welcomes industry leaders for full-time campus hiring,
                internship drives, technical mentoring, and collaborative
                innovation programs.
              </p>
            </div>

            <div className="major-cta-actions">
              <Link
                to="/Placements/PlacementsRecords"
                className="major-cta-btn is-gold"
              >
                Placement Records <FaArrowRight />
              </Link>
              <Link
                to="/placements/shining-stars"
                className="major-cta-btn is-outline"
              >
                <FaTrophy /> Shining Stars
              </Link>
              <Link to="/Placements/CDCTeam" className="major-cta-btn is-outline">
                Contact CDC Team
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ================= Recruiter Detail Modal ================= */}
      <Modal
        show={Boolean(selectedRecruiter)}
        onHide={() => setSelectedRecruiter(null)}
        centered
        size="lg"
        dialogClassName="major-detail-modal"
      >
        {selectedRecruiter && (
          <>
            <Modal.Header closeButton>
              <div>
                <small>
                  {getCategoryLabel(selectedRecruiter.category)} Profile
                </small>
                <Modal.Title>{selectedRecruiter.companyName}</Modal.Title>
              </div>
            </Modal.Header>

            <Modal.Body>
              <div className="major-modal-profile">
                <div className="major-modal-logo">
                  {selectedRecruiter.logo ? (
                    <img
                      src={selectedRecruiter.logo}
                      alt={
                        selectedRecruiter.logoAlt ||
                        selectedRecruiter.companyName
                      }
                    />
                  ) : (
                    <FaBuilding />
                  )}
                </div>

                <div className="major-modal-identity">
                  <span className="major-modal-badge">
                    {getCategoryLabel(selectedRecruiter.category)}
                  </span>
                  <h3>{selectedRecruiter.companyName}</h3>
                  {selectedRecruiter.website && (
                    <a
                      href={normalizeWebsiteUrl(selectedRecruiter.website)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="major-modal-site-link"
                    >
                      <FaGlobe />
                      <span>{selectedRecruiter.website}</span>
                      <FaExternalLinkAlt />
                    </a>
                  )}
                </div>
              </div>

              <div className="major-modal-description-box">
                <h4>Organization Overview</h4>
                <p>
                  {selectedRecruiter.description ||
                    `${selectedRecruiter.companyName} is a valued corporate partner collaborating with IMS Engineering College for campus recruitment and industry engagement.`}
                </p>
              </div>
            </Modal.Body>

            <Modal.Footer>
              <div className="major-modal-nav">
                <button
                  type="button"
                  className="major-modal-nav-btn"
                  disabled={selectedModalIndex <= 0}
                  onClick={() =>
                    selectedModalIndex > 0 &&
                    setSelectedRecruiter(
                      filteredRecruiters[selectedModalIndex - 1]
                    )
                  }
                >
                  <FaChevronLeft /> Previous
                </button>
                <span className="major-modal-pos">
                  {selectedModalIndex >= 0
                    ? `${selectedModalIndex + 1} of ${filteredRecruiters.length}`
                    : ""}
                </span>
                <button
                  type="button"
                  className="major-modal-nav-btn"
                  disabled={
                    selectedModalIndex < 0 ||
                    selectedModalIndex >= filteredRecruiters.length - 1
                  }
                  onClick={() =>
                    selectedModalIndex >= 0 &&
                    selectedModalIndex < filteredRecruiters.length - 1 &&
                    setSelectedRecruiter(
                      filteredRecruiters[selectedModalIndex + 1]
                    )
                  }
                >
                  Next <FaChevronRight />
                </button>
              </div>

              <div className="major-modal-footer-actions">
                {selectedRecruiter.website && (
                  <a
                    href={normalizeWebsiteUrl(selectedRecruiter.website)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="major-modal-visit-btn"
                  >
                    <FaGlobe /> Visit Website <FaExternalLinkAlt />
                  </a>
                )}
                <button
                  type="button"
                  className="major-modal-close-btn"
                  onClick={() => setSelectedRecruiter(null)}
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

export default OurRecruiters;

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Form, Pagination, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBookOpen,
  FaCalendarAlt,
  FaChartBar,
  FaCheckCircle,
  FaDatabase,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaGlobe,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";

import {
  getConferencePaperContent,
  getConferencePapers,
} from "../../services/conferencePaperService";

import "./ConferencePublications.css";

const defaultContent = {
  heroTitle: "Conference Publications",
  sectionTag: "RESEARCH DISSEMINATION",
  sectionTitle: "Conference Publications",
  aboutImage:
    "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=1200&q=80",
  aboutDescriptionOne:
    "IMS Engineering College encourages faculty members, research scholars and students to present their research findings at prestigious national and international conferences.",
  aboutDescriptionTwo:
    "Conference publications provide opportunities for knowledge sharing, networking with researchers, industry collaboration and showcasing innovative research at globally recognized platforms.",
  statistics: [
    { number: "450+", title: "Conference Publications" },
    { number: "180+", title: "Scopus Indexed" },
    { number: "270+", title: "Non-Scopus" },
    { number: "95+", title: "International Conferences" },
  ],
  timeline: [
    { year: 2021, count: "60 Papers" },
    { year: 2022, count: "95 Papers" },
    { year: 2023, count: "120 Papers" },
    { year: 2024, count: "175 Papers" },
  ],
  conferenceCategories: [
    "IEEE Conferences",
    "Springer Conferences",
    "ACM Conferences",
    "Elsevier Conferences",
    "International Conferences",
    "National Conferences",
  ],
  indexingDatabases: [
    "Scopus",
    "Web of Science",
    "IEEE Xplore",
    "SpringerLink",
    "ACM Digital Library",
    "Google Scholar",
  ],
  ctaTitle: "Present Research. Build Global Connections.",
  ctaDescription:
    "IMS Engineering College encourages researchers to present innovative ideas in prestigious national and international conferences, promoting collaboration, academic excellence, and global visibility.",
};

const formatTimelineCount = (countValue) => {
  const text = String(countValue || "").trim();
  if (!text) return "0 Papers";
  return /paper|publication/i.test(text) ? text : `${text} Papers`;
};

const ConferencePublications = () => {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");
  const [indexingFilter, setIndexingFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [conferencePapers, setConferencePapers] = useState([]);
  const [content, setContent] = useState(defaultContent);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const fetchPageData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [papersRes, contentRes] = await Promise.allSettled([
        getConferencePapers(),
        getConferencePaperContent(),
      ]);

      if (papersRes.status === "fulfilled") {
        const raw =
          papersRes.value?.data?.data || papersRes.value?.data || [];
        const activePapers = (Array.isArray(raw) ? raw : []).filter(
          (item) => item.status !== "Inactive"
        );
        setConferencePapers(activePapers);
      }

      if (contentRes.status === "fulfilled") {
        const contentData =
          contentRes.value?.data?.data || contentRes.value?.data || {};
        setContent({
          ...defaultContent,
          ...contentData,
        });
      }

      if (
        papersRes.status === "rejected" &&
        contentRes.status === "rejected"
      ) {
        setError("Failed to load conference data. Please try again later.");
      } else if (papersRes.status === "rejected") {
        setError("Unable to load conference papers directory right now.");
      }
    } catch (err) {
      console.error("Error fetching conference publications data:", err);
      setError("Failed to load conference data. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPageData();
  }, [fetchPageData]);

  const departmentOptions = useMemo(
    () => [
      "All",
      ...new Set(
        conferencePapers.map((item) => item.department).filter(Boolean)
      ),
    ],
    [conferencePapers]
  );

  const yearOptions = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(
          conferencePapers
            .map((item) => item.publicationYear)
            .filter(
              (year) => year !== undefined && year !== null && year !== ""
            )
            .map(String)
        )
      ).sort((a, b) => Number(b) - Number(a)),
    ],
    [conferencePapers]
  );

  const indexingOptions = useMemo(
    () => [
      "All",
      ...new Set(
        conferencePapers.map((item) => item.indexingDatabase).filter(Boolean)
      ),
    ],
    [conferencePapers]
  );

  const hasActiveFilters =
    Boolean(search.trim()) ||
    departmentFilter !== "All" ||
    yearFilter !== "All" ||
    indexingFilter !== "All";

  const clearFilters = () => {
    setSearch("");
    setDepartmentFilter("All");
    setYearFilter("All");
    setIndexingFilter("All");
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const filteredConference = useMemo(() => {
    const term = search.trim().toLowerCase();

    const list = conferencePapers.filter((item) => {
      const matchesSearch =
        !term ||
        [
          item.paperTitle,
          item.authors,
          item.conferenceName,
          item.department,
          item.publisher,
          item.conferenceVenue,
          item.indexingDatabase,
          item.publicationYear,
          item.identifier,
          item.isbn,
          item.doi,
        ]
          .filter((val) => val !== undefined && val !== null && val !== "")
          .some((value) => String(value).toLowerCase().includes(term));

      const matchesDepartment =
        departmentFilter === "All" || item.department === departmentFilter;

      const matchesYear =
        yearFilter === "All" ||
        String(item.publicationYear || "") === yearFilter;

      const matchesIndexing =
        indexingFilter === "All" ||
        item.indexingDatabase === indexingFilter;

      return (
        matchesSearch &&
        matchesDepartment &&
        matchesYear &&
        matchesIndexing
      );
    });

    if (sortBy === "oldest") {
      return [...list].sort((a, b) => {
        const yearDiff =
          Number(a.publicationYear || 0) - Number(b.publicationYear || 0);
        if (yearDiff !== 0) return yearDiff;
        return Number(a.displayOrder || 0) - Number(b.displayOrder || 0);
      });
    }

    if (sortBy === "title-asc") {
      return [...list].sort((a, b) =>
        String(a.paperTitle || "").localeCompare(String(b.paperTitle || ""))
      );
    }

    if (sortBy === "author-asc") {
      return [...list].sort((a, b) =>
        String(a.authors || "").localeCompare(String(b.authors || ""))
      );
    }

    return [...list].sort((a, b) => {
      const yearDiff =
        Number(b.publicationYear || 0) - Number(a.publicationYear || 0);
      if (yearDiff !== 0) return yearDiff;
      return Number(a.displayOrder || 0) - Number(b.displayOrder || 0);
    });
  }, [
    conferencePapers,
    search,
    departmentFilter,
    yearFilter,
    indexingFilter,
    sortBy,
  ]);

  const totalPages = Math.ceil(filteredConference.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentPapers = filteredConference.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    const tableElement = document.getElementById("conference-table-view");
    if (tableElement) {
      tableElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const indexingCount = Math.max(
    content?.indexingDatabases?.length || indexingOptions.length - 1,
    0
  );

  if (loading) {
    return (
      <main className="conference-publications-page">
        <div className="conference-publications-status">
          <Spinner animation="border" role="status" />
          <h3>Loading Conference Publications</h3>
          <p>Fetching national and international conference proceedings...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="conference-publications-page">
      {/* ================= Hero Banner (Solid #002147 + 2-Col Snapshot) ================= */}
      <section className="conference-publications-hero">
        <div className="conf-hero-grid">
          <div className="conference-publications-hero-content">
            <span className="conf-hero-eyebrow">
              {content?.sectionTag || "RESEARCH DISSEMINATION"}
            </span>
            <h1>{content?.heroTitle || "Conference Publications"}</h1>
            <p className="conf-hero-subtitle">
              National &amp; International Proceedings Directory
            </p>
            <p className="conf-hero-lead">
              National and international conference proceedings, peer-reviewed
              technical papers, and global academic collaborations by IMS
              Engineering College faculty and researchers.
            </p>

            <div className="conf-hero-actions">
              <button
                type="button"
                className="conf-hero-btn is-primary"
                onClick={() => scrollToSection("conference-table-view")}
              >
                <span>Proceedings Directory</span>
                <FaArrowRight />
              </button>
              {content?.statistics && content.statistics.length > 0 && (
                <button
                  type="button"
                  className="conf-hero-btn is-secondary"
                  onClick={() => scrollToSection("conf-metrics")}
                >
                  <span>Key Metrics</span>
                </button>
              )}
              {content?.conferenceCategories &&
                content.conferenceCategories.length > 0 && (
                  <button
                    type="button"
                    className="conf-hero-btn is-secondary"
                    onClick={() => scrollToSection("conf-platforms")}
                  >
                    <span>Platforms</span>
                  </button>
                )}
              <Link
                to="/Research/ResearchPublications"
                className="conf-hero-btn is-secondary"
              >
                <span>Journals</span>
              </Link>
              <Link
                to="/Research/ResearchPolicy"
                className="conf-hero-btn is-secondary"
              >
                <span>Research Policy</span>
              </Link>
            </div>
          </div>

          <aside
            className="conf-hero-panel"
            aria-label="Conference Publications Snapshot"
          >
            <div className="conf-hero-panel-head">
              <span>CONFERENCE SNAPSHOT</span>
              <span className="conf-hero-panel-pill">LIVE ARCHIVE</span>
            </div>

            <div className="conf-hero-panel-stats">
              <div className="conf-panel-stat">
                <strong>{conferencePapers.length}</strong>
                <span>Papers</span>
              </div>
              <div className="conf-panel-stat">
                <strong>{Math.max(departmentOptions.length - 1, 0)}</strong>
                <span>Departments</span>
              </div>
              <div className="conf-panel-stat">
                <strong>{indexingCount}</strong>
                <span>Platforms</span>
              </div>
            </div>

            <p className="conf-hero-panel-note">
              Peer-reviewed technical papers presented across IEEE, Springer,
              ACM, and Elsevier international scientific venues indexed in Scopus
              and Web of Science.
            </p>
          </aside>
        </div>
      </section>

      {/* ================= Content Area (90% Width) ================= */}
      <section className="conference-publications-content">
        <div className="conference-publications-container">
          {error && (
            <div className="conf-error-banner" role="alert">
              <div className="conf-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="conf-retry-btn"
                onClick={fetchPageData}
              >
                <FaSyncAlt />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* ================= Introduction Highlight Box ================= */}
          <div className="conference-publications-introduction">
            <Row className="align-items-center g-4">
              {content?.aboutImage && (
                <Col lg={5}>
                  <div className="conf-intro-image-frame">
                    <img
                      src={content.aboutImage}
                      alt={content.sectionTitle || "Conference Publications"}
                      className="conf-intro-image"
                    />
                  </div>
                </Col>
              )}

              <Col lg={content?.aboutImage ? 7 : 12}>
                <span className="conf-section-eyebrow">
                  {content?.sectionTag || "RESEARCH DISSEMINATION"}
                </span>
                <h2>{content?.sectionTitle || "Conference Publications"}</h2>
                {content?.aboutDescriptionOne && (
                  <p>{content.aboutDescriptionOne}</p>
                )}
                {content?.aboutDescriptionTwo && (
                  <p>{content.aboutDescriptionTwo}</p>
                )}
                <div className="conf-intro-chips">
                  <span>
                    <FaCheckCircle /> IEEE, Springer &amp; ACM
                  </span>
                  <span>
                    <FaCheckCircle /> Scopus &amp; WoS Indexed
                  </span>
                  <span>
                    <FaCheckCircle /> Global Proceedings
                  </span>
                </div>
              </Col>
            </Row>
          </div>

          {/* ================= Statistics ================= */}
          {content?.statistics && content.statistics.length > 0 && (
            <section
              className="conference-publications-section"
              id="conf-metrics"
            >
              <div className="conf-section-header">
                <span className="conf-section-eyebrow">KEY METRICS</span>
                <h2>Key Conference Metrics</h2>
              </div>
              <Row className="g-3">
                {content.statistics.map((item, index) => (
                  <Col lg={3} md={6} sm={6} key={index}>
                    <div className="conf-stat-card">
                      <div className="conf-stat-icon">
                        <FaChartBar />
                      </div>
                      <h3>{item.number}</h3>
                      <p>{item.title}</p>
                    </div>
                  </Col>
                ))}
              </Row>
            </section>
          )}

          {/* ================= Timeline ================= */}
          {content?.timeline && content.timeline.length > 0 && (
            <section className="conference-publications-section">
              <div className="conf-section-header">
                <span className="conf-section-eyebrow">YEARLY GROWTH</span>
                <h2>Conference Timeline</h2>
              </div>
              <Row className="g-3">
                {content.timeline.map((item, index) => (
                  <Col lg={3} md={6} sm={6} key={index}>
                    <div className="conf-timeline-card">
                      <div className="conf-timeline-icon">
                        <FaCalendarAlt />
                      </div>
                      <h4>{item.year}</h4>
                      <p>{formatTimelineCount(item.count || item.papers)}</p>
                    </div>
                  </Col>
                ))}
              </Row>
            </section>
          )}

          {/* ================= Indexing Databases ================= */}
          {content?.indexingDatabases &&
            content.indexingDatabases.length > 0 && (
              <section className="conference-publications-section">
                <div className="conf-section-header">
                  <span className="conf-section-eyebrow">GLOBAL INDEXING</span>
                  <h2>Recognized Indexing Databases</h2>
                </div>
                <Row className="g-3">
                  {content.indexingDatabases.map((db, index) => (
                    <Col lg={4} md={6} sm={6} key={index}>
                      <div className="conf-category-card">
                        <div className="conf-category-icon">
                          <FaDatabase />
                        </div>
                        <div>
                          <span className="conf-card-kicker">Indexed In</span>
                          <h5>{db}</h5>
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              </section>
            )}

          {/* ================= Conference Categories ================= */}
          {content?.conferenceCategories &&
            content.conferenceCategories.length > 0 && (
              <section
                className="conference-publications-section"
                id="conf-platforms"
              >
                <div className="conf-section-header">
                  <span className="conf-section-eyebrow">
                    PUBLICATION VENUES
                  </span>
                  <h2>Conference Publication Platforms</h2>
                </div>
                <Row className="g-3">
                  {content.conferenceCategories.map((item, index) => (
                    <Col lg={4} md={6} sm={6} key={index}>
                      <div className="conf-category-card">
                        <div className="conf-category-icon">
                          <FaGlobe />
                        </div>
                        <div>
                          <span className="conf-card-kicker">Platform</span>
                          <h5>{item}</h5>
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              </section>
            )}

          {/* ================= Directory Table Section ================= */}
          <section
            className="conference-publications-section"
            id="conference-table-view"
          >
            <div className="conf-directory-head">
              <div className="conf-section-header mb-0">
                <span className="conf-section-eyebrow">
                  PROCEEDINGS ARCHIVE
                </span>
                <h2>Conference Papers Directory</h2>
              </div>

              <div className="conf-head-controls">
                {conferencePapers.length > 1 && (
                  <label className="conf-sort-control">
                    <span>Sort</span>
                    <select
                      className="conf-sort-select"
                      aria-label="Sort conference papers"
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value);
                        setCurrentPage(1);
                      }}
                    >
                      <option value="newest">Latest Year First</option>
                      <option value="oldest">Oldest Year First</option>
                      <option value="title-asc">Title: A to Z</option>
                      <option value="author-asc">Authors: A to Z</option>
                    </select>
                  </label>
                )}

                <div className="conf-count-chip">
                  <FaBookOpen />
                  <span>
                    Showing <strong>{filteredConference.length}</strong> of{" "}
                    {conferencePapers.length}
                  </span>
                </div>
              </div>
            </div>

            <p className="conf-directory-desc">
              Search and access conference proceedings and technical papers
              presented by faculty members and students at national and
              international scientific conferences.
            </p>

            {/* Filter & Search Toolbar */}
            <div className="conf-search-wrapper">
              <Row className="g-3 align-items-center">
                <Col lg={5} md={12}>
                  <div className="conf-search-box">
                    <FaSearch className="conf-search-icon" />
                    <input
                      type="text"
                      placeholder="Search by paper title, author, conference, department, or DOI..."
                      aria-label="Search conference publications"
                      value={search}
                      onChange={handleSearchChange}
                    />
                    {search && (
                      <button
                        type="button"
                        className="conf-search-clear-btn"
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

                <Col lg={3} md={4} sm={6}>
                  <Form.Select
                    aria-label="Filter by department"
                    value={departmentFilter}
                    onChange={(e) => {
                      setDepartmentFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    {departmentOptions.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept === "All" ? "All Departments" : dept}
                      </option>
                    ))}
                  </Form.Select>
                </Col>

                <Col lg={2} md={4} sm={6}>
                  <Form.Select
                    aria-label="Filter by year"
                    value={yearFilter}
                    onChange={(e) => {
                      setYearFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    {yearOptions.map((year) => (
                      <option key={year} value={year}>
                        {year === "All" ? "All Years" : year}
                      </option>
                    ))}
                  </Form.Select>
                </Col>

                <Col lg={2} md={4} sm={12}>
                  <Form.Select
                    aria-label="Filter by indexing database"
                    value={indexingFilter}
                    onChange={(e) => {
                      setIndexingFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    {indexingOptions.map((db) => (
                      <option key={db} value={db}>
                        {db === "All" ? "All Indexing" : db}
                      </option>
                    ))}
                  </Form.Select>
                </Col>
              </Row>

              {(indexingOptions.length > 2 || hasActiveFilters) && (
                <div className="conf-indexing-pills">
                  {indexingOptions.length > 2 &&
                    indexingOptions.map((db) => (
                      <button
                        key={db}
                        type="button"
                        className={`conf-indexing-pill ${
                          indexingFilter === db ? "is-active" : ""
                        }`}
                        onClick={() => {
                          setIndexingFilter(db);
                          setCurrentPage(1);
                        }}
                      >
                        {db}
                      </button>
                    ))}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="conf-reset-pills-btn"
                      onClick={clearFilters}
                    >
                      Clear All
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Table */}
            <div className="conf-table-container">
              <table className="conf-table">
                <thead>
                  <tr>
                    <th className="text-center" style={{ width: "64px" }}>
                      S.No.
                    </th>
                    <th>Paper Title</th>
                    <th>Author(s)</th>
                    <th>Department</th>
                    <th>Conference Name</th>
                    <th className="text-center" style={{ width: "90px" }}>
                      Year
                    </th>
                    <th className="text-center" style={{ width: "140px" }}>
                      ISBN / ISSN / DOI
                    </th>
                    <th className="text-center" style={{ width: "130px" }}>
                      Indexing
                    </th>
                    <th className="text-center" style={{ width: "110px" }}>
                      Access
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentPapers.length > 0 ? (
                    currentPapers.map((item, index) => (
                      <tr key={item._id || item.id || index}>
                        <td className="text-center conf-sn-cell">
                          {String(indexOfFirstItem + index + 1).padStart(
                            2,
                            "0"
                          )}
                        </td>
                        <td className="conf-title-cell">{item.paperTitle}</td>
                        <td>{item.authors}</td>
                        <td>
                          {item.department ? (
                            <span className="conf-dept-pill">
                              {item.department}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>
                          <div>{item.conferenceName}</div>
                          {(item.publisher || item.conferenceVenue) && (
                            <div className="conf-submeta">
                              {[item.publisher, item.conferenceVenue]
                                .filter(Boolean)
                                .join(" • ")}
                            </div>
                          )}
                        </td>
                        <td className="text-center">
                          <span className="conf-year-pill">
                            {item.publicationYear}
                          </span>
                        </td>
                        <td className="text-center">
                          {item.identifier || item.isbn || item.doi || "—"}
                        </td>
                        <td className="text-center">
                          <span className="conf-badge">
                            {item.indexingDatabase || "Non-Scopus"}
                          </span>
                        </td>
                        <td className="text-center">
                          {item.paperLink && item.paperLink !== "#" ? (
                            <a
                              href={item.paperLink}
                              target="_blank"
                              rel="noreferrer"
                              className="conf-view-link"
                            >
                              <span>View</span>
                              <FaExternalLinkAlt />
                            </a>
                          ) : (
                            <span className="text-muted small">N/A</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="9" className="conf-empty-cell">
                        <div className="conf-empty-state">
                          <FaBookOpen />
                          <h5>
                            {conferencePapers.length === 0
                              ? "No Conference Papers Published Yet"
                              : "No Conference Publications Found"}
                          </h5>
                          <p>
                            {conferencePapers.length === 0
                              ? "Published conference proceedings will appear here once added."
                              : "Try clearing your search term or adjusting the selected filters."}
                          </p>
                          {hasActiveFilters && (
                            <button
                              type="button"
                              className="conf-retry-btn"
                              onClick={clearFilters}
                            >
                              Clear Filters
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {filteredConference.length > itemsPerPage && (
              <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2 conf-pagination-wrapper">
                <span className="text-muted small">
                  Showing {indexOfFirstItem + 1} to{" "}
                  {Math.min(indexOfLastItem, filteredConference.length)} of{" "}
                  {filteredConference.length} entries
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

          {/* ================= CTA Banner ================= */}
          {content?.ctaTitle && (
            <div className="conf-cta-banner">
              <div className="conf-cta-copy">
                <span className="conf-cta-badge">GLOBAL COLLABORATION</span>
                <h3>{content.ctaTitle}</h3>
                {content.ctaDescription && <p>{content.ctaDescription}</p>}
              </div>

              <div className="conf-cta-actions">
                <Link
                  to="/Research/ResearchPublications"
                  className="conf-cta-btn is-gold"
                >
                  <span>Journal Publications</span>
                  <FaArrowRight />
                </Link>
                <Link
                  to="/Research/BooksBookChapters"
                  className="conf-cta-btn is-outline"
                >
                  <span>Books &amp; Chapters</span>
                </Link>
                <Link
                  to="/Research/Patents"
                  className="conf-cta-btn is-outline"
                >
                  <span>Patents</span>
                </Link>
                <Link
                  to="/Research/About"
                  className="conf-cta-btn is-outline"
                >
                  <span>Research @ IMSEC</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default ConferencePublications;

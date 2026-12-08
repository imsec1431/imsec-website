import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Form, Pagination, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBookOpen,
  FaCalendarAlt,
  FaChartBar,
  FaCheckCircle,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaGlobe,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";

import {
  getPublicBookContent,
  getPublicBooks,
} from "../../services/bookService";

import "./BooksBookChapters.css";

const defaultContent = {
  heroTitle: "Books & Book Chapters",
  sectionTag: "KNOWLEDGE CREATION",
  sectionTitle: "Books & Book Chapters",
  aboutImage:
    "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1200&q=80",
  aboutDescriptionOne:
    "IMS Engineering College encourages faculty members and researchers to publish books, edited volumes, and book chapters through reputed national and international publishers.",
  aboutDescriptionTwo:
    "Books and book chapters reflect the academic expertise of our faculty and contribute to knowledge dissemination, innovation, and global research impact.",
  statistics: [
    { number: "120+", title: "Books Published" },
    { number: "280+", title: "Book Chapters" },
    { number: "45+", title: "International Publishers" },
    { number: "18+", title: "National Publishers" },
  ],
  timeline: [
    { year: 2021, count: "22 Publications" },
    { year: 2022, count: "35 Publications" },
    { year: 2023, count: "48 Publications" },
    { year: 2024, count: "61 Publications" },
  ],
  categories: [
    "Books",
    "Book Chapters",
    "Edited Books",
    "E-Books",
    "International Publications",
    "National Publications",
  ],
  ctaTitle: "Inspire Through Knowledge. Publish Your Research.",
  ctaDescription:
    "IMS Engineering College encourages researchers and academicians to publish books and book chapters with recognized global and national publishing houses.",
};

const formatTimelineCount = (countValue) => {
  const text = String(countValue || "").trim();
  if (!text) return "0 Publications";
  return /publication|book|chapter/i.test(text) ? text : `${text} Publications`;
};

const BooksBookChapters = () => {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [books, setBooks] = useState([]);
  const [content, setContent] = useState(defaultContent);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const fetchPageData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [booksRes, contentRes] = await Promise.allSettled([
        getPublicBooks(),
        getPublicBookContent(),
      ]);

      if (booksRes.status === "fulfilled") {
        const raw = Array.isArray(booksRes.value) ? booksRes.value : [];
        setBooks(raw.filter((item) => item.status !== "Inactive"));
      }

      if (contentRes.status === "fulfilled" && contentRes.value) {
        setContent({
          ...defaultContent,
          ...contentRes.value,
        });
      }

      if (
        booksRes.status === "rejected" &&
        contentRes.status === "rejected"
      ) {
        setError("Failed to load publications. Please try again later.");
      } else if (booksRes.status === "rejected") {
        setError("Unable to load books and chapters directory right now.");
      }
    } catch (err) {
      console.error("Error fetching Books & Book Chapters data:", err);
      setError("Failed to load publications. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPageData();
  }, [fetchPageData]);

  const typeOptions = useMemo(
    () => [
      "All",
      ...new Set(books.map((item) => item.type).filter(Boolean)),
    ],
    [books]
  );

  const departmentOptions = useMemo(
    () => [
      "All",
      ...new Set(books.map((item) => item.department).filter(Boolean)),
    ],
    [books]
  );

  const yearOptions = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(
          books
            .map((item) => item.publicationYear)
            .filter(
              (year) => year !== undefined && year !== null && year !== ""
            )
            .map(String)
        )
      ).sort((a, b) => Number(b) - Number(a)),
    ],
    [books]
  );

  const publisherCount = useMemo(
    () => new Set(books.map((item) => item.publisher).filter(Boolean)).size,
    [books]
  );

  const hasActiveFilters =
    Boolean(search.trim()) ||
    typeFilter !== "All" ||
    departmentFilter !== "All" ||
    yearFilter !== "All";

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("All");
    setDepartmentFilter("All");
    setYearFilter("All");
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const filteredBooks = useMemo(() => {
    const term = search.trim().toLowerCase();

    const list = books.filter((item) => {
      const matchesSearch =
        !term ||
        [
          item.title,
          item.authors,
          item.publisher,
          item.department,
          item.type,
          item.publicationYear,
          item.isbn,
          item.doi,
        ]
          .filter((val) => val !== undefined && val !== null && val !== "")
          .some((value) => String(value).toLowerCase().includes(term));

      const matchesType = typeFilter === "All" || item.type === typeFilter;

      const matchesDepartment =
        departmentFilter === "All" || item.department === departmentFilter;

      const matchesYear =
        yearFilter === "All" ||
        String(item.publicationYear || "") === yearFilter;

      return (
        matchesSearch && matchesType && matchesDepartment && matchesYear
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
        String(a.title || "").localeCompare(String(b.title || ""))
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
  }, [books, search, typeFilter, departmentFilter, yearFilter, sortBy]);

  const totalPages = Math.ceil(filteredBooks.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentBooks = filteredBooks.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    const tableElement = document.getElementById("books-table-view");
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

  if (loading) {
    return (
      <main className="books-chapters-page">
        <div className="books-chapters-status">
          <Spinner animation="border" role="status" />
          <h3>Loading Books &amp; Chapters</h3>
          <p>Fetching authored textbooks, edited volumes, and chapters...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="books-chapters-page">
      {/* ================= Hero Banner (Solid #002147 + 2-Col Snapshot) ================= */}
      <section className="books-chapters-hero">
        <div className="book-hero-grid">
          <div className="books-chapters-hero-content">
            <span className="book-hero-eyebrow">
              {content.sectionTag || "KNOWLEDGE CREATION"}
            </span>
            <h1>{content.heroTitle || "Books & Book Chapters"}</h1>
            <p className="book-hero-subtitle">
              Authored Textbooks, Edited Volumes &amp; Reference Chapters
            </p>
            <p className="book-hero-lead">
              Authored textbooks, edited volumes, monographs, and specialized
              book chapters published by IMS Engineering College faculty with
              reputed national and international publishing houses.
            </p>

            <div className="book-hero-actions">
              <button
                type="button"
                className="book-hero-btn is-primary"
                onClick={() => scrollToSection("books-table-view")}
              >
                <span>Books Directory</span>
                <FaArrowRight />
              </button>
              {content.statistics && content.statistics.length > 0 && (
                <button
                  type="button"
                  className="book-hero-btn is-secondary"
                  onClick={() => scrollToSection("books-metrics")}
                >
                  <span>Key Metrics</span>
                </button>
              )}
              {content.categories && content.categories.length > 0 && (
                <button
                  type="button"
                  className="book-hero-btn is-secondary"
                  onClick={() => scrollToSection("books-categories")}
                >
                  <span>Categories</span>
                </button>
              )}
              <Link
                to="/Research/ResearchPublications"
                className="book-hero-btn is-secondary"
              >
                <span>Journals</span>
              </Link>
              <Link
                to="/Research/Patents"
                className="book-hero-btn is-secondary"
              >
                <span>Patents</span>
              </Link>
            </div>
          </div>

          <aside
            className="book-hero-panel"
            aria-label="Books Catalogue Snapshot"
          >
            <div className="book-hero-panel-head">
              <span>CATALOGUE SNAPSHOT</span>
              <span className="book-hero-panel-pill">LIVE ARCHIVE</span>
            </div>

            <div className="book-hero-panel-stats">
              <div className="book-panel-stat">
                <strong>{books.length}</strong>
                <span>Titles</span>
              </div>
              <div className="book-panel-stat">
                <strong>{publisherCount}</strong>
                <span>Publishers</span>
              </div>
              <div className="book-panel-stat">
                <strong>{Math.max(typeOptions.length - 1, 0)}</strong>
                <span>Formats</span>
              </div>
            </div>

            <p className="book-hero-panel-note">
              Scholarly books, edited collections, and domain reference chapters
              reflecting multidisciplinary academic expertise across IMSEC
              departments.
            </p>
          </aside>
        </div>
      </section>

      {/* ================= Content Area (90% Width) ================= */}
      <section className="books-chapters-content">
        <div className="books-chapters-container">
          {error && (
            <div className="book-error-banner" role="alert">
              <div className="book-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="book-retry-btn"
                onClick={fetchPageData}
              >
                <FaSyncAlt />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* ================= Introduction Highlight Box ================= */}
          <div className="books-chapters-introduction">
            <Row className="align-items-center g-4">
              {content.aboutImage && (
                <Col lg={5}>
                  <div className="book-intro-image-frame">
                    <img
                      src={content.aboutImage}
                      alt={content.sectionTitle || "Books & Book Chapters"}
                      className="book-intro-image"
                    />
                  </div>
                </Col>
              )}

              <Col lg={content.aboutImage ? 7 : 12}>
                <span className="book-section-eyebrow">
                  {content.sectionTag || "KNOWLEDGE CREATION"}
                </span>
                <h2>{content.sectionTitle || "Books & Book Chapters"}</h2>
                {content.aboutDescriptionOne && (
                  <p>{content.aboutDescriptionOne}</p>
                )}
                {content.aboutDescriptionTwo && (
                  <p>{content.aboutDescriptionTwo}</p>
                )}
                <div className="book-intro-chips">
                  <span>
                    <FaCheckCircle /> Authored &amp; Edited Books
                  </span>
                  <span>
                    <FaCheckCircle /> Specialized Book Chapters
                  </span>
                  <span>
                    <FaCheckCircle /> Global Publishers
                  </span>
                </div>
              </Col>
            </Row>
          </div>

          {/* ================= Statistics ================= */}
          {content.statistics && content.statistics.length > 0 && (
            <section className="books-chapters-section" id="books-metrics">
              <div className="book-section-header">
                <span className="book-section-eyebrow">KEY METRICS</span>
                <h2>Key Publication Statistics</h2>
              </div>
              <Row className="g-3">
                {content.statistics.map((item, index) => (
                  <Col lg={3} md={6} sm={6} key={index}>
                    <div className="book-stat-card">
                      <div className="book-stat-icon">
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

          {/* ================= Publication Timeline ================= */}
          {content.timeline && content.timeline.length > 0 && (
            <section className="books-chapters-section">
              <div className="book-section-header">
                <span className="book-section-eyebrow">YEARLY GROWTH</span>
                <h2>Publication Timeline</h2>
              </div>
              <Row className="g-3">
                {content.timeline.map((item, index) => (
                  <Col lg={3} md={6} sm={6} key={index}>
                    <div className="book-timeline-card">
                      <div className="book-timeline-icon">
                        <FaCalendarAlt />
                      </div>
                      <h4>{item.year}</h4>
                      <p>{formatTimelineCount(item.count)}</p>
                    </div>
                  </Col>
                ))}
              </Row>
            </section>
          )}

          {/* ================= Publication Categories ================= */}
          {content.categories && content.categories.length > 0 && (
            <section
              className="books-chapters-section"
              id="books-categories"
            >
              <div className="book-section-header">
                <span className="book-section-eyebrow">PUBLICATION TYPES</span>
                <h2>Books &amp; Publications Collection</h2>
              </div>
              <Row className="g-3">
                {content.categories.map((item, index) => (
                  <Col lg={4} md={6} sm={6} key={index}>
                    <div className="book-category-card">
                      <div className="book-category-icon">
                        <FaGlobe />
                      </div>
                      <div>
                        <span className="book-card-kicker">Category</span>
                        <h5>{item}</h5>
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            </section>
          )}

          {/* ================= Table Section ================= */}
          <section className="books-chapters-section" id="books-table-view">
            <div className="book-directory-head">
              <div className="book-section-header mb-0">
                <span className="book-section-eyebrow">CATALOGUE</span>
                <h2>Books &amp; Chapters Directory</h2>
              </div>

              <div className="book-head-controls">
                {books.length > 1 && (
                  <label className="book-sort-control">
                    <span>Sort</span>
                    <select
                      className="book-sort-select"
                      aria-label="Sort books and chapters"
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

                <div className="book-count-chip">
                  <FaBookOpen />
                  <span>
                    Showing <strong>{filteredBooks.length}</strong> of{" "}
                    {books.length}
                  </span>
                </div>
              </div>
            </div>

            <p className="book-directory-desc">
              Explore authored and edited books, textbooks, reference volumes,
              monographs, and specialized book chapters contributed by IMSEC
              faculty across academic disciplines.
            </p>

            {/* Filter & Search Toolbar */}
            <div className="book-search-wrapper">
              <Row className="g-3 align-items-center">
                <Col lg={5} md={12}>
                  <div className="book-search-box">
                    <FaSearch className="book-search-icon" />
                    <input
                      type="text"
                      placeholder="Search by title, author, publisher, department, or ISBN..."
                      aria-label="Search books and chapters"
                      value={search}
                      onChange={handleSearchChange}
                    />
                    {search && (
                      <button
                        type="button"
                        className="book-search-clear-btn"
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

                <Col lg={2} md={4} sm={6}>
                  <Form.Select
                    aria-label="Filter by publication type"
                    value={typeFilter}
                    onChange={(e) => {
                      setTypeFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    {typeOptions.map((type) => (
                      <option key={type} value={type}>
                        {type === "All" ? "All Formats" : type}
                      </option>
                    ))}
                  </Form.Select>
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

                <Col lg={2} md={4} sm={12}>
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
              </Row>

              {(typeOptions.length > 2 || hasActiveFilters) && (
                <div className="book-type-pills">
                  {typeOptions.length > 2 &&
                    typeOptions.map((type) => (
                      <button
                        key={type}
                        type="button"
                        className={`book-type-pill ${
                          typeFilter === type ? "is-active" : ""
                        }`}
                        onClick={() => {
                          setTypeFilter(type);
                          setCurrentPage(1);
                        }}
                      >
                        {type}
                      </button>
                    ))}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="book-reset-pills-btn"
                      onClick={clearFilters}
                    >
                      Clear All
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Table */}
            <div className="book-table-container">
              <table className="book-table">
                <thead>
                  <tr>
                    <th className="text-center" style={{ width: "64px" }}>
                      S.No.
                    </th>
                    <th>Publication Title</th>
                    <th>Author(s)</th>
                    <th className="text-center" style={{ width: "130px" }}>
                      Type
                    </th>
                    <th>Publisher</th>
                    <th className="text-center" style={{ width: "90px" }}>
                      Year
                    </th>
                    <th className="text-center" style={{ width: "130px" }}>
                      ISBN
                    </th>
                    <th className="text-center" style={{ width: "120px" }}>
                      DOI
                    </th>
                    <th className="text-center" style={{ width: "110px" }}>
                      Access
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentBooks.length > 0 ? (
                    currentBooks.map((item, index) => (
                      <tr key={item._id || item.id || index}>
                        <td className="text-center book-sn-cell">
                          {String(indexOfFirstItem + index + 1).padStart(
                            2,
                            "0"
                          )}
                        </td>
                        <td className="book-title-cell">{item.title}</td>
                        <td>
                          <div>{item.authors}</div>
                          {item.department && (
                            <span className="book-dept-pill">
                              {item.department}
                            </span>
                          )}
                        </td>
                        <td className="text-center">
                          <span className="book-type-badge">
                            {item.type || "Book"}
                          </span>
                        </td>
                        <td>{item.publisher}</td>
                        <td className="text-center">
                          <span className="book-year-pill">
                            {item.publicationYear}
                          </span>
                        </td>
                        <td className="text-center">{item.isbn || "—"}</td>
                        <td className="text-center">{item.doi || "—"}</td>
                        <td className="text-center">
                          {item.bookLink && item.bookLink !== "#" ? (
                            <a
                              href={item.bookLink}
                              target="_blank"
                              rel="noreferrer"
                              className="book-view-link"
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
                      <td colSpan="9" className="book-empty-cell">
                        <div className="book-empty-state">
                          <FaBookOpen />
                          <h5>
                            {books.length === 0
                              ? "No Books or Chapters Published Yet"
                              : "No Publications Found"}
                          </h5>
                          <p>
                            {books.length === 0
                              ? "Published books and book chapters will appear here once added."
                              : "Try clearing your search term or adjusting the selected filters."}
                          </p>
                          {hasActiveFilters && (
                            <button
                              type="button"
                              className="book-retry-btn"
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
            {filteredBooks.length > itemsPerPage && (
              <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2 book-pagination-wrapper">
                <span className="text-muted small">
                  Showing {indexOfFirstItem + 1} to{" "}
                  {Math.min(indexOfLastItem, filteredBooks.length)} of{" "}
                  {filteredBooks.length} entries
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
          {content.ctaTitle && (
            <div className="book-cta-banner">
              <div className="book-cta-copy">
                <span className="book-cta-badge">ACADEMIC AUTHORSHIP</span>
                <h3>{content.ctaTitle}</h3>
                {content.ctaDescription && <p>{content.ctaDescription}</p>}
              </div>

              <div className="book-cta-actions">
                <Link
                  to="/Research/ResearchPublications"
                  className="book-cta-btn is-gold"
                >
                  <span>Journal Publications</span>
                  <FaArrowRight />
                </Link>
                <Link
                  to="/Research/ConferencePublications"
                  className="book-cta-btn is-outline"
                >
                  <span>Conferences</span>
                </Link>
                <Link
                  to="/Research/Patents"
                  className="book-cta-btn is-outline"
                >
                  <span>Patents</span>
                </Link>
                <Link
                  to="/Research/About"
                  className="book-cta-btn is-outline"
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

export default BooksBookChapters;

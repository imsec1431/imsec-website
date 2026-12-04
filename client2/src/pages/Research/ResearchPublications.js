import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Form, Row, Spinner } from "react-bootstrap";
import {
  FaBookOpen,
  FaBuilding,
  FaCalendarAlt,
  FaChartBar,
  FaCheckCircle,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaFileAlt,
  FaGlobe,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";
import {
  getPublicResearchPublicationContent,
  getPublicResearchPublications,
} from "../../services/researchPublicationService";
import "./ResearchPublications.css";

const defaultContent = {
  heroTitle: "Research Publications",
  sectionTag: "RESEARCH EXCELLENCE",
  sectionTitle: "Research Publications",
  aboutImage:
    "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=1200&q=80",
  aboutDescriptionOne:
    "IMS Engineering College actively promotes quality research and encourages faculty members, research scholars and students to publish innovative research in reputed national and international journals.",
  aboutDescriptionTwo:
    "Our publications are indexed in Scopus, Web of Science, UGC CARE, Google Scholar and other recognized indexing databases, reflecting our commitment towards academic excellence and global research impact.",
  statistics: [],
  timeline: [],
  indexingDatabases: [],
  ctaTitle: "Publish with Impact. Inspire Through Research.",
  ctaDescription:
    "IMS Engineering College encourages faculty members, research scholars and students to publish quality research in internationally recognized journals and indexing databases.",
};

const formatTimelineCount = (countValue) => {
  const text = String(countValue || "").trim();
  if (!text) return "0 Publications";
  return /publication/i.test(text) ? text : `${text} Publications`;
};

const ResearchPublications = () => {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");
  const [indexingFilter, setIndexingFilter] = useState("All");
  const [publications, setPublications] = useState([]);
  const [content, setContent] = useState(defaultContent);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadResearchPublications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [journalResult, contentResult] = await Promise.allSettled([
        getPublicResearchPublications(),
        getPublicResearchPublicationContent(),
      ]);

      if (journalResult.status === "fulfilled") {
        setPublications(journalResult.value || []);
      }

      if (contentResult.status === "fulfilled" && contentResult.value) {
        setContent({
          ...defaultContent,
          ...contentResult.value,
        });
      }

      if (
        journalResult.status === "rejected" &&
        contentResult.status === "rejected"
      ) {
        setError("Unable to load research publications right now.");
      } else if (journalResult.status === "rejected") {
        setError(
          journalResult.reason?.response?.data?.message ||
            "Unable to load the publications directory right now."
        );
      }
    } catch (err) {
      console.error("Research Publications Error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load research publications at present."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadResearchPublications();
  }, [loadResearchPublications]);

  const departmentOptions = useMemo(
    () => [
      "All",
      ...new Set(publications.map((item) => item.department).filter(Boolean)),
    ],
    [publications]
  );

  const yearOptions = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(
          publications
            .map((item) => item.publicationYear)
            .filter((year) => year !== undefined && year !== null && year !== "")
            .map(String)
        )
      ).sort((a, b) => Number(b) - Number(a)),
    ],
    [publications]
  );

  const indexingOptions = useMemo(
    () => [
      "All",
      ...new Set(
        publications.map((item) => item.indexingDatabase).filter(Boolean)
      ),
    ],
    [publications]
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
  };

  const filteredPublications = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return publications
      .filter((item) => {
        const matchesSearch =
          !searchText ||
          [
            item.researchPaperTitle,
            item.authors,
            item.journal,
            item.department,
            item.indexingDatabase,
            item.publicationYear,
            item.issn,
          ]
            .filter((val) => val !== undefined && val !== null && val !== "")
            .some((value) => String(value).toLowerCase().includes(searchText));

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
      })
      .sort((a, b) => {
        const yearDiff =
          Number(b.publicationYear || 0) - Number(a.publicationYear || 0);
        if (yearDiff !== 0) return yearDiff;
        return Number(a.displayOrder || 0) - Number(b.displayOrder || 0);
      });
  }, [publications, search, departmentFilter, yearFilter, indexingFilter]);

  if (loading) {
    return (
      <main className="research-publications-page">
        <div className="research-publications-status">
          <Spinner animation="border" />
          <p>Loading research publications...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="research-publications-page">
      {/* ================= Hero Banner (90% Width) ================= */}
      <section className="research-publications-hero">
        <div className="research-publications-hero-content">
          <span className="pub-hero-eyebrow">
            {content.sectionTag || "RESEARCH EXCELLENCE"}
          </span>
          <h1>{content.heroTitle || "Research Publications"}</h1>
          <p>
            Peer-reviewed journal articles, indexed research output, and
            scholarly contributions from IMSEC faculty, scholars, and students.
          </p>

          <div className="pub-hero-meta">
            <span>
              <FaFileAlt />
              <strong>{publications.length}</strong> Active Publications
            </span>
            <span>
              <FaBuilding />
              <strong>{Math.max(departmentOptions.length - 1, 0)}</strong>{" "}
              Departments
            </span>
            <span>
              <FaGlobe />
              <strong>
                {Math.max(
                  content.indexingDatabases?.length ||
                    indexingOptions.length - 1,
                  0
                )}
              </strong>{" "}
              Indexing Databases
            </span>
          </div>
        </div>
      </section>

      {/* ================= Content Area (90% Width) ================= */}
      <section className="research-publications-content">
        <div className="research-publications-container">
          {error && (
            <div className="pub-error-banner">
              <div className="pub-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="pub-retry-btn"
                onClick={loadResearchPublications}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* ================= Introduction Highlight Box ================= */}
          <div className="research-publications-introduction">
            <Row className="align-items-center g-4">
              {content.aboutImage && (
                <Col lg={5}>
                  <div className="pub-intro-image-frame">
                    <img
                      src={content.aboutImage}
                      alt={content.sectionTitle || "Research Publications"}
                      className="pub-intro-image"
                    />
                  </div>
                </Col>
              )}

              <Col lg={content.aboutImage ? 7 : 12}>
                <span className="pub-section-eyebrow">
                  {content.sectionTag || "RESEARCH EXCELLENCE"}
                </span>
                <h2>{content.sectionTitle || "Research Publications"}</h2>
                {content.aboutDescriptionOne && (
                  <p>{content.aboutDescriptionOne}</p>
                )}
                {content.aboutDescriptionTwo && (
                  <p>{content.aboutDescriptionTwo}</p>
                )}
                <div className="pub-intro-chips">
                  <span>
                    <FaCheckCircle /> Scopus &amp; Web of Science
                  </span>
                  <span>
                    <FaCheckCircle /> UGC CARE Indexed
                  </span>
                  <span>
                    <FaCheckCircle /> Peer-Reviewed Impact
                  </span>
                </div>
              </Col>
            </Row>
          </div>

          {/* ================= Statistics (if available) ================= */}
          {content.statistics?.length > 0 && (
            <section className="research-publications-section">
              <div className="pub-section-header">
                <span className="pub-section-eyebrow">KEY METRICS</span>
                <h2>Publication Impact at a Glance</h2>
              </div>
              <Row className="g-3">
                {content.statistics.map((item, index) => (
                  <Col lg={3} md={6} sm={6} key={index}>
                    <div className="pub-stat-card">
                      <div className="pub-stat-icon">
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

          {/* ================= Timeline (if available) ================= */}
          {content.timeline?.length > 0 && (
            <section className="research-publications-section">
              <div className="pub-section-header">
                <span className="pub-section-eyebrow">GROWTH TRAJECTORY</span>
                <h2>Publication Timeline</h2>
              </div>
              <Row className="g-3">
                {content.timeline.map((item, index) => (
                  <Col lg={3} md={6} sm={6} key={index}>
                    <div className="pub-timeline-card">
                      <div className="pub-timeline-icon">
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

          {/* ================= Indexing Databases (if available) ================= */}
          {content.indexingDatabases?.length > 0 && (
            <section className="research-publications-section">
              <div className="pub-section-header">
                <span className="pub-section-eyebrow">GLOBAL REACH</span>
                <h2>Research Visibility &amp; Indexing</h2>
              </div>
              <Row className="g-3">
                {content.indexingDatabases.map((database, index) => (
                  <Col lg={4} md={6} sm={6} key={index}>
                    <div className="pub-database-card">
                      <div className="pub-database-icon">
                        <FaGlobe />
                      </div>
                      <div>
                        <span className="pub-db-label">Indexed In</span>
                        <h5>{database}</h5>
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            </section>
          )}

          {/* ================= Publications Directory ================= */}
          <section className="research-publications-section">
            <div className="pub-directory-head">
              <div className="pub-section-header mb-0">
                <span className="pub-section-eyebrow">SCHOLARLY OUTPUT</span>
                <h2>Research Publications Directory</h2>
              </div>
              <div className="pub-count-chip">
                <FaBookOpen />
                <span>
                  Showing <strong>{filteredPublications.length}</strong> of{" "}
                  {publications.length}
                </span>
              </div>
            </div>

            <p className="pub-directory-desc">
              Explore peer-reviewed publications and scholarly journal articles
              authored by IMS Engineering College faculty and research scholars.
            </p>

            {/* Filter & Search Toolbar */}
            <div className="pub-search-wrapper">
              <Row className="g-3 align-items-center">
                <Col lg={5} md={12}>
                  <div className="pub-search-box">
                    <FaSearch className="pub-search-icon" />
                    <input
                      type="text"
                      placeholder="Search by title, author, journal, department, or ISSN..."
                      aria-label="Search research publications"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                      <button
                        type="button"
                        className="pub-search-clear-btn"
                        onClick={() => setSearch("")}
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
                    onChange={(e) => setDepartmentFilter(e.target.value)}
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
                    onChange={(e) => setYearFilter(e.target.value)}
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
                    onChange={(e) => setIndexingFilter(e.target.value)}
                  >
                    {indexingOptions.map((idxDb) => (
                      <option key={idxDb} value={idxDb}>
                        {idxDb === "All" ? "All Indexing" : idxDb}
                      </option>
                    ))}
                  </Form.Select>
                </Col>
              </Row>

              {indexingOptions.length > 2 && (
                <div className="pub-indexing-pills">
                  {indexingOptions.map((db) => (
                    <button
                      key={db}
                      type="button"
                      className={`pub-indexing-pill ${
                        indexingFilter === db ? "is-active" : ""
                      }`}
                      onClick={() => setIndexingFilter(db)}
                    >
                      {db}
                    </button>
                  ))}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="pub-reset-pills-btn"
                      onClick={clearFilters}
                    >
                      Clear All
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Table */}
            <div className="pub-table-container">
              <table className="pub-table">
                <thead>
                  <tr>
                    <th className="text-center" style={{ width: "64px" }}>
                      S.No.
                    </th>
                    <th>Research Paper Title</th>
                    <th>Author(s)</th>
                    <th>Department</th>
                    <th>Journal</th>
                    <th className="text-center" style={{ width: "90px" }}>
                      Year
                    </th>
                    <th className="text-center" style={{ width: "130px" }}>
                      Indexing
                    </th>
                    <th className="text-center" style={{ width: "120px" }}>
                      ISSN
                    </th>
                    <th className="text-center" style={{ width: "110px" }}>
                      Access
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPublications.length > 0 ? (
                    filteredPublications.map((item, index) => (
                      <tr key={item._id || index}>
                        <td className="text-center pub-sn-cell">
                          {String(index + 1).padStart(2, "0")}
                        </td>
                        <td className="pub-title-cell">
                          {item.researchPaperTitle}
                        </td>
                        <td>{item.authors}</td>
                        <td>
                          {item.department ? (
                            <span className="pub-dept-pill">
                              {item.department}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>{item.journal}</td>
                        <td className="text-center">
                          <span className="pub-year-pill">
                            {item.publicationYear}
                          </span>
                        </td>
                        <td className="text-center">
                          {item.indexingDatabase ? (
                            <span className="pub-badge">
                              {item.indexingDatabase}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="text-center">{item.issn || "—"}</td>
                        <td className="text-center">
                          {item.paperLink ? (
                            <a
                              href={item.paperLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="pub-view-link"
                            >
                              <span>View</span>
                              <FaExternalLinkAlt />
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="9" className="pub-empty-cell">
                        <div className="pub-empty-state">
                          <FaBookOpen />
                          <h5>
                            {publications.length === 0
                              ? "No Publications Published Yet"
                              : "No Research Publications Found"}
                          </h5>
                          <p>
                            {publications.length === 0
                              ? "Published journal articles will appear here once added."
                              : "Try clearing your search term or adjusting the selected filters."}
                          </p>
                          {hasActiveFilters && (
                            <button
                              type="button"
                              className="pub-retry-btn"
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
          </section>

          {/* ================= CTA Banner ================= */}
          {content.ctaTitle && (
            <div className="pub-cta-banner">
              <span className="pub-cta-badge">SCHOLARLY EXCELLENCE</span>
              <h3>{content.ctaTitle}</h3>
              {content.ctaDescription && <p>{content.ctaDescription}</p>}
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default ResearchPublications;

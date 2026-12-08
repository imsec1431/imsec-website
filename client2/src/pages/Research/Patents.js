import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Form, Pagination, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaCalendarAlt,
  FaCheckCircle,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaFileSignature,
  FaLightbulb,
  FaSearch,
  FaShieldAlt,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";
import {
  getPublicPatentContent,
  getPublicPatents,
} from "../../services/patentService.js";
import "./Patents.css";

const DEFAULT_ABOUT_IMAGE =
  "https://images.unsplash.com/photo-1581092335397-9583eb92d232?w=1200&q=80";

const STATUS_FILTERS = ["All", "Granted", "Published", "Filed"];

const Patents = () => {
  const [patents, setPatents] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    filed: 0,
    granted: 0,
    published: 0,
  });
  const [content, setContent] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [patentsRes, contentRes] = await Promise.allSettled([
        getPublicPatents(),
        getPublicPatentContent(),
      ]);

      if (patentsRes.status === "fulfilled") {
        setPatents(patentsRes.value?.data || []);
        if (patentsRes.value?.stats) {
          setStats(patentsRes.value.stats);
        }
      }

      if (contentRes.status === "fulfilled" && contentRes.value?.data) {
        setContent(contentRes.value.data);
      }

      if (
        patentsRes.status === "rejected" &&
        contentRes.status === "rejected"
      ) {
        setError("Unable to load patent information right now.");
      } else if (patentsRes.status === "rejected") {
        setError("Unable to load the patents directory right now.");
      }
    } catch (err) {
      console.error("Failed to load patent page data:", err);
      setError("Unable to load patent information right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const statusCounts = useMemo(() => {
    const counts = { All: patents.length, Granted: 0, Published: 0, Filed: 0 };
    for (const item of patents) {
      const normalized = item.status || "Filed";
      counts[normalized] = (counts[normalized] || 0) + 1;
    }
    return counts;
  }, [patents]);

  const hasActiveFilters = Boolean(search.trim()) || statusFilter !== "All";

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCurrentPage(1);
  };

  const filteredPatents = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = patents.filter((item) => {
      const matchesSearch =
        !query ||
        [
          item.title,
          item.inventors,
          item.applicationNo,
          item.applicant,
          item.patentNo,
          item.status,
        ]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(query));

      const itemStatus = item.status || "Filed";
      const matchesStatus =
        statusFilter === "All" || itemStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });

    if (sortBy === "title-asc") {
      return [...list].sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""))
      );
    }

    if (sortBy === "status") {
      return [...list].sort((a, b) =>
        String(a.status || "Filed").localeCompare(
          String(b.status || "Filed")
        )
      );
    }

    if (sortBy === "app-asc") {
      return [...list].sort((a, b) =>
        String(a.applicationNo || "").localeCompare(
          String(b.applicationNo || "")
        )
      );
    }

    return list;
  }, [patents, search, statusFilter, sortBy]);

  const totalPages = Math.ceil(filteredPatents.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentPatents = filteredPatents.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    const tableElement = document.getElementById("patents-table-view");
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

  const dynamicStats = [
    {
      id: 1,
      icon: <FaFileSignature />,
      number: String(stats.filed || statusCounts.Filed),
      title: "Patents Filed",
    },
    {
      id: 2,
      icon: <FaAward />,
      number: String(stats.granted || statusCounts.Granted),
      title: "Patents Granted",
    },
    {
      id: 3,
      icon: <FaShieldAlt />,
      number: String(stats.published || statusCounts.Published),
      title: "Published Patents",
    },
    {
      id: 4,
      icon: <FaLightbulb />,
      number: String(stats.total || patents.length),
      title: "Total Innovations",
    },
  ];

  const timelineItems =
    content?.timeline && content.timeline.length > 0 ? content.timeline : [];

  const aboutImage = content?.aboutImage || DEFAULT_ABOUT_IMAGE;

  if (loading) {
    return (
      <main className="patents-page">
        <div className="patents-status">
          <Spinner animation="border" role="status" />
          <h3>Loading Patents Registry</h3>
          <p>Fetching intellectual property disclosures and patent records...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="patents-page">
      {/* ================= Hero Banner (Solid #002147 + 2-Col Snapshot) ================= */}
      <section className="patents-hero">
        <div className="patent-hero-grid">
          <div className="patents-hero-content">
            <span className="patent-hero-eyebrow">
              {content?.sectionTag || "RESEARCH & INNOVATION"}
            </span>
            <h1>Patents &amp; Intellectual Property</h1>
            <p className="patent-hero-subtitle">
              Inventions, IPR Protection &amp; Technology Commercialization
            </p>
            <p className="patent-hero-lead">
              Protecting novel inventions, engineering prototypes, and applied
              technological breakthroughs by IMS Engineering College faculty
              members and student inventors.
            </p>

            <div className="patent-hero-actions">
              <button
                type="button"
                className="patent-hero-btn is-primary"
                onClick={() => scrollToSection("patents-table-view")}
              >
                <span>Patents Registry</span>
                <FaArrowRight />
              </button>
              <button
                type="button"
                className="patent-hero-btn is-secondary"
                onClick={() => scrollToSection("patents-metrics")}
              >
                <span>IPR Metrics</span>
              </button>
              <Link
                to="/Research/ResearchPolicy"
                className="patent-hero-btn is-secondary"
              >
                <span>IPR Policy</span>
              </Link>
              <Link
                to="/Research/About"
                className="patent-hero-btn is-secondary"
              >
                <span>Research @ IMSEC</span>
              </Link>
            </div>
          </div>

          <aside
            className="patent-hero-panel"
            aria-label="Patents Registry Snapshot"
          >
            <div className="patent-hero-panel-head">
              <span>IPR SNAPSHOT</span>
              <span className="patent-hero-panel-pill">LIVE REGISTRY</span>
            </div>

            <div className="patent-hero-panel-stats">
              <div className="patent-panel-stat">
                <strong>{patents.length}</strong>
                <span>Patents</span>
              </div>
              <div className="patent-panel-stat">
                <strong>{statusCounts.Granted}</strong>
                <span>Granted</span>
              </div>
              <div className="patent-panel-stat">
                <strong>{statusCounts.Published}</strong>
                <span>Published</span>
              </div>
            </div>

            <p className="patent-hero-panel-note">
              Dedicated R&amp;D and IPR Cell mentorship supporting prior-art
              searches, patent drafting, prosecution, and industry technology
              transfer.
            </p>
          </aside>
        </div>
      </section>

      {/* ================= Content Area (90% Width) ================= */}
      <section className="patents-content">
        <div className="patents-container">
          {error && (
            <div className="patent-error-banner" role="alert">
              <div className="patent-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="patent-retry-btn"
                onClick={fetchData}
              >
                <FaSyncAlt />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* ================= Introduction Highlight Box ================= */}
          <div className="patents-introduction">
            <Row className="align-items-center g-4">
              {aboutImage && (
                <Col lg={5}>
                  <div className="patent-intro-image-frame">
                    <img
                      src={aboutImage}
                      alt={content?.title || "Intellectual Property & Patents"}
                      className="patent-intro-image"
                    />
                  </div>
                </Col>
              )}

              <Col lg={aboutImage ? 7 : 12}>
                <span className="patent-section-eyebrow">
                  01 • {content?.sectionTag || "RESEARCH & INNOVATION"}
                </span>
                <h2>{content?.title || "Intellectual Property & Patents"}</h2>
                <p>
                  {content?.description1 ||
                    "IMS Engineering College promotes innovation, creativity and intellectual property through quality research and patent filing. Faculty members and students are encouraged to transform innovative ideas into valuable intellectual assets."}
                </p>
                <p>
                  {content?.description2 ||
                    "The institute actively supports patent drafting, filing, publication and commercialization through its dedicated Research & Development Cell, fostering entrepreneurial mindsets and technological breakthroughs."}
                </p>
                <div className="patent-intro-chips">
                  <span>
                    <FaCheckCircle /> Patent Drafting &amp; Filing
                  </span>
                  <span>
                    <FaCheckCircle /> IPR Cell Mentorship
                  </span>
                  <span>
                    <FaCheckCircle /> Technology Commercialization
                  </span>
                </div>
              </Col>
            </Row>
          </div>

          {/* ================= Statistics ================= */}
          <section className="patents-section" id="patents-metrics">
            <div className="patent-section-header">
              <span className="patent-section-eyebrow">02 • KEY METRICS</span>
              <h2>Intellectual Property Highlights</h2>
            </div>
            <Row className="g-3">
              {dynamicStats.map((item) => (
                <Col lg={3} md={6} sm={6} key={item.id}>
                  <div className="patent-stat-card">
                    <div className="patent-stat-icon">{item.icon}</div>
                    <h3>{item.number}</h3>
                    <p>{item.title}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Patent Timeline (only when provided) ================= */}
          {timelineItems.length > 0 && (
            <section className="patents-section">
              <div className="patent-section-header">
                <span className="patent-section-eyebrow">
                  03 • YEARLY PROGRESS
                </span>
                <h2>Patent Filing Timeline</h2>
              </div>
              <Row className="g-3">
                {timelineItems.map((item, index) => (
                  <Col lg={3} md={6} sm={6} key={index}>
                    <div className="patent-timeline-card">
                      <div className="patent-timeline-icon">
                        <FaCalendarAlt />
                      </div>
                      <h4>{item.year}</h4>
                      <p>{item.count}</p>
                    </div>
                  </Col>
                ))}
              </Row>
            </section>
          )}

          {/* ================= Patent Directory Table ================= */}
          <section className="patents-section" id="patents-table-view">
            <div className="patent-directory-head">
              <div className="patent-section-header mb-0">
                <span className="patent-section-eyebrow">
                  {timelineItems.length > 0 ? "04" : "03"} • IPR REGISTRY
                </span>
                <h2>Patents Directory</h2>
              </div>

              <div className="patent-head-controls">
                {patents.length > 1 && (
                  <label className="patent-sort-control">
                    <span>Sort</span>
                    <select
                      className="patent-sort-select"
                      aria-label="Sort patents"
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value);
                        setCurrentPage(1);
                      }}
                    >
                      <option value="default">Default Order</option>
                      <option value="title-asc">Title: A to Z</option>
                      <option value="status">Status</option>
                      <option value="app-asc">Application No.</option>
                    </select>
                  </label>
                )}

                <div className="patent-count-chip">
                  <FaAward />
                  <span>
                    Showing <strong>{filteredPatents.length}</strong> of{" "}
                    {patents.length}
                  </span>
                </div>
              </div>
            </div>

            <p className="patent-directory-desc">
              Explore the comprehensive registry of patents filed, published,
              and granted by the Indian Patent Office and international patent
              authorities to IMS Engineering College faculty and student
              inventors.
            </p>

            {/* Filter & Search Toolbar */}
            <div className="patent-search-wrapper">
              <Row className="g-3 align-items-center">
                <Col lg={8} md={8}>
                  <div className="patent-search-box">
                    <FaSearch className="patent-search-icon" />
                    <input
                      type="text"
                      placeholder="Search by patent title, inventor, application no., applicant, or grant no...."
                      aria-label="Search patents"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setCurrentPage(1);
                      }}
                    />
                    {search && (
                      <button
                        type="button"
                        className="patent-search-clear-btn"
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
                    aria-label="Filter by patent status"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    {STATUS_FILTERS.map((st) => (
                      <option key={st} value={st}>
                        {st === "All"
                          ? `All Statuses (${statusCounts.All || 0})`
                          : `${st} (${statusCounts[st] || 0})`}
                      </option>
                    ))}
                  </Form.Select>
                </Col>
              </Row>

              <div className="patent-status-pills">
                {STATUS_FILTERS.map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`patent-status-pill ${
                      statusFilter === st ? "is-active" : ""
                    }`}
                    onClick={() => {
                      setStatusFilter(st);
                      setCurrentPage(1);
                    }}
                  >
                    <span>{st}</span>
                    <span className="patent-pill-count">
                      {statusCounts[st] || 0}
                    </span>
                  </button>
                ))}

                {hasActiveFilters && (
                  <button
                    type="button"
                    className="patent-reset-pills-btn"
                    onClick={clearFilters}
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>

            {/* Table */}
            <div className="patent-table-container">
              <table className="patent-table">
                <thead>
                  <tr>
                    <th className="text-center" style={{ width: "60px" }}>
                      S.No.
                    </th>
                    <th style={{ width: "150px" }}>Application No.</th>
                    <th>Inventor(s)</th>
                    <th>Patent Title</th>
                    <th>Applicant</th>
                    <th className="text-center" style={{ width: "110px" }}>
                      Filed Date
                    </th>
                    <th className="text-center" style={{ width: "125px" }}>
                      Published / Granted
                    </th>
                    <th className="text-center" style={{ width: "130px" }}>
                      Grant / Pub No.
                    </th>
                    <th className="text-center" style={{ width: "105px" }}>
                      Status
                    </th>
                    <th className="text-center" style={{ width: "100px" }}>
                      Access
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentPatents.length > 0 ? (
                    currentPatents.map((item, index) => (
                      <tr key={item._id || index}>
                        <td className="text-center patent-sn-cell">
                          {String(indexOfFirstItem + index + 1).padStart(
                            2,
                            "0"
                          )}
                        </td>
                        <td className="patent-app-cell">
                          {item.applicationNo}
                        </td>
                        <td>{item.inventors}</td>
                        <td className="patent-title-cell">{item.title}</td>
                        <td>{item.applicant}</td>
                        <td className="text-center">
                          {item.filedDate || "—"}
                        </td>
                        <td className="text-center">
                          {item.publishedDate || "—"}
                        </td>
                        <td className="text-center">
                          {item.patentNo || "—"}
                        </td>
                        <td className="text-center">
                          <span
                            className={`patent-status-badge ${
                              item.status ? item.status.toLowerCase() : "filed"
                            }`}
                          >
                            {item.status || "Filed"}
                          </span>
                        </td>
                        <td className="text-center">
                          {item.url && item.url !== "#" ? (
                            <a
                              href={
                                item.url.startsWith("http")
                                  ? item.url
                                  : `https://${item.url}`
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="patent-view-link"
                            >
                              <span>View</span>
                              <FaExternalLinkAlt />
                            </a>
                          ) : (
                            <span className="text-muted small">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={10} className="patent-empty-cell">
                        <div className="patent-empty-state">
                          <FaAward />
                          <h5>
                            {patents.length === 0
                              ? "No Patent Records Available Yet"
                              : "No Patent Records Found"}
                          </h5>
                          <p>
                            {patents.length === 0
                              ? "Registered patents and IPR milestones will appear here once published."
                              : "Try clearing your search query or switching the status filter."}
                          </p>
                          {hasActiveFilters && (
                            <button
                              type="button"
                              className="patent-retry-btn"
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
            {filteredPatents.length > itemsPerPage && (
              <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2 patent-pagination-wrapper">
                <span className="text-muted small">
                  Showing {indexOfFirstItem + 1} to{" "}
                  {Math.min(indexOfLastItem, filteredPatents.length)} of{" "}
                  {filteredPatents.length} entries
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
          <div className="patent-cta-banner">
            <div className="patent-cta-copy">
              <span className="patent-cta-badge">
                INTELLECTUAL PROPERTY CELL
              </span>
              <h3>Innovate. Protect. Commercialize.</h3>
              <p>
                IMSEC&apos;s R&amp;D and IPR Cell supports inventors from idea
                disclosure and prior-art search to patent prosecution and
                technology transfer.
              </p>
            </div>

            <div className="patent-cta-actions">
              <Link
                to="/Research/ResearchPolicy"
                className="patent-cta-btn is-gold"
              >
                <span>Research Policy</span>
                <FaArrowRight />
              </Link>
              <Link
                to="/Research/ResearchPublications"
                className="patent-cta-btn is-outline"
              >
                <span>Journals</span>
              </Link>
              <Link
                to="/Research/ConferencePublications"
                className="patent-cta-btn is-outline"
              >
                <span>Conferences</span>
              </Link>
              <Link to="/Research/About" className="patent-cta-btn is-outline">
                <span>Research @ IMSEC</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Patents;

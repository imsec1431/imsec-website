import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Form, Pagination, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaBuilding,
  FaCalendarAlt,
  FaChalkboardTeacher,
  FaCheckCircle,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaGraduationCap,
  FaHandshake,
  FaLaptop,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaUsers,
} from "react-icons/fa";
import {
  getPublicFDPContent,
  getPublicFDPs,
} from "../../services/facultyDevelopmentProgramService.js";
import "./FacultyDevelopmentPrograms.css";

const DEFAULT_ABOUT_IMAGE =
  "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=1200&q=80";

const MODE_FILTERS = ["All", "Offline", "Online", "Hybrid"];

const DEFAULT_CATEGORIES = [
  "Artificial Intelligence",
  "Machine Learning",
  "Cyber Security",
  "Cloud Computing",
  "Data Science",
  "Research Methodology",
  "Outcome Based Education",
  "NEP 2020",
  "Teaching Pedagogy",
  "Innovation & IPR",
  "Leadership Development",
  "Industry Training",
];

const STAT_ICONS = [
  <FaChalkboardTeacher key="stat-0" />,
  <FaBuilding key="stat-1" />,
  <FaHandshake key="stat-2" />,
  <FaAward key="stat-3" />,
];

const BENEFITS = [
  {
    icon: <FaChalkboardTeacher />,
    title: "Teaching Excellence",
    desc: "Adopt student-centric pedagogies, Outcome-Based Education frameworks, and active classroom facilitation.",
  },
  {
    icon: <FaUsers />,
    title: "Professional Networking",
    desc: "Collaborate with IIT/NIT academicians, researchers, and domain mentors across interdisciplinary fields.",
  },
  {
    icon: <FaLaptop />,
    title: "Emerging Technologies",
    desc: "Gain hands-on mastery in AI, cloud architectures, cybersecurity, and modern digital research tools.",
  },
  {
    icon: <FaGraduationCap />,
    title: "Career & Research Growth",
    desc: "Strengthen grant writing, IPR awareness, sponsored project proposals, and academic leadership readiness.",
  },
];

const extractYearFromDate = (dateText) => {
  const match = String(dateText || "").match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : "";
};

const hasValidBrochure = (brochure) =>
  Boolean(brochure && String(brochure).trim() !== "" && brochure !== "#");

const normalizeBrochureUrl = (brochure) => {
  const trimmed = String(brochure || "").trim();
  if (trimmed.startsWith("http") || trimmed.startsWith("/")) {
    return trimmed;
  }
  return `https://${trimmed}`;
};

const FacultyDevelopmentPrograms = () => {
  const [fdpData, setFdpData] = useState([]);
  const [content, setContent] = useState(null);
  const [search, setSearch] = useState("");
  const [modeFilter, setModeFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");
  const [organizerFilter, setOrganizerFilter] = useState("All");
  const [brochureOnly, setBrochureOnly] = useState(false);
  const [sortBy, setSortBy] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [fdpRes, contentRes] = await Promise.allSettled([
        getPublicFDPs(),
        getPublicFDPContent(),
      ]);

      if (fdpRes.status === "fulfilled") {
        setFdpData(fdpRes.value?.data || []);
      }

      if (contentRes.status === "fulfilled" && contentRes.value?.data) {
        setContent(contentRes.value.data);
      }

      if (fdpRes.status === "rejected" && contentRes.status === "rejected") {
        setError("Unable to load Faculty Development Program data right now.");
      } else if (fdpRes.status === "rejected") {
        setError("Unable to load the FDP directory right now.");
      }
    } catch (err) {
      console.error("Failed to load FDP data:", err);
      setError("Unable to load Faculty Development Program data right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const modeCounts = useMemo(() => {
    const counts = { All: fdpData.length, Offline: 0, Online: 0, Hybrid: 0 };
    for (const item of fdpData) {
      const normalized = item.mode || "Offline";
      counts[normalized] = (counts[normalized] || 0) + 1;
    }
    return counts;
  }, [fdpData]);

  const departmentOptions = useMemo(() => {
    const depts = new Set(
      fdpData.map((item) => item.department?.trim()).filter(Boolean)
    );
    return ["All", ...Array.from(depts).sort((a, b) => a.localeCompare(b))];
  }, [fdpData]);

  const yearOptions = useMemo(() => {
    const years = new Set(
      fdpData.map((item) => extractYearFromDate(item.date)).filter(Boolean)
    );
    return ["All", ...Array.from(years).sort((a, b) => Number(b) - Number(a))];
  }, [fdpData]);

  const organizerOptions = useMemo(() => {
    const organizers = new Set(
      fdpData.map((item) => item.organizer?.trim()).filter(Boolean)
    );
    return [
      "All",
      ...Array.from(organizers).sort((a, b) => a.localeCompare(b)),
    ];
  }, [fdpData]);

  const brochureCount = useMemo(
    () => fdpData.filter((item) => hasValidBrochure(item.brochure)).length,
    [fdpData]
  );

  const computedTimeline = useMemo(() => {
    const countsByYear = new Map();
    for (const item of fdpData) {
      const yr = extractYearFromDate(item.date);
      if (yr) {
        countsByYear.set(yr, (countsByYear.get(yr) || 0) + 1);
      }
    }
    return Array.from(countsByYear.entries())
      .sort((a, b) => Number(b[0]) - Number(a[0]))
      .slice(0, 4)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([year, count]) => ({
        year,
        count: `${count} ${count === 1 ? "FDP" : "FDPs"}`,
      }));
  }, [fdpData]);

  const departmentCount = Math.max(departmentOptions.length - 1, 0);
  const organizerCount = Math.max(organizerOptions.length - 1, 0);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    modeFilter !== "All" ||
    departmentFilter !== "All" ||
    yearFilter !== "All" ||
    organizerFilter !== "All" ||
    brochureOnly;

  const clearFilters = () => {
    setSearch("");
    setModeFilter("All");
    setDepartmentFilter("All");
    setYearFilter("All");
    setOrganizerFilter("All");
    setBrochureOnly(false);
    setCurrentPage(1);
  };

  const filteredFDP = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = fdpData.filter((item) => {
      const matchesSearch =
        !query ||
        [
          item.title,
          item.department,
          item.speaker,
          item.organizer,
          item.duration,
          item.mode,
          item.date,
        ]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(query));

      const itemMode = item.mode || "Offline";
      const matchesMode = modeFilter === "All" || itemMode === modeFilter;

      const itemDepartment = item.department?.trim() || "";
      const matchesDepartment =
        departmentFilter === "All" || itemDepartment === departmentFilter;

      const itemYear = extractYearFromDate(item.date);
      const matchesYear = yearFilter === "All" || itemYear === yearFilter;

      const itemOrganizer = item.organizer?.trim() || "";
      const matchesOrganizer =
        organizerFilter === "All" || itemOrganizer === organizerFilter;

      const matchesBrochure = !brochureOnly || hasValidBrochure(item.brochure);

      return (
        matchesSearch &&
        matchesMode &&
        matchesDepartment &&
        matchesYear &&
        matchesOrganizer &&
        matchesBrochure
      );
    });

    if (sortBy === "latest") {
      return [...list].sort(
        (a, b) =>
          Number(extractYearFromDate(b.date) || 0) -
          Number(extractYearFromDate(a.date) || 0)
      );
    }

    if (sortBy === "title-asc") {
      return [...list].sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""))
      );
    }

    if (sortBy === "department") {
      return [...list].sort((a, b) =>
        String(a.department || "").localeCompare(String(b.department || ""))
      );
    }

    if (sortBy === "mode") {
      return [...list].sort((a, b) =>
        String(a.mode || "Offline").localeCompare(String(b.mode || "Offline"))
      );
    }

    return list;
  }, [
    fdpData,
    search,
    modeFilter,
    departmentFilter,
    yearFilter,
    organizerFilter,
    brochureOnly,
    sortBy,
  ]);

  const totalPages = Math.ceil(filteredFDP.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentFDPs = filteredFDP.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    const tableEl = document.getElementById("fdp-table-view");
    if (tableEl) {
      tableEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const statItems =
    content?.stats && content.stats.length > 0
      ? content.stats
      : [
          { number: String(fdpData.length), title: "FDPs & STTPs Listed" },
          { number: String(departmentCount), title: "Departments Engaged" },
          { number: String(organizerCount), title: "Organizing Bodies" },
          {
            number: String((modeCounts.Online || 0) + (modeCounts.Hybrid || 0)),
            title: "Online & Hybrid Sessions",
          },
        ];

  const timelineItems =
    content?.timeline && content.timeline.length > 0
      ? content.timeline
      : computedTimeline;

  const categoryItems =
    content?.categories && content.categories.length > 0
      ? content.categories
      : DEFAULT_CATEGORIES;

  const aboutImage = content?.aboutImage || DEFAULT_ABOUT_IMAGE;
  const stepOffset = timelineItems.length > 0 ? 1 : 0;

  if (loading) {
    return (
      <main className="fdp-page">
        <div className="fdp-status-page">
          <Spinner animation="border" role="status" />
          <h3>Loading Faculty Development Programs</h3>
          <p>Fetching FDP records, focus domains, and institutional archives...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="fdp-page">
      {/* ================= Hero Banner (Solid #002147 + 2-Col Snapshot) ================= */}
      <section className="fdp-hero">
        <div className="fdp-hero-grid">
          <div className="fdp-hero-content">
            <span className="fdp-hero-eyebrow">
              {content?.sectionTag || "CONTINUOUS LEARNING"}
            </span>
            <h1>Faculty Development Programs</h1>
            <p className="fdp-hero-subtitle">
              Pedagogical Excellence, Emerging Technologies &amp; Upskilling
            </p>
            <p className="fdp-hero-lead">
              Advancing pedagogical excellence, interdisciplinary research, and
              industry-aligned technical upskilling for IMS Engineering College
              faculty members through structured workshops, STTPs, and refresher
              programs.
            </p>

            <div className="fdp-hero-actions">
              <button
                type="button"
                className="fdp-hero-btn is-primary"
                onClick={() => scrollToSection("fdp-table-view")}
              >
                <span>FDP Directory</span>
                <FaArrowRight />
              </button>
              <button
                type="button"
                className="fdp-hero-btn is-secondary"
                onClick={() => scrollToSection("fdp-metrics")}
              >
                <span>Impact Metrics</span>
              </button>
              <Link
                to="/Research/ResearchPolicy"
                className="fdp-hero-btn is-secondary"
              >
                <span>Research Policy</span>
              </Link>
              <Link to="/Research/About" className="fdp-hero-btn is-secondary">
                <span>Research @ IMSEC</span>
              </Link>
            </div>
          </div>

          <aside
            className="fdp-hero-panel"
            aria-label="FDP Directory Snapshot"
          >
            <div className="fdp-hero-panel-head">
              <span>TRAINING SNAPSHOT</span>
              <span className="fdp-hero-panel-pill">LIVE DIRECTORY</span>
            </div>

            <div className="fdp-hero-panel-stats">
              <div className="fdp-panel-stat">
                <strong>{fdpData.length}</strong>
                <span>Programs</span>
              </div>
              <div className="fdp-panel-stat">
                <strong>{departmentCount}</strong>
                <span>Departments</span>
              </div>
              <div className="fdp-panel-stat">
                <strong>{brochureCount}</strong>
                <span>Brochures</span>
              </div>
            </div>

            <p className="fdp-hero-panel-note">
              Dedicated Faculty Excellence Cell supporting AICTE-ATAL, NITTTR,
              STTPs, and industry-partnered training modules across{" "}
              {categoryItems.length} core specialization domains.
            </p>
          </aside>
        </div>
      </section>

      {/* ================= Content Area (90% Width) ================= */}
      <section className="fdp-content">
        <div className="fdp-container">
          {error && (
            <div className="fdp-error-banner" role="alert">
              <div className="fdp-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="fdp-retry-btn"
                onClick={fetchData}
              >
                <FaSyncAlt />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* ================= Introduction Highlight Box ================= */}
          <div className="fdp-introduction">
            <Row className="align-items-center g-4">
              {aboutImage && (
                <Col lg={5}>
                  <div className="fdp-intro-image-frame">
                    <img
                      src={aboutImage}
                      alt={content?.title || "Faculty Development Programs"}
                      className="fdp-intro-image"
                    />
                  </div>
                </Col>
              )}

              <Col lg={aboutImage ? 7 : 12}>
                <span className="fdp-section-eyebrow">
                  01 • {content?.sectionTag || "CONTINUOUS LEARNING"}
                </span>
                <h2>{content?.title || "Faculty Development Programs"}</h2>
                <p>
                  {content?.description1 ||
                    "IMS Engineering College regularly organizes Faculty Development Programs (FDPs), Short-Term Training Programs (STTPs), Workshops and Refresher Courses to enhance the teaching, research and professional competencies of faculty members."}
                </p>
                <p>
                  {content?.description2 ||
                    "These programs bridge the gap between academia and industry by providing exposure to emerging technologies, innovative teaching methodologies, advanced research practices and academic leadership development."}
                </p>
                <div className="fdp-intro-chips">
                  <span>
                    <FaCheckCircle /> Outcome Based Education
                  </span>
                  <span>
                    <FaCheckCircle /> NEP 2020 Alignment
                  </span>
                  <span>
                    <FaCheckCircle /> Industry Collaborations
                  </span>
                </div>
              </Col>
            </Row>
          </div>

          {/* ================= Statistics ================= */}
          <section className="fdp-section" id="fdp-metrics">
            <div className="fdp-section-header">
              <span className="fdp-section-eyebrow">02 • IMPACT METRICS</span>
              <h2>Key FDP Statistics</h2>
            </div>
            <Row className="g-3">
              {statItems.map((item, idx) => (
                <Col lg={3} md={6} sm={6} key={item._id || item.id || idx}>
                  <div className="fdp-stat-card">
                    <div className="fdp-stat-icon">
                      {STAT_ICONS[idx % STAT_ICONS.length]}
                    </div>
                    <h3>{item.number}</h3>
                    <p>{item.title}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Annual Timeline (only when available) ================= */}
          {timelineItems.length > 0 && (
            <section className="fdp-section">
              <div className="fdp-section-header">
                <span className="fdp-section-eyebrow">
                  03 • YEARLY PROGRESSION
                </span>
                <h2>Annual FDP Timeline</h2>
              </div>
              <Row className="g-3">
                {timelineItems.map((item, index) => (
                  <Col lg={3} md={6} sm={6} key={item._id || item.year || index}>
                    <div className="fdp-timeline-card">
                      <div className="fdp-timeline-icon">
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

          {/* ================= FDP Domains ================= */}
          <section className="fdp-section">
            <div className="fdp-section-header">
              <span className="fdp-section-eyebrow">
                {String(3 + stepOffset).padStart(2, "0")} • THEMATIC TRACKS
              </span>
              <h2>FDP Specialization Domains</h2>
            </div>
            <Row className="g-3">
              {categoryItems.map((item, index) => (
                <Col lg={3} md={4} sm={6} key={index}>
                  <div className="fdp-domain-card">
                    <div className="fdp-domain-icon">
                      <FaLaptop />
                    </div>
                    <h5>{item}</h5>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= FDP Table Section ================= */}
          <section className="fdp-section" id="fdp-table-view">
            <div className="fdp-directory-head">
              <div className="fdp-section-header mb-0">
                <span className="fdp-section-eyebrow">
                  {String(4 + stepOffset).padStart(2, "0")} • TRAINING ARCHIVE
                </span>
                <h2>FDP Repository &amp; Directory</h2>
              </div>

              <div className="fdp-head-controls">
                {fdpData.length > 1 && (
                  <label className="fdp-sort-control">
                    <span>Sort</span>
                    <select
                      className="fdp-sort-select"
                      aria-label="Sort faculty development programs"
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value);
                        setCurrentPage(1);
                      }}
                    >
                      <option value="default">Default Order</option>
                      <option value="latest">Latest Year</option>
                      <option value="title-asc">Title: A to Z</option>
                      <option value="department">Department</option>
                      <option value="mode">Delivery Mode</option>
                    </select>
                  </label>
                )}

                <div className="fdp-count-chip">
                  <FaAward />
                  <span>
                    Showing <strong>{filteredFDP.length}</strong> of{" "}
                    {fdpData.length}
                  </span>
                </div>
              </div>
            </div>

            <p className="fdp-directory-desc">
              Search and explore institutional faculty development programs,
              pedagogical enrichment sessions, and technical training workshops
              conducted at IMS Engineering College.
            </p>

            {/* Filter & Search Toolbar */}
            <div className="fdp-search-wrapper">
              <Row className="g-3 align-items-center">
                <Col lg={4} md={12}>
                  <div className="fdp-search-box">
                    <FaSearch className="fdp-search-icon" />
                    <input
                      type="text"
                      placeholder="Search by FDP title, speaker, organizer, or date..."
                      aria-label="Search faculty development programs"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setCurrentPage(1);
                      }}
                    />
                    {search && (
                      <button
                        type="button"
                        className="fdp-search-clear-btn"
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

                <Col lg={3} md={6} sm={6}>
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

                <Col lg={2} md={6} sm={6}>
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

                <Col lg={3} md={6} sm={12}>
                  <Form.Select
                    aria-label="Filter by organizer"
                    value={organizerFilter}
                    onChange={(e) => {
                      setOrganizerFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    {organizerOptions.map((org) => (
                      <option key={org} value={org}>
                        {org === "All" ? "All Organizers" : org}
                      </option>
                    ))}
                  </Form.Select>
                </Col>
              </Row>

              <div className="fdp-mode-pills">
                {MODE_FILTERS.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`fdp-mode-pill ${
                      modeFilter === mode ? "is-active" : ""
                    }`}
                    onClick={() => {
                      setModeFilter(mode);
                      setCurrentPage(1);
                    }}
                  >
                    <span>{mode}</span>
                    <span className="fdp-pill-count">
                      {modeCounts[mode] || 0}
                    </span>
                  </button>
                ))}

                {brochureCount > 0 && (
                  <button
                    type="button"
                    className={`fdp-mode-pill fdp-brochure-pill ${
                      brochureOnly ? "is-active" : ""
                    }`}
                    onClick={() => {
                      setBrochureOnly((prev) => !prev);
                      setCurrentPage(1);
                    }}
                  >
                    <span>With Brochure</span>
                    <span className="fdp-pill-count">{brochureCount}</span>
                  </button>
                )}

                {hasActiveFilters && (
                  <button
                    type="button"
                    className="fdp-reset-pills-btn"
                    onClick={clearFilters}
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>

            {/* Table */}
            <div className="fdp-table-container">
              <table className="fdp-table">
                <thead>
                  <tr>
                    <th className="text-center" style={{ width: "60px" }}>
                      S.No.
                    </th>
                    <th>FDP Title</th>
                    <th>Department</th>
                    <th>Resource Person</th>
                    <th className="text-center" style={{ width: "105px" }}>
                      Duration
                    </th>
                    <th className="text-center" style={{ width: "95px" }}>
                      Mode
                    </th>
                    <th className="text-center" style={{ width: "115px" }}>
                      Date
                    </th>
                    <th>Organizer</th>
                    <th className="text-center" style={{ width: "110px" }}>
                      Brochure
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentFDPs.length > 0 ? (
                    currentFDPs.map((item, index) => (
                      <tr key={item._id || index}>
                        <td className="text-center fdp-sn-cell">
                          {String(indexOfFirstItem + index + 1).padStart(
                            2,
                            "0"
                          )}
                        </td>
                        <td className="fdp-title-cell">{item.title}</td>
                        <td>{item.department || "—"}</td>
                        <td>{item.speaker || "—"}</td>
                        <td className="text-center">{item.duration || "—"}</td>
                        <td className="text-center">
                          <span
                            className={`fdp-mode-badge ${
                              item.mode ? item.mode.toLowerCase() : "offline"
                            }`}
                          >
                            {item.mode || "Offline"}
                          </span>
                        </td>
                        <td className="text-center">{item.date || "—"}</td>
                        <td>{item.organizer || "—"}</td>
                        <td className="text-center">
                          {hasValidBrochure(item.brochure) ? (
                            <a
                              href={normalizeBrochureUrl(item.brochure)}
                              target="_blank"
                              rel="noreferrer"
                              className="fdp-download-link"
                            >
                              <span>Brochure</span>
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
                      <td colSpan={9} className="fdp-empty-cell">
                        <div className="fdp-empty-state">
                          <FaAward />
                          <h5>
                            {fdpData.length === 0
                              ? "No FDP Records Available Yet"
                              : "No Faculty Development Programs Found"}
                          </h5>
                          <p>
                            {fdpData.length === 0
                              ? "Institutional FDP details and workshop schedules will appear here once published."
                              : "Try clearing your search query or adjusting the active filters."}
                          </p>
                          {hasActiveFilters && (
                            <button
                              type="button"
                              className="fdp-retry-btn"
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
            {filteredFDP.length > itemsPerPage && (
              <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2 fdp-pagination-wrapper">
                <span className="text-muted small">
                  Showing {indexOfFirstItem + 1} to{" "}
                  {Math.min(indexOfLastItem, filteredFDP.length)} of{" "}
                  {filteredFDP.length} entries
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

          {/* ================= Benefits ================= */}
          <section className="fdp-section">
            <div className="fdp-section-header">
              <span className="fdp-section-eyebrow">
                {String(5 + stepOffset).padStart(2, "0")} • ACADEMIC ADVANTAGE
              </span>
              <h2>Why Attend Faculty Development Programs?</h2>
            </div>
            <Row className="g-3">
              {BENEFITS.map((item, index) => (
                <Col lg={3} md={6} sm={6} key={index}>
                  <div className="fdp-benefit-card">
                    <div className="fdp-domain-icon">{item.icon}</div>
                    <h5>{item.title}</h5>
                    <p>{item.desc}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= CTA Banner ================= */}
          <div className="fdp-cta-banner">
            <div className="fdp-cta-copy">
              <span className="fdp-cta-badge">FACULTY EXCELLENCE CELL</span>
              <h3>Empowering Educators for Future-Ready Classrooms</h3>
              <p>
                IMSEC continuously invests in faculty growth through AICTE-ATAL,
                NITTTR, and industry-partnered training modules to elevate
                teaching, mentorship, and interdisciplinary research outcomes.
              </p>
            </div>

            <div className="fdp-cta-actions">
              <Link
                to="/Research/ResearchPolicy"
                className="fdp-cta-btn is-gold"
              >
                <span>Research Policy</span>
                <FaArrowRight />
              </Link>
              <Link to="/Research/Patents" className="fdp-cta-btn is-outline">
                <span>Patents &amp; IPR</span>
              </Link>
              <Link
                to="/Research/ResearchPublications"
                className="fdp-cta-btn is-outline"
              >
                <span>Journals</span>
              </Link>
              <Link to="/Research/About" className="fdp-cta-btn is-outline">
                <span>Research @ IMSEC</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default FacultyDevelopmentPrograms;

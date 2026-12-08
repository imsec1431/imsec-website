import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Col, Form, Modal, Pagination, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaBriefcase,
  FaBuilding,
  FaChartLine,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaExclamationCircle,
  FaEye,
  FaGraduationCap,
  FaIdBadge,
  FaList,
  FaRupeeSign,
  FaSearch,
  FaSort,
  FaSortDown,
  FaSortUp,
  FaSyncAlt,
  FaThLarge,
  FaTimes,
  FaTrophy,
  FaUserGraduate,
} from "react-icons/fa";
import {
  getPublicPlacementHighlights,
  getPublicPlacementStatistics,
  getPublicPlacementStudents,
} from "../../services/placementService";
import "./PlacementRecord.css";

const getStatisticLabel = (type) => {
  switch (type) {
    case "highest-package":
      return "Highest Package";
    case "average-ctc":
      return "Average CTC";
    case "recruiters":
      return "Recruiters";
    case "placements":
      return "Placements";
    default:
      return type
        ? type
          .replace(/-/g, " ")
          .replace(/\b\w/g, (char) => char.toUpperCase())
        : "Placement";
  }
};

const getStatisticIcon = (type) => {
  switch (type) {
    case "highest-package":
      return <FaTrophy />;
    case "average-ctc":
      return <FaRupeeSign />;
    case "recruiters":
      return <FaBuilding />;
    case "placements":
      return <FaChartLine />;
    default:
      return <FaAward />;
  }
};

const normalizeValue = (val) => String(val || "").trim();

const escapeCsvCell = (val) => {
  const str = String(val ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const getInitials = (name) => {
  const parts = normalizeValue(name).split(/\s+/).filter(Boolean);
  if (!parts.length) return "IM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const PlacementRecord = () => {
  const [statistics, setStatistics] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");
  const [batchFilter, setBatchFilter] = useState("All");
  const [companyFilter, setCompanyFilter] = useState("All");
  const [sortBy, setSortBy] = useState("latest-batch");
  const [viewMode, setViewMode] = useState("table");
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const loadPlacementData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [statisticsRes, highlightsRes, studentsRes] =
        await Promise.allSettled([
          getPublicPlacementStatistics(),
          getPublicPlacementHighlights(),
          getPublicPlacementStudents(),
        ]);

      if (statisticsRes.status === "fulfilled") {
        setStatistics(statisticsRes.value?.data || []);
      }
      if (highlightsRes.status === "fulfilled") {
        setHighlights(highlightsRes.value?.data || []);
      }
      if (studentsRes.status === "fulfilled") {
        setStudents(studentsRes.value?.data || []);
      }

      if (
        statisticsRes.status === "rejected" &&
        highlightsRes.status === "rejected" &&
        studentsRes.status === "rejected"
      ) {
        setError("Unable to load placement information right now.");
      } else if (studentsRes.status === "rejected") {
        setError("Unable to load student placement records right now.");
      }
    } catch (err) {
      console.error("Error loading placement information:", err);
      setError("Unable to load placement information right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlacementData();
  }, [loadPlacementData]);

  const sortedStatistics = useMemo(() => {
    return [...statistics].sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [statistics]);

  const sortedHighlights = useMemo(() => {
    return [...highlights]
      .filter((item) => item?.isPublished !== false)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [highlights]);

  const sortedStudents = useMemo(() => {
    return [...students]
      .filter((item) => item?.isPublished !== false)
      .sort((a, b) => {
        const batchB = normalizeValue(b.batch);
        const batchA = normalizeValue(a.batch);
        if (batchB !== batchA) {
          return batchB.localeCompare(batchA, undefined, { numeric: true });
        }
        return (a.displayOrder || 0) - (b.displayOrder || 0);
      });
  }, [students]);

  const branchOptions = useMemo(() => {
    const branches = new Set(
      sortedStudents.map((s) => normalizeValue(s.branch)).filter(Boolean)
    );
    return ["All", ...Array.from(branches).sort((a, b) => a.localeCompare(b))];
  }, [sortedStudents]);

  const companyOptions = useMemo(() => {
    const companies = new Set(
      sortedStudents.map((s) => normalizeValue(s.placedIn)).filter(Boolean)
    );
    return ["All", ...Array.from(companies).sort((a, b) => a.localeCompare(b))];
  }, [sortedStudents]);

  const batchCounts = useMemo(() => {
    const map = {};
    for (const s of sortedStudents) {
      const b = normalizeValue(s.batch);
      if (b) {
        map[b] = (map[b] || 0) + 1;
      }
    }
    const keys = Object.keys(map).sort((a, b) =>
      b.localeCompare(a, undefined, { numeric: true })
    );
    return [
      { label: "All", count: sortedStudents.length },
      ...keys.map((label) => ({ label, count: map[label] })),
    ];
  }, [sortedStudents]);

  const uniqueCompanyCount = Math.max(companyOptions.length - 1, 0);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    branchFilter !== "All" ||
    batchFilter !== "All" ||
    companyFilter !== "All" ||
    sortBy !== "latest-batch";

  const clearFilters = () => {
    setSearch("");
    setBranchFilter("All");
    setBatchFilter("All");
    setCompanyFilter("All");
    setSortBy("latest-batch");
    setCurrentPage(1);
  };

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = sortedStudents.filter((student) => {
      const sBranch = normalizeValue(student.branch);
      const sBatch = normalizeValue(student.batch);
      const sCompany = normalizeValue(student.placedIn);

      const matchesBranch =
        branchFilter === "All" || sBranch === branchFilter;
      const matchesBatch = batchFilter === "All" || sBatch === batchFilter;
      const matchesCompany =
        companyFilter === "All" || sCompany === companyFilter;

      const matchesQuery =
        !query ||
        [
          student.name,
          student.rollNo,
          student.branch,
          student.placedIn,
          student.batch,
        ]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(query));

      return matchesBranch && matchesBatch && matchesCompany && matchesQuery;
    });

    if (sortBy === "name-asc") {
      return [...filtered].sort((a, b) =>
        normalizeValue(a.name).localeCompare(normalizeValue(b.name))
      );
    }
    if (sortBy === "name-desc") {
      return [...filtered].sort((a, b) =>
        normalizeValue(b.name).localeCompare(normalizeValue(a.name))
      );
    }
    if (sortBy === "company-asc") {
      return [...filtered].sort((a, b) =>
        normalizeValue(a.placedIn).localeCompare(normalizeValue(b.placedIn))
      );
    }
    if (sortBy === "company-desc") {
      return [...filtered].sort((a, b) =>
        normalizeValue(b.placedIn).localeCompare(normalizeValue(a.placedIn))
      );
    }
    if (sortBy === "oldest-batch") {
      return [...filtered].sort((a, b) =>
        normalizeValue(a.batch).localeCompare(
          normalizeValue(b.batch),
          undefined,
          { numeric: true }
        )
      );
    }

    return filtered;
  }, [
    sortedStudents,
    search,
    branchFilter,
    batchFilter,
    companyFilter,
    sortBy,
  ]);

  const totalPages = Math.max(
    Math.ceil(filteredStudents.length / itemsPerPage),
    1
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const indexOfLastItem = safeCurrentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStudents = filteredStudents.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const selectedIndex = useMemo(() => {
    if (!selectedStudent) return -1;
    return filteredStudents.findIndex(
      (item) =>
        item === selectedStudent ||
        (item._id && item._id === selectedStudent._id) ||
        (item.id && item.id === selectedStudent.id)
    );
  }, [filteredStudents, selectedStudent]);

  const handlePrevStudent = useCallback(() => {
    if (filteredStudents.length <= 1 || selectedIndex === -1) return;
    const prevIdx =
      (selectedIndex - 1 + filteredStudents.length) % filteredStudents.length;
    setSelectedStudent(filteredStudents[prevIdx]);
  }, [filteredStudents, selectedIndex]);

  const handleNextStudent = useCallback(() => {
    if (filteredStudents.length <= 1 || selectedIndex === -1) return;
    const nextIdx = (selectedIndex + 1) % filteredStudents.length;
    setSelectedStudent(filteredStudents[nextIdx]);
  }, [filteredStudents, selectedIndex]);

  useEffect(() => {
    if (!selectedStudent) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") handlePrevStudent();
      if (e.key === "ArrowRight") handleNextStudent();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedStudent, handlePrevStudent, handleNextStudent]);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    scrollToSection("placement-records-view");
  };

  const handleHeaderSort = (column) => {
    if (column === "name") {
      setSortBy((prev) => (prev === "name-asc" ? "name-desc" : "name-asc"));
    } else if (column === "company") {
      setSortBy((prev) =>
        prev === "company-asc" ? "company-desc" : "company-asc"
      );
    } else if (column === "batch") {
      setSortBy((prev) =>
        prev === "latest-batch" ? "oldest-batch" : "latest-batch"
      );
    }
    setCurrentPage(1);
  };

  const renderSortIcon = (ascKey, descKey) => {
    if (sortBy === ascKey) return <FaSortUp className="is-sorted" />;
    if (sortBy === descKey) return <FaSortDown className="is-sorted" />;
    return <FaSort />;
  };

  const handleExportCsv = () => {
    if (!filteredStudents.length) return;

    const header = [
      "S.No.",
      "Student Name",
      "Roll No.",
      "Branch",
      "Placed In",
      "Batch",
    ];
    const rows = filteredStudents.map((student, idx) => [
      idx + 1,
      student.name || "",
      student.rollNo || "",
      student.branch || "",
      student.placedIn || "",
      student.batch || "",
    ]);

    const csvContent = [header, ...rows]
      .map((row) => row.map(escapeCsvCell).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "imsec-placement-records.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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
    if (branchFilter !== "All") {
      tags.push({
        key: "branch",
        label: `Branch: ${branchFilter}`,
        onRemove: () => {
          setBranchFilter("All");
          setCurrentPage(1);
        },
      });
    }
    if (batchFilter !== "All") {
      tags.push({
        key: "batch",
        label: `Batch: ${batchFilter}`,
        onRemove: () => {
          setBatchFilter("All");
          setCurrentPage(1);
        },
      });
    }
    if (companyFilter !== "All") {
      tags.push({
        key: "company",
        label: `Company: ${companyFilter}`,
        onRemove: () => {
          setCompanyFilter("All");
          setCurrentPage(1);
        },
      });
    }
    return tags;
  }, [search, branchFilter, batchFilter, companyFilter]);

  const renderHero = () => (
    <section className="placement-record-header">
      <div className="placement-hero-grid">
        <div className="placement-hero-content">
          <span className="placement-hero-eyebrow">
            Career &amp; Placements
          </span>
          <h1>Placement Records &amp; Statistics</h1>
          <p>
            Track campus placement achievements, top recruiter selections, and
            career milestones of IMSEC graduates across batches.
          </p>

          <div className="placement-hero-actions">
            <button
              type="button"
              className="placement-hero-btn is-primary"
              onClick={() => scrollToSection("placement-records-view")}
            >
              Browse Student Records <FaArrowRight />
            </button>
            <Link
              to="/Placements/OurRecruiters"
              className="placement-hero-btn is-secondary"
            >
              <FaBuilding /> Our Recruiters
            </Link>
            <Link
              to="/Placements/CDCTeam"
              className="placement-hero-btn is-secondary"
            >
              CDC Team
            </Link>
          </div>
        </div>

        <aside
          className="placement-hero-panel"
          aria-label="Placements Snapshot"
        >
          <div className="placement-hero-panel-head">
            <span>Placement Snapshot</span>
            <span className="placement-hero-panel-pill">Verified Data</span>
          </div>

          <div className="placement-hero-panel-stats">
            <div className="placement-panel-stat">
              <strong>{sortedStudents.length}</strong>
              <span>Selections</span>
            </div>
            <div className="placement-panel-stat">
              <strong>{uniqueCompanyCount}</strong>
              <span>Recruiters</span>
            </div>
            <div className="placement-panel-stat">
              <strong>{Math.max(branchOptions.length - 1, 0)}</strong>
              <span>Branches</span>
            </div>
          </div>

          <p className="placement-hero-panel-note">
            Comprehensive branch-wise, company-wise, and batch-wise campus
            selection records maintained by the Corporate Development Cell.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <main className="placement-record-page">
        {renderHero()}

        <div className="placement-loading">
          <Spinner animation="border" role="status" />
          <h3>Loading Placement Records...</h3>
          <p>Fetching placement statistics, highlights, and student data.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="placement-record-page">
      {/* ================= Hero Banner (Solid #002147 Navy + 2-Col Snapshot Panel) ================= */}
      {renderHero()}

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="placement-content">
        <div className="placement-container">
          {error && (
            <div className="placement-error-banner" role="alert">
              <div className="placement-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="placement-retry-btn"
                onClick={loadPlacementData}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* ================= 1. Placement Statistics ================= */}
          {sortedStatistics.length > 0 && (
            <section className="placement-section">
              <div className="placement-section-heading">
                <span className="placement-section-eyebrow">Key Metrics</span>
                <h2>Placement Statistics</h2>
                <p>
                  Institutional placement performance indicators and recruiter
                  engagement metrics across recent academic cycles.
                </p>
              </div>

              <div className="placement-statistics-grid">
                {sortedStatistics.map((stat, idx) => (
                  <div
                    className="placement-stat-card"
                    key={stat._id || stat.id || stat.type || idx}
                  >
                    <div className="placement-stat-icon">
                      {getStatisticIcon(stat.type)}
                    </div>
                    <div className="placement-stat-content">
                      <h3>{stat.figure}</h3>
                      <p>{getStatisticLabel(stat.type)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ================= 2. Placement Highlights ================= */}
          {sortedHighlights.length > 0 && (
            <section className="placement-section">
              <div className="placement-section-heading">
                <span className="placement-section-eyebrow">Milestones</span>
                <h2>Placement Highlights</h2>
                <p>
                  Notable recruitment achievements, domain offers, and campus
                  hiring highlights across engineering and management streams.
                </p>
              </div>

              <div className="placement-highlights-grid">
                {sortedHighlights.map((highlight, index) => (
                  <article
                    className="placement-highlight-card"
                    key={highlight._id || highlight.id || index}
                  >
                    <div className="placement-highlight-number">
                      {String(highlight.displayOrder || index + 1).padStart(
                        2,
                        "0"
                      )}
                    </div>
                    <div className="placement-highlight-content">
                      <h3>{highlight.title}</h3>
                      {highlight.description && <p>{highlight.description}</p>}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* ================= 3. Student Placement Directory ================= */}
          <section className="placement-section" id="placement-records-view">
            <div className="placement-directory-head">
              <div className="placement-directory-intro">
                <span className="placement-section-eyebrow">
                  Student Selections
                </span>
                <h2>Placement Records Directory</h2>
                <p>
                  Browse, sort, and inspect verified student placement records
                  by academic branch, recruiting organization, and graduating
                  batch.
                </p>
              </div>

              <div className="placement-dir-controls">
                <div className="placement-count-chip">
                  <FaBriefcase />
                  <span>
                    Showing <strong>{filteredStudents.length}</strong> of{" "}
                    {sortedStudents.length}
                  </span>
                </div>

                {sortedStudents.length > 0 && (
                  <label className="placement-pagesize-wrap">
                    <span>Rows</span>
                    <select
                      className="placement-pagesize-select"
                      aria-label="Rows per page"
                      value={itemsPerPage}
                      onChange={(e) => {
                        setItemsPerPage(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                    >
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                  </label>
                )}

                {filteredStudents.length > 0 && (
                  <button
                    type="button"
                    className="placement-export-btn"
                    onClick={handleExportCsv}
                    title="Download filtered records as CSV"
                  >
                    <FaDownload /> Export CSV
                  </button>
                )}

                <div
                  className="placement-view-toggle"
                  role="group"
                  aria-label="Switch directory view"
                >
                  <button
                    type="button"
                    className={`placement-view-btn ${viewMode === "table" ? "is-active" : ""
                      }`}
                    onClick={() => setViewMode("table")}
                    title="Table View"
                  >
                    <FaList /> Table
                  </button>
                  <button
                    type="button"
                    className={`placement-view-btn ${viewMode === "grid" ? "is-active" : ""
                      }`}
                    onClick={() => setViewMode("grid")}
                    title="Card View"
                  >
                    <FaThLarge /> Cards
                  </button>
                </div>
              </div>
            </div>

            {sortedStudents.length > 0 && (
              <div className="placement-filter-bar">
                <Row className="g-3 align-items-center">
                  <Col lg={4} md={12}>
                    <div className="placement-search-box">
                      <FaSearch className="placement-search-icon" />
                      <input
                        type="text"
                        placeholder="Search by name, roll no., company, or branch..."
                        aria-label="Search placement records"
                        value={search}
                        onChange={(e) => {
                          setSearch(e.target.value);
                          setCurrentPage(1);
                        }}
                      />
                      {search && (
                        <button
                          type="button"
                          className="placement-search-clear-btn"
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
                      aria-label="Filter by branch"
                      value={branchFilter}
                      onChange={(e) => {
                        setBranchFilter(e.target.value);
                        setCurrentPage(1);
                      }}
                    >
                      {branchOptions.map((br) => (
                        <option key={br} value={br}>
                          {br === "All" ? "All Branches" : br}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>

                  <Col lg={2} md={4} sm={6}>
                    <Form.Select
                      aria-label="Filter by batch"
                      value={batchFilter}
                      onChange={(e) => {
                        setBatchFilter(e.target.value);
                        setCurrentPage(1);
                      }}
                    >
                      {batchCounts.map((batch) => (
                        <option key={batch.label} value={batch.label}>
                          {batch.label === "All"
                            ? "All Batches"
                            : `Batch ${batch.label} (${batch.count})`}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>

                  <Col lg={2} md={4} sm={6}>
                    <Form.Select
                      aria-label="Filter by recruiting company"
                      value={companyFilter}
                      onChange={(e) => {
                        setCompanyFilter(e.target.value);
                        setCurrentPage(1);
                      }}
                    >
                      {companyOptions.map((comp) => (
                        <option key={comp} value={comp}>
                          {comp === "All" ? "All Companies" : comp}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>

                  <Col lg={2} md={12} sm={6}>
                    <Form.Select
                      aria-label="Sort placement records"
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value);
                        setCurrentPage(1);
                      }}
                    >
                      <option value="latest-batch">Latest Batch</option>
                      <option value="oldest-batch">Oldest Batch</option>
                      <option value="name-asc">Name (A–Z)</option>
                      <option value="name-desc">Name (Z–A)</option>
                      <option value="company-asc">Company (A–Z)</option>
                      <option value="company-desc">Company (Z–A)</option>
                    </Form.Select>
                  </Col>
                </Row>

                {hasActiveFilters && (
                  <div className="placement-batch-pills">
                    {activeFilterTags.map((tag) => (
                      <button
                        type="button"
                        key={tag.key}
                        className="placement-active-filter-tag"
                        onClick={tag.onRemove}
                        title="Remove filter"
                      >
                        <span>{tag.label}</span>
                        <FaTimes />
                      </button>
                    ))}
                    <button
                      type="button"
                      className="placement-reset-pills-btn"
                      onClick={clearFilters}
                    >
                      <FaTimes /> Clear All Filters
                    </button>
                  </div>
                )}
              </div>
            )}

            {viewMode === "table" ? (
              <div className="placement-table-wrapper">
                <table className="placement-table">
                  <thead>
                    <tr>
                      <th className="text-center" style={{ width: "68px" }}>
                        S.No.
                      </th>
                      <th>
                        <button
                          type="button"
                          className="placement-sort-th-btn"
                          onClick={() => handleHeaderSort("name")}
                        >
                          <span>Student Name</span>
                          {renderSortIcon("name-asc", "name-desc")}
                        </button>
                      </th>
                      <th style={{ width: "155px" }}>Roll No.</th>
                      <th className="text-center" style={{ width: "125px" }}>
                        Branch
                      </th>
                      <th>
                        <button
                          type="button"
                          className="placement-sort-th-btn"
                          onClick={() => handleHeaderSort("company")}
                        >
                          <span>Placed In</span>
                          {renderSortIcon("company-asc", "company-desc")}
                        </button>
                      </th>
                      <th className="text-center" style={{ width: "110px" }}>
                        <button
                          type="button"
                          className="placement-sort-th-btn is-centered"
                          onClick={() => handleHeaderSort("batch")}
                        >
                          <span>Batch</span>
                          {renderSortIcon("oldest-batch", "latest-batch")}
                        </button>
                      </th>
                      <th className="text-end" style={{ width: "92px" }}>
                        Record
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentStudents.length > 0 ? (
                      currentStudents.map((student, index) => (
                        <tr
                          key={student._id || student.id || index}
                          className="placement-table-row-clickable"
                          onClick={() => setSelectedStudent(student)}
                        >
                          <td className="text-center placement-sn-cell">
                            {String(indexOfFirstItem + index + 1).padStart(
                              2,
                              "0"
                            )}
                          </td>
                          <td className="student-name">{student.name}</td>
                          <td className="student-roll">
                            {student.rollNo || "—"}
                          </td>
                          <td className="text-center">
                            <span className="placement-branch-badge">
                              {student.branch || "—"}
                            </span>
                          </td>
                          <td>
                            <span className="placed-company-badge">
                              {student.placedIn || "—"}
                            </span>
                          </td>
                          <td className="text-center">
                            <span className="placement-batch-badge">
                              {student.batch || "—"}
                            </span>
                          </td>
                          <td className="text-end">
                            <button
                              type="button"
                              className="placement-row-view-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedStudent(student);
                              }}
                              aria-label={`View record of ${student.name}`}
                            >
                              <FaEye />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="placement-empty-cell">
                          <div className="placement-empty-state">
                            <FaUserGraduate />
                            <h4>
                              {sortedStudents.length === 0
                                ? "No Placement Records Available Yet"
                                : "No Matching Placement Records Found"}
                            </h4>
                            <p>
                              {sortedStudents.length === 0
                                ? "Verified student placement records will appear here once published."
                                : "Try clearing your search query or adjusting the branch, batch, or company filters."}
                            </p>
                            {hasActiveFilters && (
                              <button
                                type="button"
                                className="placement-retry-btn"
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
            ) : currentStudents.length > 0 ? (
              <div className="placement-cards-grid">
                {currentStudents.map((student, index) => (
                  <article
                    className="placement-student-card"
                    key={student._id || student.id || `card-${index}`}
                  >
                    <div className="placement-student-card-top">
                      <span className="placement-card-index">
                        #{String(indexOfFirstItem + index + 1).padStart(2, "0")}
                      </span>
                      <span className="placement-batch-badge">
                        {student.batch || "—"}
                      </span>
                    </div>
                    <h4>{student.name}</h4>
                    <div className="placement-student-meta">
                      <span className="placement-branch-badge">
                        {student.branch || "—"}
                      </span>
                      {student.rollNo && (
                        <span className="placement-roll-pill">
                          {student.rollNo}
                        </span>
                      )}
                    </div>
                    <div className="placement-student-company">
                      <FaBuilding />
                      <span>{student.placedIn || "—"}</span>
                    </div>
                    <button
                      type="button"
                      className="placement-card-detail-btn"
                      onClick={() => setSelectedStudent(student)}
                    >
                      <FaEye /> View Record
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="placement-empty-card">
                <div className="placement-empty-state">
                  <FaUserGraduate />
                  <h4>
                    {sortedStudents.length === 0
                      ? "No Placement Records Available Yet"
                      : "No Matching Placement Records Found"}
                  </h4>
                  <p>
                    {sortedStudents.length === 0
                      ? "Verified student placement records will appear here once published."
                      : "Try clearing your search query or adjusting the branch, batch, or company filters."}
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="placement-retry-btn"
                      onClick={clearFilters}
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>
            )}

            {filteredStudents.length > itemsPerPage && (
              <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2 placement-pagination-wrapper">
                <span className="text-muted small">
                  Showing {indexOfFirstItem + 1} to{" "}
                  {Math.min(indexOfLastItem, filteredStudents.length)} of{" "}
                  {filteredStudents.length} entries
                </span>

                <Pagination className="mb-0">
                  <Pagination.First
                    onClick={() => handlePageChange(1)}
                    disabled={safeCurrentPage === 1}
                  />
                  <Pagination.Prev
                    onClick={() => handlePageChange(safeCurrentPage - 1)}
                    disabled={safeCurrentPage === 1}
                  />

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      return (
                        page === 1 ||
                        page === totalPages ||
                        (page >= safeCurrentPage - 1 &&
                          page <= safeCurrentPage + 1)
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
                            active={page === safeCurrentPage}
                            onClick={() => handlePageChange(page)}
                          >
                            {page}
                          </Pagination.Item>
                        </React.Fragment>
                      );
                    })}

                  <Pagination.Next
                    onClick={() => handlePageChange(safeCurrentPage + 1)}
                    disabled={safeCurrentPage === totalPages}
                  />
                  <Pagination.Last
                    onClick={() => handlePageChange(totalPages)}
                    disabled={safeCurrentPage === totalPages}
                  />
                </Pagination>
              </div>
            )}
          </section>

          {/* ================= Bottom CTA Banner ================= */}
          <div className="placement-record-footer">
            <div className="placement-cta-copy">
              <span className="placement-cta-badge">
                Campus Placement Cell
              </span>
              <h2>Building Careers, Creating Opportunities</h2>
              <p>
                IMSEC&apos;s Corporate Development Cell continues to empower
                students with structured industry readiness and top corporate
                recruitment opportunities.
              </p>
            </div>

            <div className="placement-cta-actions">
              <Link
                to="/Placements/OurRecruiters"
                className="placement-cta-btn is-gold"
              >
                <span>Our Recruiters</span>
                <FaArrowRight />
              </Link>
              <Link
                to="/placements/shining-stars"
                className="placement-cta-btn is-outline"
              >
                <span>Shining Stars</span>
              </Link>
              <Link
                to="/Placements/PlacementPolicy"
                className="placement-cta-btn is-outline"
              >
                <span>Placement Policy</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ================= Student Placement Record Detail Modal ================= */}
      <Modal
        show={Boolean(selectedStudent)}
        onHide={() => setSelectedStudent(null)}
        centered
        size="lg"
        className="placement-detail-modal"
      >
        {selectedStudent && (
          <>
            <Modal.Header closeButton>
              <div>
                <small>
                  Placement Selection Record
                  {selectedIndex >= 0 && filteredStudents.length > 0
                    ? ` · ${selectedIndex + 1} of ${filteredStudents.length}`
                    : ""}
                </small>
                <Modal.Title>
                  {selectedStudent.name || "Placed Student"}
                </Modal.Title>
              </div>
            </Modal.Header>

            <Modal.Body>
              <div className="placement-modal-profile">
                <div className="placement-modal-avatar">
                  {getInitials(selectedStudent.name)}
                </div>

                <div className="placement-modal-identity">
                  <span className="placement-modal-badge">
                    {selectedStudent.batch
                      ? `Batch ${selectedStudent.batch}`
                      : "Verified Selection"}
                  </span>
                  <h3>{selectedStudent.name || "—"}</h3>
                  {selectedStudent.rollNo && (
                    <p className="placement-modal-roll">
                      <FaIdBadge /> Roll No: {selectedStudent.rollNo}
                    </p>
                  )}
                </div>
              </div>

              <div className="placement-modal-grid">
                <div className="placement-modal-info-card">
                  <span>Recruiting Organization</span>
                  <strong>{selectedStudent.placedIn || "—"}</strong>
                </div>
                <div className="placement-modal-info-card">
                  <span>Academic Branch</span>
                  <strong>{selectedStudent.branch || "—"}</strong>
                </div>
                <div className="placement-modal-info-card">
                  <span>Graduating Batch</span>
                  <strong>{selectedStudent.batch || "—"}</strong>
                </div>
                {selectedStudent.package && (
                  <div className="placement-modal-info-card">
                    <span>Package / CTC</span>
                    <strong>{selectedStudent.package}</strong>
                  </div>
                )}
              </div>

              <div className="placement-modal-quick-filters">
                {selectedStudent.placedIn && (
                  <button
                    type="button"
                    className="placement-modal-filter-btn"
                    onClick={() => {
                      const comp = normalizeValue(selectedStudent.placedIn);
                      setSelectedStudent(null);
                      setCompanyFilter(comp);
                      setCurrentPage(1);
                      scrollToSection("placement-records-view");
                    }}
                  >
                    <FaBuilding /> View all selected in {selectedStudent.placedIn}
                  </button>
                )}

                {selectedStudent.branch && (
                  <button
                    type="button"
                    className="placement-modal-filter-btn"
                    onClick={() => {
                      const br = normalizeValue(selectedStudent.branch);
                      setSelectedStudent(null);
                      setBranchFilter(br);
                      setCurrentPage(1);
                      scrollToSection("placement-records-view");
                    }}
                  >
                    <FaGraduationCap /> View all from {selectedStudent.branch}
                  </button>
                )}
              </div>
            </Modal.Body>

            <Modal.Footer className="placement-modal-footer">
              <div className="placement-modal-nav-group">
                {filteredStudents.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="placement-modal-nav-btn"
                      onClick={handlePrevStudent}
                    >
                      <FaChevronLeft /> Previous
                    </button>
                    <button
                      type="button"
                      className="placement-modal-nav-btn"
                      onClick={handleNextStudent}
                    >
                      Next <FaChevronRight />
                    </button>
                  </>
                )}
              </div>

              <Button variant="secondary" onClick={() => setSelectedStudent(null)}>
                Close
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </main>
  );
};

export default PlacementRecord;

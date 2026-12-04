import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Form, Pagination, Row, Spinner } from "react-bootstrap";
import {
  FaAward,
  FaBriefcase,
  FaBuilding,
  FaChartLine,
  FaExclamationCircle,
  FaGraduationCap,
  FaRupeeSign,
  FaSearch,
  FaSyncAlt,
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

const PlacementRecord = () => {
  const [statistics, setStatistics] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");
  const [batchFilter, setBatchFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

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
        if ((b.batch || "") !== (a.batch || "")) {
          return String(b.batch || "").localeCompare(String(a.batch || ""));
        }
        return (a.displayOrder || 0) - (b.displayOrder || 0);
      });
  }, [students]);

  const branchOptions = useMemo(() => {
    const branches = new Set(
      sortedStudents.map((s) => s.branch?.trim()).filter(Boolean)
    );
    return ["All", ...Array.from(branches).sort()];
  }, [sortedStudents]);

  const batchCounts = useMemo(() => {
    const map = {};
    for (const s of sortedStudents) {
      const b = s.batch?.trim();
      if (b) {
        map[b] = (map[b] || 0) + 1;
      }
    }
    const keys = Object.keys(map).sort((a, b) => b.localeCompare(a));
    return [
      { label: "All", count: sortedStudents.length },
      ...keys.map((label) => ({ label, count: map[label] })),
    ];
  }, [sortedStudents]);

  const uniqueCompanyCount = useMemo(() => {
    const companies = new Set(
      sortedStudents.map((s) => s.placedIn?.trim()).filter(Boolean)
    );
    return companies.size;
  }, [sortedStudents]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    branchFilter !== "All" ||
    batchFilter !== "All";

  const clearFilters = () => {
    setSearch("");
    setBranchFilter("All");
    setBatchFilter("All");
    setCurrentPage(1);
  };

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sortedStudents.filter((student) => {
      const matchesBranch =
        branchFilter === "All" || student.branch?.trim() === branchFilter;
      const matchesBatch =
        batchFilter === "All" || student.batch?.trim() === batchFilter;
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

      return matchesBranch && matchesBatch && matchesQuery;
    });
  }, [sortedStudents, search, branchFilter, batchFilter]);

  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStudents = filteredStudents.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    const tableEl = document.getElementById("placement-records-view");
    if (tableEl) {
      tableEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (loading) {
    return (
      <main className="placement-record-page">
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
      {/* ================= Hero Banner (90% Width, Centered, Simple Solid Navy) ================= */}
      <section className="placement-record-header">
        <div className="placement-hero-content">
          <span className="placement-hero-eyebrow">CAREER &amp; PLACEMENTS</span>
          <h1>Placement Records &amp; Statistics</h1>
          <p>
            Track campus placement achievements, top recruiter selections, and
            career milestones of IMSEC graduates across batches.
          </p>

          <div className="placement-hero-meta">
            <span>
              <FaUserGraduate />
              <strong>{sortedStudents.length}</strong> Student Selections
            </span>
            <span>
              <FaBuilding />
              <strong>{uniqueCompanyCount}</strong> Recruiting Organizations
            </span>
            <span>
              <FaGraduationCap />
              <strong>{Math.max(branchOptions.length - 1, 0)}</strong> Branches
            </span>
          </div>
        </div>
      </section>

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="placement-content">
        <div className="placement-container">
          {error && (
            <div className="placement-error-banner">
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
                <span className="placement-section-eyebrow">KEY METRICS</span>
                <h2>Placement Statistics</h2>
                <p>
                  Institutional placement performance indicators and recruiter
                  engagement metrics.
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
                <span className="placement-section-eyebrow">MILESTONES</span>
                <h2>Placement Highlights</h2>
                <p>
                  Notable recruitment achievements, domain offers, and campus
                  hiring highlights.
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
              <div>
                <span className="placement-section-eyebrow">
                  STUDENT SELECTIONS
                </span>
                <h2>Placement Records Directory</h2>
                <p>
                  Browse and filter verified student placement selections across
                  academic branches, recruiting companies, and graduating
                  batches.
                </p>
              </div>

              <div className="placement-count-chip">
                <FaBriefcase />
                <span>
                  Showing <strong>{filteredStudents.length}</strong> of{" "}
                  {sortedStudents.length}
                </span>
              </div>
            </div>

            {sortedStudents.length > 0 && (
              <div className="placement-filter-bar">
                <Row className="g-3 align-items-center">
                  <Col lg={8} md={8}>
                    <div className="placement-search-box">
                      <FaSearch className="placement-search-icon" />
                      <input
                        type="text"
                        placeholder="Search by student name, roll no., company, branch, or batch..."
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

                  <Col lg={4} md={4}>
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
                </Row>

                {batchCounts.length > 2 && (
                  <div className="placement-batch-pills">
                    {batchCounts.map((batch) => (
                      <button
                        key={batch.label}
                        type="button"
                        className={`placement-batch-pill ${
                          batchFilter === batch.label ? "is-active" : ""
                        }`}
                        onClick={() => {
                          setBatchFilter(batch.label);
                          setCurrentPage(1);
                        }}
                      >
                        {batch.label === "All"
                          ? "All Batches"
                          : `Batch ${batch.label}`}
                        <span>{batch.count}</span>
                      </button>
                    ))}

                    {hasActiveFilters && (
                      <button
                        type="button"
                        className="placement-reset-pills-btn"
                        onClick={clearFilters}
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="placement-table-wrapper">
              <table className="placement-table">
                <thead>
                  <tr>
                    <th className="text-center" style={{ width: "68px" }}>
                      S.No.
                    </th>
                    <th>Student Name</th>
                    <th style={{ width: "155px" }}>Roll No.</th>
                    <th className="text-center" style={{ width: "130px" }}>
                      Branch
                    </th>
                    <th>Placed In</th>
                    <th className="text-center" style={{ width: "110px" }}>
                      Batch
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentStudents.length > 0 ? (
                    currentStudents.map((student, index) => (
                      <tr key={student._id || student.id || index}>
                        <td className="text-center placement-sn-cell">
                          {String(indexOfFirstItem + index + 1).padStart(
                            2,
                            "0"
                          )}
                        </td>
                        <td className="student-name">{student.name}</td>
                        <td className="student-roll">{student.rollNo}</td>
                        <td className="text-center">
                          <span className="placement-branch-badge">
                            {student.branch}
                          </span>
                        </td>
                        <td>
                          <span className="placed-company-badge">
                            {student.placedIn}
                          </span>
                        </td>
                        <td className="text-center">
                          <span className="placement-batch-badge">
                            {student.batch}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="placement-empty-cell">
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
                              : "Try clearing your search query or adjusting the branch/batch filters."}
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
          <div className="placement-record-footer">
            <span className="placement-cta-badge">CAMPUS PLACEMENT CELL</span>
            <h2>Building Careers, Creating Opportunities</h2>
            <p>
              IMSEC&apos;s Corporate Development Cell continues to empower
              students with structured industry readiness and top corporate
              recruitment opportunities.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default PlacementRecord;

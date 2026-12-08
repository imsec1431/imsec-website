import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaCalendarAlt,
  FaCheckCircle,
  FaClipboardCheck,
  FaDownload,
  FaEnvelope,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaEyeSlash,
  FaFileAlt,
  FaFilePdf,
  FaLayerGroup,
  FaPhone,
  FaSearch,
  FaShieldAlt,
  FaStar,
  FaSyncAlt,
  FaTimes,
  FaUsers,
  FaUserTie,
} from "react-icons/fa";
import iqacService from "../../services/iqacService";
import "./iqac.css";

const DEFAULT_DATA = {
  title: "IQAC",
  heroSubtitle: "Internal Quality Assurance Cell",
  breadcrumb: "Home / IQAC",
  heading: "Internal Quality Assurance Cell",
  description:
    "The Internal Quality Assurance Cell (IQAC) is established to promote continuous improvement in the academic and administrative quality of the institution. IQAC facilitates quality enhancement initiatives, documentation, feedback and systematic monitoring of institutional processes.",
  aboutHeading: "About IQAC",
  aboutDescription:
    "IQAC works as a quality enhancement mechanism within the institution. It encourages a consistent approach towards improving teaching-learning processes, academic practices, institutional activities and overall student development.",
  functionsHeading: "IQAC Functions",
  functionsDescription:
    "IQAC facilitates quality-related initiatives, documentation, feedback analysis, academic and administrative improvements and continuous quality monitoring across the institution.",
  membersHeading: "IQAC Composition",
  membersDescription:
    "The IQAC consists of representatives from different areas of the institution who contribute towards planning, monitoring and continuous quality improvement.",
  meetingsHeading: "IQAC Meetings",
  meetingsDescription:
    "IQAC meetings are conducted periodically to review quality initiatives, discuss institutional requirements and plan activities for continuous improvement.",
  initiativesHeading: "Quality Initiatives",
  initiativesDescription:
    "The institution undertakes various quality enhancement initiatives through systematic planning, implementation, review and continuous improvement.",
  documentsHeading: "IQAC Reports & Documents",
  coordinatorName: "IQAC Coordinator",
  coordinatorDesignation: "Coordinator, Internal Quality Assurance Cell",
  coordinatorEmail: "iqac@imsec.ac.in",
  coordinatorPhone: "+91-120-4081999",
  members: [],
  documents: [],
  initiatives: [],
  published: true,
};

const IQAC_CORE_FUNCTIONS = [
  {
    title: "Academic Quality Enhancement",
    description:
      "Developing benchmarks for outcome-based curriculum delivery, pedagogy, and continuous academic excellence.",
    icon: <FaAward />,
  },
  {
    title: "Quality Documentation & Audits",
    description:
      "Maintaining structured institutional records, AQAR reports, and periodic internal quality audits.",
    icon: <FaClipboardCheck />,
  },
  {
    title: "Stakeholder Feedback & Analysis",
    description:
      "Collecting and analyzing feedback from students, faculty, alumni, and employers for actionable improvements.",
    icon: <FaUsers />,
  },
  {
    title: "Academic & Administrative Review",
    description:
      "Monitoring departmental processes and governance workflows to ensure transparency and efficiency.",
    icon: <FaShieldAlt />,
  },
  {
    title: "Continuous Quality Monitoring",
    description:
      "Tracking key performance indicators across teaching, research output, and student progression.",
    icon: <FaCheckCircle />,
  },
  {
    title: "Institutional Best Practices",
    description:
      "Promoting innovative practices, faculty development, and sustainable institutional quality culture.",
    icon: <FaStar />,
  },
];

const getInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IQ";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const IQAC = () => {
  const [data, setData] = useState(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [docSearch, setDocSearch] = useState("");
  const [docSort, setDocSort] = useState("default");
  const [previewDocId, setPreviewDocId] = useState(null);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberRoleFilter, setMemberRoleFilter] = useState("All");
  const [memberSort, setMemberSort] = useState("default");

  const loadIQAC = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await iqacService.getIQAC();
      const pageData = response?.data?.data || response?.data || response;

      if (pageData && typeof pageData === "object") {
        setData({
          ...DEFAULT_DATA,
          ...pageData,
          members: Array.isArray(pageData.members) ? pageData.members : [],
          documents: Array.isArray(pageData.documents)
            ? pageData.documents
            : [],
          initiatives: Array.isArray(pageData.initiatives)
            ? pageData.initiatives
            : [],
        });
      }
    } catch (err) {
      console.error("IQAC Public Page Error:", err);
      setError(err?.message || "Unable to load live IQAC details right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIQAC();
  }, [loadIQAC]);

  const members = useMemo(() => {
    return [...(data.members || [])]
      .filter((member) => member?.isActive !== false)
      .sort((a, b) => (a.order || 1) - (b.order || 1));
  }, [data.members]);

  const memberRoles = useMemo(() => {
    const roles = new Set(
      members.map((member) => member.role?.trim()).filter(Boolean)
    );
    return ["All", ...Array.from(roles)];
  }, [members]);

  const filteredMembers = useMemo(() => {
    const query = memberSearch.trim().toLowerCase();

    const list = members.filter((member) => {
      const matchesRole =
        memberRoleFilter === "All" ||
        (member.role?.trim() || "") === memberRoleFilter;

      const matchesSearch =
        !query ||
        [member.name, member.designation, member.role, member.department]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(query));

      return matchesRole && matchesSearch;
    });

    if (memberSort === "name-asc") {
      return [...list].sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""))
      );
    }

    if (memberSort === "role") {
      return [...list].sort((a, b) => {
        const roleCmp = String(a.role || "").localeCompare(
          String(b.role || "")
        );
        if (roleCmp !== 0) return roleCmp;
        return String(a.name || "").localeCompare(String(b.name || ""));
      });
    }

    return list;
  }, [members, memberSearch, memberRoleFilter, memberSort]);

  const documents = useMemo(() => {
    return [...(data.documents || [])]
      .filter((document) => document?.published !== false && document?.pdfUrl)
      .sort((a, b) => (a.order || 1) - (b.order || 1));
  }, [data.documents]);

  const filteredDocuments = useMemo(() => {
    const query = docSearch.trim().toLowerCase();
    const list = !query
      ? documents
      : documents.filter((document) =>
          [document.title, document.heading]
            .filter(Boolean)
            .some((val) => String(val).toLowerCase().includes(query))
        );

    if (docSort === "title-asc") {
      return [...list].sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""))
      );
    }

    return list;
  }, [documents, docSearch, docSort]);

  const initiatives = useMemo(() => {
    return [...(data.initiatives || [])]
      .filter((initiative) => initiative?.isActive !== false)
      .sort((a, b) => (a.order || 1) - (b.order || 1));
  }, [data.initiatives]);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (loading) {
    return (
      <main className="iqac-page">
        <div className="iqac-loading">
          <Spinner animation="border" role="status" />
          <h3>Loading IQAC Portal</h3>
          <p>Fetching Internal Quality Assurance Cell records...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="iqac-page">
      {/* ================= Hero Banner (Solid #002147 + 2-Col Snapshot) ================= */}
      <section className="iqac-hero">
        <div className="iqac-hero-grid">
          <div className="iqac-hero-content">
            <span className="iqac-hero-tag">
              INTERNAL QUALITY ASSURANCE CELL
            </span>
            <h1>{data.title || "IQAC"}</h1>
            {data.heroSubtitle && (
              <p className="iqac-hero-subtitle">{data.heroSubtitle}</p>
            )}
            <p className="iqac-hero-lead">
              {data.description ||
                "Driving continuous quality assurance across curriculum delivery, academic audits, stakeholder feedback, and institutional benchmarking at IMS Engineering College."}
            </p>

            <div className="iqac-hero-actions">
              <button
                type="button"
                className="iqac-hero-btn is-primary"
                onClick={() => scrollToSection("iqac-functions")}
              >
                <span>Core Functions</span>
                <FaArrowRight />
              </button>
              {members.length > 0 && (
                <button
                  type="button"
                  className="iqac-hero-btn is-secondary"
                  onClick={() => scrollToSection("iqac-composition")}
                >
                  <span>Composition</span>
                </button>
              )}
              {initiatives.length > 0 && (
                <button
                  type="button"
                  className="iqac-hero-btn is-secondary"
                  onClick={() => scrollToSection("iqac-initiatives")}
                >
                  <span>Initiatives</span>
                </button>
              )}
              {documents.length > 0 && (
                <button
                  type="button"
                  className="iqac-hero-btn is-secondary"
                  onClick={() => scrollToSection("iqac-documents")}
                >
                  <FaFileAlt />
                  <span>Reports &amp; Minutes</span>
                </button>
              )}
              <Link to="/iqac/aqar" className="iqac-hero-btn is-secondary">
                <span>AQAR Archive</span>
              </Link>
            </div>
          </div>

          <aside className="iqac-hero-panel" aria-label="IQAC Snapshot">
            <div className="iqac-hero-panel-head">
              <span>IQAC SNAPSHOT</span>
              <span className="iqac-hero-panel-pill">QUALITY BENCHMARK</span>
            </div>

            <div className="iqac-hero-panel-stats">
              <div className="iqac-panel-stat">
                <strong>{IQAC_CORE_FUNCTIONS.length}</strong>
                <span>Core Pillars</span>
              </div>
              <div className="iqac-panel-stat">
                <strong>{members.length}</strong>
                <span>Members</span>
              </div>
              <div className="iqac-panel-stat">
                <strong>{documents.length}</strong>
                <span>Documents</span>
              </div>
            </div>

            <p className="iqac-hero-panel-note">
              Structured quality monitoring across{" "}
              {initiatives.length > 0
                ? `${initiatives.length} active institutional quality initiatives, `
                : ""}
              academic audits, stakeholder feedback reviews, and accreditation
              readiness at IMS Engineering College.
            </p>
          </aside>
        </div>
      </section>

      {/* ================= Main Content Container (90% Width) ================= */}
      <div className="iqac-content">
        <div className="iqac-container">
          {error && (
            <div className="iqac-error-banner" role="alert">
              <div className="iqac-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="iqac-retry-btn"
                onClick={loadIQAC}
              >
                <FaSyncAlt />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* ================= Quick Summary Highlights Strip ================= */}
          <div className="iqac-stats-strip">
            <div className="iqac-stat-card">
              <div className="iqac-stat-icon">
                <FaAward />
              </div>
              <div>
                <strong>{IQAC_CORE_FUNCTIONS.length} Core Functions</strong>
                <span>Audits, Feedback &amp; Benchmarks</span>
              </div>
            </div>

            <div className="iqac-stat-card">
              <div className="iqac-stat-icon">
                <FaUsers />
              </div>
              <div>
                <strong>
                  {members.length > 0
                    ? `${members.length} Members`
                    : "Multi-Stakeholder"}
                </strong>
                <span>Academic &amp; External Representatives</span>
              </div>
            </div>

            <div className="iqac-stat-card">
              <div className="iqac-stat-icon">
                <FaStar />
              </div>
              <div>
                <strong>
                  {initiatives.length > 0
                    ? `${initiatives.length} Initiatives`
                    : "Quality Drives"}
                </strong>
                <span>OBE, FDPs &amp; Best Practices</span>
              </div>
            </div>

            <div className="iqac-stat-card">
              <div className="iqac-stat-icon">
                <FaFilePdf />
              </div>
              <div>
                <strong>
                  {documents.length > 0
                    ? `${documents.length} Documents`
                    : "IQAC Archive"}
                </strong>
                <span>Minutes &amp; Action Taken Reports</span>
              </div>
            </div>
          </div>

          {/* ================= Overview & About Card ================= */}
          <section className="iqac-card-section iqac-intro-section">
            <div className="iqac-intro-grid">
              <div className="iqac-intro-content">
                <span className="iqac-section-eyebrow">
                  01 • QUALITY MANDATE
                </span>
                <h2>{data.heading}</h2>
                <p>{data.description}</p>

                {data.aboutDescription && (
                  <div className="iqac-about-subblock">
                    <div className="iqac-about-subhead">
                      <span className="iqac-content-number">01</span>
                      <h3>{data.aboutHeading || "About IQAC"}</h3>
                    </div>
                    <p>{data.aboutDescription}</p>
                  </div>
                )}

                <div className="iqac-intro-chips">
                  <span>
                    <FaCheckCircle /> Outcome-Driven Benchmarking
                  </span>
                  <span>
                    <FaCheckCircle /> Academic Audits
                  </span>
                  <span>
                    <FaCheckCircle /> Stakeholder Feedback
                  </span>
                </div>
              </div>

              <div className="iqac-intro-card">
                <div className="iqac-intro-card-head">
                  <div className="iqac-intro-icon">
                    <FaAward />
                  </div>
                  <div>
                    <span className="iqac-intro-kicker">
                      INSTITUTIONAL QUALITY
                    </span>
                    <h3>Quality Enhancement</h3>
                  </div>
                </div>
                <p>
                  Continuous improvement in academic delivery, governance, and
                  administrative processes stands at the core of IMSEC&apos;s
                  IQAC framework.
                </p>
                <ul className="iqac-intro-list">
                  <li>
                    <FaCheckCircle /> NAAC &amp; NBA Accreditation Preparedness
                  </li>
                  <li>
                    <FaCheckCircle /> Regular Academic &amp; Administrative Audits
                  </li>
                  <li>
                    <FaCheckCircle /> Transparent Documentation &amp; AQAR Filing
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* ================= Coordinator Contact Card ================= */}
          {data.coordinatorName && (
            <section className="iqac-card-section">
              <div className="iqac-section-header">
                <span className="iqac-section-eyebrow">
                  IQAC COORDINATION DESK
                </span>
                <h2>Institutional Coordination</h2>
              </div>

              <div className="iqac-coordinator-card">
                <div className="iqac-coordinator-main">
                  <div className="iqac-coordinator-icon">
                    <FaUserTie />
                  </div>
                  <div>
                    <h3>{data.coordinatorName}</h3>
                    <p>{data.coordinatorDesignation}</p>
                  </div>
                </div>

                <div className="iqac-coordinator-contact">
                  {data.coordinatorEmail && (
                    <a href={`mailto:${data.coordinatorEmail}`}>
                      <FaEnvelope />
                      <span>{data.coordinatorEmail}</span>
                    </a>
                  )}
                  {data.coordinatorPhone && (
                    <a href={`tel:${data.coordinatorPhone}`}>
                      <FaPhone />
                      <span>{data.coordinatorPhone}</span>
                    </a>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* ================= IQAC Functions ================= */}
          <section className="iqac-card-section" id="iqac-functions">
            <div className="iqac-section-header">
              <span className="iqac-section-eyebrow">02 • CORE MANDATE</span>
              <h2>{data.functionsHeading}</h2>
              <p>{data.functionsDescription}</p>
            </div>

            <div className="iqac-function-grid">
              {IQAC_CORE_FUNCTIONS.map((item, index) => (
                <div className="iqac-function-card" key={item.title}>
                  <div className="iqac-function-top">
                    <div className="iqac-function-icon">{item.icon}</div>
                    <span className="iqac-function-num">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="iqac-function-desc">{item.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ================= IQAC Composition / Members ================= */}
          {members.length > 0 && (
            <section className="iqac-card-section" id="iqac-composition">
              <div className="iqac-section-head-row">
                <div className="iqac-section-header mb-0">
                  <span className="iqac-section-eyebrow">
                    03 • IQAC COMPOSITION
                  </span>
                  <h2>{data.membersHeading}</h2>
                  <p>{data.membersDescription}</p>
                </div>

                <div className="iqac-head-controls">
                  {members.length > 1 && (
                    <label className="iqac-sort-control">
                      <span>Sort</span>
                      <select
                        className="iqac-sort-select"
                        aria-label="Sort IQAC committee members"
                        value={memberSort}
                        onChange={(e) => setMemberSort(e.target.value)}
                      >
                        <option value="default">Default Order</option>
                        <option value="name-asc">Name: A to Z</option>
                        <option value="role">Role</option>
                      </select>
                    </label>
                  )}

                  <div className="iqac-count-chip">
                    <FaUsers />
                    <span>
                      Showing <strong>{filteredMembers.length}</strong> of{" "}
                      {members.length}
                    </span>
                  </div>
                </div>
              </div>

              {(members.length > 3 || memberRoles.length > 2) && (
                <div className="iqac-filter-toolbar">
                  <div className="iqac-search-box">
                    <FaSearch className="iqac-search-icon" />
                    <input
                      type="text"
                      placeholder="Filter committee members by name, designation, role, or department..."
                      aria-label="Search IQAC committee members"
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                    />
                    {memberSearch && (
                      <button
                        type="button"
                        className="iqac-search-clear-btn"
                        onClick={() => setMemberSearch("")}
                        aria-label="Clear member search"
                      >
                        <FaTimes />
                      </button>
                    )}
                  </div>

                  {memberRoles.length > 2 && (
                    <div className="iqac-role-pills">
                      {memberRoles.map((role) => (
                        <button
                          key={role}
                          type="button"
                          className={`iqac-role-pill ${
                            memberRoleFilter === role ? "is-active" : ""
                          }`}
                          onClick={() => setMemberRoleFilter(role)}
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {filteredMembers.length > 0 ? (
                <div className="iqac-members-grid">
                  {filteredMembers.map((member, index) => (
                    <div
                      className="iqac-member-card"
                      key={member._id || `member-${index}`}
                    >
                      <div className="iqac-member-top">
                        <div className="iqac-member-avatar">
                          {getInitials(member.name)}
                        </div>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                      </div>
                      <h3>{member.name}</h3>
                      <p>{member.designation}</p>
                      <div className="iqac-member-badges">
                        {member.role && (
                          <span className="iqac-member-role">
                            {member.role}
                          </span>
                        )}
                        {member.department && (
                          <span className="iqac-member-department">
                            {member.department}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="iqac-empty-box">
                  <p>No committee members matched your current filter.</p>
                  <button
                    type="button"
                    className="iqac-reset-btn"
                    onClick={() => {
                      setMemberSearch("");
                      setMemberRoleFilter("All");
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </section>
          )}

          {/* ================= IQAC Meetings Banner ================= */}
          <section className="iqac-meeting-card">
            <div className="iqac-meeting-icon">
              <FaCalendarAlt />
            </div>
            <div className="iqac-meeting-body">
              <span className="iqac-meeting-eyebrow">PERIODIC GOVERNANCE</span>
              <h2>{data.meetingsHeading}</h2>
              <p>{data.meetingsDescription}</p>
              <div className="iqac-meeting-footer">
                <div className="iqac-meeting-tags">
                  <span>Quarterly Reviews</span>
                  <span>Action Taken Reports</span>
                  <span>Academic Audit Follow-up</span>
                </div>
                {documents.length > 0 && (
                  <button
                    type="button"
                    className="iqac-meeting-jump-btn"
                    onClick={() => scrollToSection("iqac-documents")}
                  >
                    <FaFilePdf />
                    <span>View Minutes &amp; Reports</span>
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* ================= Quality Initiatives ================= */}
          {initiatives.length > 0 && (
            <section className="iqac-card-section" id="iqac-initiatives">
              <div className="iqac-section-head-row">
                <div className="iqac-section-header mb-0">
                  <span className="iqac-section-eyebrow">
                    04 • QUALITY INITIATIVES
                  </span>
                  <h2>{data.initiativesHeading}</h2>
                  <p>{data.initiativesDescription}</p>
                </div>
                <div className="iqac-count-chip">
                  <FaLayerGroup />
                  <span>
                    <strong>{initiatives.length}</strong> Initiatives
                  </span>
                </div>
              </div>

              <div className="iqac-initiatives-grid">
                {initiatives.map((initiative, index) => (
                  <div
                    className="iqac-initiative-card"
                    key={initiative._id || `initiative-${index}`}
                  >
                    <div className="iqac-initiative-head">
                      <div className="iqac-initiative-icon">
                        <FaStar />
                      </div>
                      <span className="iqac-initiative-num">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3>{initiative.title}</h3>
                    <p>{initiative.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ================= IQAC Reports & Documents ================= */}
          {documents.length > 0 && (
            <section className="iqac-card-section" id="iqac-documents">
              <div className="iqac-section-head-row">
                <div className="iqac-section-header mb-0">
                  <span className="iqac-section-eyebrow">
                    05 • IQAC ARCHIVE
                  </span>
                  <h2>{data.documentsHeading}</h2>
                  <p>
                    Access official IQAC minutes of meetings, action taken
                    reports, and institutional quality records with inline PDF
                    preview.
                  </p>
                </div>

                <div className="iqac-head-controls">
                  {documents.length > 1 && (
                    <label className="iqac-sort-control">
                      <span>Sort</span>
                      <select
                        className="iqac-sort-select"
                        aria-label="Sort IQAC documents"
                        value={docSort}
                        onChange={(e) => setDocSort(e.target.value)}
                      >
                        <option value="default">Default Order</option>
                        <option value="title-asc">Title: A to Z</option>
                      </select>
                    </label>
                  )}

                  <div className="iqac-count-chip">
                    <FaFilePdf />
                    <span>
                      Showing <strong>{filteredDocuments.length}</strong> of{" "}
                      {documents.length}
                    </span>
                  </div>
                </div>
              </div>

              <div className="iqac-search-box">
                <FaSearch className="iqac-search-icon" />
                <input
                  type="text"
                  placeholder="Search IQAC reports, minutes of meetings, or notices..."
                  aria-label="Search IQAC documents"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                />
                {docSearch && (
                  <button
                    type="button"
                    className="iqac-search-clear-btn"
                    onClick={() => setDocSearch("")}
                    aria-label="Clear document search"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>

              {filteredDocuments.length > 0 ? (
                <div className="iqac-documents-grid">
                  {filteredDocuments.map((document, index) => {
                    const docKey =
                      document._id || document.pdfUrl || `doc-${index}`;
                    const isPreviewOpen = previewDocId === docKey;

                    return (
                      <div className="iqac-document-item" key={docKey}>
                        <div className="iqac-document-card">
                          <div className="iqac-document-icon">
                            <FaFilePdf />
                          </div>

                          <div className="iqac-document-content">
                            <span className="iqac-document-number">
                              DOCUMENT {String(index + 1).padStart(2, "0")}
                            </span>
                            <h3>{document.title}</h3>
                            {document.heading && <p>{document.heading}</p>}
                          </div>

                          <div className="iqac-document-buttons">
                            <button
                              type="button"
                              className={`iqac-preview-btn ${
                                isPreviewOpen ? "is-active" : ""
                              }`}
                              onClick={() =>
                                setPreviewDocId((prev) =>
                                  prev === docKey ? null : docKey
                                )
                              }
                            >
                              {isPreviewOpen ? <FaEyeSlash /> : <FaEye />}
                              <span>
                                {isPreviewOpen ? "Hide Preview" : "Preview"}
                              </span>
                            </button>
                            <a
                              href={document.pdfUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="iqac-view-btn"
                            >
                              <FaExternalLinkAlt />
                              <span>Open</span>
                            </a>
                            <a
                              href={document.pdfUrl}
                              download
                              target="_blank"
                              rel="noreferrer"
                              className="iqac-download-btn"
                            >
                              <FaDownload />
                              <span>Download</span>
                            </a>
                          </div>
                        </div>

                        {isPreviewOpen && (
                          <div className="iqac-preview-box">
                            <div className="iqac-preview-bar">
                              <span className="iqac-preview-title">
                                <FaFilePdf />
                                <span>{document.title}</span>
                              </span>
                              <div className="iqac-preview-actions">
                                <a
                                  href={document.pdfUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="iqac-preview-bar-link"
                                >
                                  <FaExternalLinkAlt />
                                  <span>New Tab</span>
                                </a>
                                <button
                                  type="button"
                                  className="iqac-preview-close-btn"
                                  onClick={() => setPreviewDocId(null)}
                                  aria-label="Close document preview"
                                >
                                  <FaTimes />
                                </button>
                              </div>
                            </div>
                            <iframe
                              title={document.title || "IQAC Document Preview"}
                              src={document.pdfUrl}
                              className="iqac-preview-iframe"
                              loading="lazy"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="iqac-empty-box">
                  <p>No IQAC documents matched your search.</p>
                  {docSearch && (
                    <button
                      type="button"
                      className="iqac-reset-btn"
                      onClick={() => setDocSearch("")}
                    >
                      Clear Search
                    </button>
                  )}
                </div>
              )}
            </section>
          )}

          {/* ================= Bottom Institutional Banner ================= */}
          <div className="iqac-cta-banner">
            <div className="iqac-cta-copy">
              <span className="iqac-cta-badge">NAAC &amp; NBA ALIGNED</span>
              <h3>Sustaining Academic &amp; Governance Excellence</h3>
              <p>
                IMSEC&apos;s IQAC acts as a nodal agency for quality-related
                initiatives, benchmarking institutional performance against
                national accreditation standards.
              </p>
            </div>

            <div className="iqac-cta-actions">
              <Link to="/iqac/naac" className="iqac-cta-btn is-gold">
                <span>NAAC Accreditation</span>
                <FaArrowRight />
              </Link>
              <Link to="/iqac/aqar" className="iqac-cta-btn is-outline">
                <span>AQAR Reports</span>
              </Link>
              <Link to="/iqac/nirf" className="iqac-cta-btn is-outline">
                <span>NIRF</span>
              </Link>
              <Link to="/iqac/nba" className="iqac-cta-btn is-outline">
                <span>NBA</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default IQAC;

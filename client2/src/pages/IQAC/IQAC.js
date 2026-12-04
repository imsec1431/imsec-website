import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Spinner } from "react-bootstrap";
import {
  FaAward,
  FaCalendarAlt,
  FaCheckCircle,
  FaDownload,
  FaEnvelope,
  FaExclamationCircle,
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
  "Academic Quality Enhancement",
  "Quality Documentation & Audits",
  "Stakeholder Feedback & Analysis",
  "Academic & Administrative Review",
  "Continuous Quality Monitoring",
  "Institutional Best Practices",
];

const IQAC = () => {
  const [data, setData] = useState(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [docSearch, setDocSearch] = useState("");
  const [memberSearch, setMemberSearch] = useState("");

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

  const filteredMembers = useMemo(() => {
    const query = memberSearch.trim().toLowerCase();
    if (!query) return members;

    return members.filter((member) =>
      [member.name, member.designation, member.role, member.department]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(query))
    );
  }, [members, memberSearch]);

  const documents = useMemo(() => {
    return [...(data.documents || [])]
      .filter((document) => document?.published !== false && document?.pdfUrl)
      .sort((a, b) => (a.order || 1) - (b.order || 1));
  }, [data.documents]);

  const filteredDocuments = useMemo(() => {
    const query = docSearch.trim().toLowerCase();
    if (!query) return documents;

    return documents.filter((document) =>
      [document.title, document.heading]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(query))
    );
  }, [documents, docSearch]);

  const initiatives = useMemo(() => {
    return [...(data.initiatives || [])]
      .filter((initiative) => initiative?.isActive !== false)
      .sort((a, b) => (a.order || 1) - (b.order || 1));
  }, [data.initiatives]);

  if (loading) {
    return (
      <main className="iqac-page">
        <div className="iqac-loading">
          <Spinner animation="border" role="status" />
          <p>Loading IQAC Information...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="iqac-page">
      {/* ================= Hero Banner (90% Width, Centered) ================= */}
      <section className="iqac-hero">
        <div className="iqac-hero-content">
          <span className="iqac-hero-tag">INTERNAL QUALITY ASSURANCE CELL</span>
          <h1>{data.title || "IQAC"}</h1>
          {data.heroSubtitle && <p>{data.heroSubtitle}</p>}

          <div className="iqac-hero-meta">
            <span>
              <FaShieldAlt />
              Continuous Quality Assurance
            </span>
            {members.length > 0 && (
              <span>
                <FaUsers />
                <strong>{members.length}</strong> Committee Members
              </span>
            )}
            {initiatives.length > 0 && (
              <span>
                <FaStar />
                <strong>{initiatives.length}</strong> Quality Initiatives
              </span>
            )}
            {documents.length > 0 && (
              <span>
                <FaFilePdf />
                <strong>{documents.length}</strong> Reports &amp; Minutes
              </span>
            )}
          </div>
        </div>
      </section>

      {/* ================= Main Content Container (90% Width) ================= */}
      <div className="iqac-content">
        <div className="iqac-container">
          {error && (
            <div className="iqac-error-banner">
              <div className="iqac-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="iqac-retry-btn"
                onClick={loadIQAC}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* ================= Overview & Highlight Card ================= */}
          <section className="iqac-card-section iqac-intro-section">
            <div className="iqac-intro-grid">
              <div className="iqac-intro-content">
                <span className="iqac-section-eyebrow">QUALITY MANDATE</span>
                <h2>{data.heading}</h2>
                <p>{data.description}</p>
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
                <div className="iqac-intro-icon">
                  <FaAward />
                </div>
                <h3>Quality Enhancement</h3>
                <p>
                  Continuous improvement in academic delivery, governance, and
                  administrative processes stands at the core of IMSEC&apos;s
                  IQAC framework.
                </p>
              </div>
            </div>
          </section>

          {/* ================= About IQAC ================= */}
          <section className="iqac-card-section">
            <div className="iqac-section-header">
              <span className="iqac-section-eyebrow">01 • OVERVIEW</span>
              <h2>{data.aboutHeading}</h2>
            </div>
            <div className="iqac-about-box">
              <div className="iqac-content-number">01</div>
              <p>{data.aboutDescription}</p>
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
          <section className="iqac-card-section">
            <div className="iqac-section-header">
              <span className="iqac-section-eyebrow">02 • CORE MANDATE</span>
              <h2>{data.functionsHeading}</h2>
              <p>{data.functionsDescription}</p>
            </div>

            <div className="iqac-function-grid">
              {IQAC_CORE_FUNCTIONS.map((item, index) => (
                <div className="iqac-function-card" key={item}>
                  <div className="iqac-function-icon">
                    <FaCheckCircle />
                  </div>
                  <div>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <h3>{item}</h3>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ================= IQAC Composition / Members ================= */}
          {members.length > 0 && (
            <section className="iqac-card-section">
              <div className="iqac-section-head-row">
                <div className="iqac-section-header mb-0">
                  <span className="iqac-section-eyebrow">
                    03 • IQAC COMPOSITION
                  </span>
                  <h2>{data.membersHeading}</h2>
                  <p>{data.membersDescription}</p>
                </div>

                <div className="iqac-count-chip">
                  <FaUsers />
                  <span>
                    Showing <strong>{filteredMembers.length}</strong> of{" "}
                    {members.length}
                  </span>
                </div>
              </div>

              {members.length > 6 && (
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
              )}

              {filteredMembers.length > 0 ? (
                <div className="iqac-members-grid">
                  {filteredMembers.map((member, index) => (
                    <div
                      className="iqac-member-card"
                      key={member._id || `member-${index}`}
                    >
                      <div className="iqac-member-top">
                        <div className="iqac-member-icon">
                          <FaUsers />
                        </div>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                      </div>
                      <h3>{member.name}</h3>
                      <p>{member.designation}</p>
                      <div className="iqac-member-badges">
                        {member.role && (
                          <span className="iqac-member-role">{member.role}</span>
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
                  <p>No committee members matched your filter.</p>
                </div>
              )}
            </section>
          )}

          {/* ================= IQAC Meetings Banner ================= */}
          <section className="iqac-meeting-card">
            <div className="iqac-meeting-icon">
              <FaCalendarAlt />
            </div>
            <div>
              <span className="iqac-meeting-eyebrow">PERIODIC GOVERNANCE</span>
              <h2>{data.meetingsHeading}</h2>
              <p>{data.meetingsDescription}</p>
            </div>
          </section>

          {/* ================= Quality Initiatives ================= */}
          {initiatives.length > 0 && (
            <section className="iqac-card-section">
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
                    <div className="iqac-initiative-icon">
                      <FaStar />
                    </div>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <h3>{initiative.title}</h3>
                    <p>{initiative.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ================= IQAC Reports & Documents ================= */}
          {documents.length > 0 && (
            <section className="iqac-card-section">
              <div className="iqac-section-head-row">
                <div className="iqac-section-header mb-0">
                  <span className="iqac-section-eyebrow">
                    05 • IQAC ARCHIVE
                  </span>
                  <h2>{data.documentsHeading}</h2>
                  <p>
                    Access official IQAC minutes of meetings, action taken
                    reports, and institutional quality records.
                  </p>
                </div>

                <div className="iqac-count-chip">
                  <FaFilePdf />
                  <span>
                    Showing <strong>{filteredDocuments.length}</strong> of{" "}
                    {documents.length}
                  </span>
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
                  {filteredDocuments.map((document, index) => (
                    <div
                      className="iqac-document-card"
                      key={document._id || `document-${index}`}
                    >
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
                        <a
                          href={document.pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="iqac-view-btn"
                        >
                          <FaFilePdf />
                          <span>View</span>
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
                  ))}
                </div>
              ) : (
                <div className="iqac-empty-box">
                  <p>No IQAC documents matched your search.</p>
                </div>
              )}
            </section>
          )}

          {/* ================= Bottom Institutional Banner ================= */}
          <div className="iqac-cta-banner">
            <span className="iqac-cta-badge">NAAC &amp; NBA ALIGNED</span>
            <h3>Sustaining Academic &amp; Governance Excellence</h3>
            <p>
              IMSEC&apos;s IQAC acts as a nodal agency for quality-related
              initiatives, benchmarking institutional performance against national
              accreditation standards.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default IQAC;

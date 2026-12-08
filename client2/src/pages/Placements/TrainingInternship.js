import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaArrowRight,
  FaBriefcase,
  FaCheckCircle,
  FaDownload,
  FaEnvelope,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaEyeSlash,
  FaFilePdf,
  FaGraduationCap,
  FaPhone,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaUserGraduate,
  FaUsers,
} from "react-icons/fa";
import trainingInternshipService from "../../services/trainingInternshipService";
import "./trainingInternship.css";

const DEFAULT_DESCRIPTION =
  "The Training and Internship Cell facilitates structured industrial training, summer internships, live project mentorship, and technical skill-building opportunities to bridge academic concepts with real-world industry practices.";

const TrainingInternship = () => {
  const [data, setData] = useState({
    hero: {
      title: "Training & Internship",
      subtitle: "Training and Internship Cell",
      breadcrumb: "Home / Training & Internship",
    },
    introduction: {
      heading: "Training & Internship",
      description: DEFAULT_DESCRIPTION,
    },
    team: [],
    details: [],
    documents: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [teamSearch, setTeamSearch] = useState("");
  const [teamSort, setTeamSort] = useState("order");
  const [docSearch, setDocSearch] = useState("");
  const [previewDocId, setPreviewDocId] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await trainingInternshipService.getTrainingInternship();
      const pageData = response?.data?.data || response?.data || response;

      setData({
        hero: {
          title: pageData?.hero?.title || "Training & Internship",
          subtitle:
            pageData?.hero?.subtitle || "Training and Internship Cell",
          breadcrumb:
            pageData?.hero?.breadcrumb || "Home / Training & Internship",
        },
        introduction: {
          heading: pageData?.introduction?.heading || "Training & Internship",
          description:
            pageData?.introduction?.description || DEFAULT_DESCRIPTION,
        },
        team: Array.isArray(pageData?.team) ? pageData.team : [],
        details: Array.isArray(pageData?.details) ? pageData.details : [],
        documents: Array.isArray(pageData?.documents)
          ? pageData.documents
          : [],
      });
    } catch (err) {
      console.error("Training & Internship Page Error:", err);
      setError(
        err?.message ||
          "Unable to load Training & Internship information right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const teamMembers = useMemo(() => {
    return [...(data.team || [])]
      .filter((member) => member?.published !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [data.team]);

  const filteredTeam = useMemo(() => {
    const query = teamSearch.trim().toLowerCase();

    const matched = !query
      ? teamMembers
      : teamMembers.filter((member) =>
          [member.name, member.designation, member.qualification, member.email]
            .filter(Boolean)
            .some((val) => String(val).toLowerCase().includes(query))
        );

    if (teamSort === "name-asc") {
      return [...matched].sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""))
      );
    }
    return matched;
  }, [teamMembers, teamSearch, teamSort]);

  const detailItems = useMemo(() => {
    return [...(data.details || [])]
      .filter((item) => item?.published !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [data.details]);

  const documents = useMemo(() => {
    return [...(data.documents || [])]
      .filter((doc) => doc?.published !== false && doc?.pdfUrl)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [data.documents]);

  const filteredDocuments = useMemo(() => {
    const query = docSearch.trim().toLowerCase();
    if (!query) return documents;

    return documents.filter((doc) =>
      [doc.title, doc.heading]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(query))
    );
  }, [documents, docSearch]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="training-public-hero">
      <div className="training-hero-grid">
        <div className="training-hero-content">
          <span className="training-hero-eyebrow">
            Career &amp; Industry Readiness
          </span>
          <h1>{data.hero.title}</h1>
          <p>{data.hero.subtitle}</p>

          <div className="training-hero-actions">
            {detailItems.length > 0 && (
              <button
                type="button"
                className="training-hero-btn is-primary"
                onClick={() => scrollToSection("training-opportunities")}
              >
                Explore Programs <FaArrowRight />
              </button>
            )}
            {documents.length > 0 && (
              <button
                type="button"
                className="training-hero-btn is-secondary"
                onClick={() => scrollToSection("training-documents")}
              >
                Documents &amp; Circulars
              </button>
            )}
            <Link
              to="/Placements/PlacementsRecords"
              className="training-hero-btn is-secondary"
            >
              Placement Records <FaArrowRight />
            </Link>
            <Link
              to="/Placements/T&PActivities"
              className="training-hero-btn is-secondary"
            >
              T&amp;P Activities
            </Link>
          </div>
        </div>

        <aside
          className="training-hero-panel"
          aria-label="Training and Internship Cell Snapshot"
        >
          <div className="training-hero-panel-head">
            <span>Cell Snapshot</span>
            <span className="training-hero-panel-pill">Industry Bridge</span>
          </div>

          <div className="training-hero-panel-stats">
            <div className="training-panel-stat">
              <strong>{teamMembers.length}</strong>
              <span>Coordinators</span>
            </div>
            <div className="training-panel-stat">
              <strong>{detailItems.length}</strong>
              <span>Programs</span>
            </div>
            <div className="training-panel-stat">
              <strong>{documents.length}</strong>
              <span>Guides</span>
            </div>
          </div>

          <p className="training-hero-panel-note">
            Coordinating industrial training, summer internships, NOC processes,
            and corporate project mentoring across engineering departments.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <main className="training-public-page">
        {renderHero()}

        <div className="training-public-loading">
          <Spinner animation="border" role="status" />
          <h3>Loading Training &amp; Internship...</h3>
          <p>Fetching coordinator profiles, programs, and resources.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="training-public-page">
      {/* ================= Hero Banner (Solid #002147 Navy + 2-Col Snapshot Panel) ================= */}
      {renderHero()}

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="training-content">
        <div className="training-public-container">
          {error && (
            <div className="training-error-banner" role="alert">
              <div className="training-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="training-retry-btn"
                onClick={loadData}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* ================= Introduction Highlight Box ================= */}
          <section className="training-section">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="training-section-label">About The Cell</span>
                <h2>{data.introduction.heading}</h2>
                <p>
                  {data.introduction.description || DEFAULT_DESCRIPTION}
                </p>
                <div className="training-intro-chips">
                  <span>
                    <FaCheckCircle /> Summer &amp; Final-Year Internships
                  </span>
                  <span>
                    <FaCheckCircle /> Skill Certifications
                  </span>
                  <span>
                    <FaCheckCircle /> Industry Mentorship
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="training-highlight-box">
                  <div className="training-highlight-icon">
                    <FaBriefcase />
                  </div>
                  <h3>Hands-On Career Exposure</h3>
                  <p>
                    Connecting classroom fundamentals with structured corporate
                    internships, project training, and domain certification
                    pipelines across departments.
                  </p>
                </div>
              </Col>
            </Row>
          </section>

          {/* ================= Team Coordinators Section ================= */}
          {teamMembers.length > 0 && (
            <section className="training-section" id="training-coordinators">
              <div className="training-head-row">
                <div className="training-section-heading mb-0">
                  <span className="training-section-label">Our Team</span>
                  <h2>Training &amp; Internship Team</h2>
                  <p>
                    Meet the faculty coordinators guiding industrial training,
                    internship approvals, and corporate tie-ups.
                  </p>
                </div>

                <div className="training-head-controls">
                  <div className="training-count-chip">
                    <FaUsers />
                    <span>
                      Showing <strong>{filteredTeam.length}</strong> of{" "}
                      {teamMembers.length}
                    </span>
                  </div>

                  {teamMembers.length > 1 && (
                    <select
                      className="training-sort-select"
                      aria-label="Sort team coordinators"
                      value={teamSort}
                      onChange={(e) => setTeamSort(e.target.value)}
                    >
                      <option value="order">Sort: Default Order</option>
                      <option value="name-asc">Name: A to Z</option>
                    </select>
                  )}
                </div>
              </div>

              {teamMembers.length > 3 && (
                <div className="training-search-box">
                  <FaSearch className="training-search-icon" />
                  <input
                    type="text"
                    placeholder="Filter team by name, designation, qualification, or email..."
                    aria-label="Search Training & Internship team members"
                    value={teamSearch}
                    onChange={(e) => setTeamSearch(e.target.value)}
                  />
                  {teamSearch && (
                    <button
                      type="button"
                      className="training-search-clear-btn"
                      onClick={() => setTeamSearch("")}
                      aria-label="Clear team search"
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>
              )}

              {filteredTeam.length > 0 ? (
                <div className="training-team-grid">
                  {filteredTeam.map((member, index) => (
                    <article
                      className="training-team-card"
                      key={member._id || `team-${index}`}
                    >
                      <div className="training-team-photo">
                        {member.photo ? (
                          <img
                            src={member.photo}
                            alt={member.name}
                            loading="lazy"
                          />
                        ) : (
                          <div className="training-team-placeholder">
                            <FaUserGraduate />
                          </div>
                        )}
                        <span className="training-team-badge">
                          #{String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="training-team-content">
                        <h3>{member.name}</h3>

                        {member.designation && (
                          <div className="training-team-designation">
                            {member.designation}
                          </div>
                        )}

                        {member.qualification && (
                          <div className="training-team-qual-chip">
                            <FaGraduationCap />
                            <span>{member.qualification}</span>
                          </div>
                        )}

                        {member.details && (
                          <p className="training-team-details">
                            {member.details}
                          </p>
                        )}

                        {(member.email || member.phone) && (
                          <div className="training-team-contact">
                            {member.email && (
                              <a href={`mailto:${member.email}`}>
                                <FaEnvelope />
                                <span>{member.email}</span>
                              </a>
                            )}
                            {member.phone && (
                              <a href={`tel:${member.phone}`}>
                                <FaPhone />
                                <span>{member.phone}</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="training-empty-box">
                  <p>No team coordinators matched your filter.</p>
                </div>
              )}
            </section>
          )}

          {/* ================= Training / Internship Details ================= */}
          {detailItems.length > 0 && (
            <section className="training-section" id="training-opportunities">
              <div className="training-section-heading">
                <span className="training-section-label">
                  Program Framework
                </span>
                <h2>Training &amp; Internship Opportunities</h2>
                <p>
                  Key tracks, industrial training initiatives, and internship
                  processes supported across academic sessions.
                </p>
              </div>

              <div className="training-details-grid">
                {detailItems.map((item, index) => (
                  <article
                    className="training-detail-card"
                    key={item._id || `detail-${index}`}
                  >
                    <div className="training-detail-top">
                      <span className="training-detail-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {item.title && (
                        <span className="training-detail-title">
                          {item.title}
                        </span>
                      )}
                    </div>
                    <h3>{item.heading}</h3>
                    {item.description && <p>{item.description}</p>}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* ================= Documents Repository ================= */}
          {documents.length > 0 && (
            <section className="training-section" id="training-documents">
              <div className="training-head-row">
                <div className="training-section-heading mb-0">
                  <span className="training-section-label">Resources</span>
                  <h2>Important Documents &amp; Circulars</h2>
                  <p>
                    Access internship guidelines, NOC formats, training manuals,
                    and official policy documents.
                  </p>
                </div>

                <div className="training-count-chip">
                  <FaFilePdf />
                  <span>
                    Showing <strong>{filteredDocuments.length}</strong> of{" "}
                    {documents.length}
                  </span>
                </div>
              </div>

              <div className="training-search-box">
                <FaSearch className="training-search-icon" />
                <input
                  type="text"
                  placeholder="Search training & internship documents..."
                  aria-label="Search Training & Internship documents"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                />
                {docSearch && (
                  <button
                    type="button"
                    className="training-search-clear-btn"
                    onClick={() => setDocSearch("")}
                    aria-label="Clear document search"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>

              {filteredDocuments.length > 0 ? (
                <div className="training-document-grid">
                  {filteredDocuments.map((document, index) => {
                    const docKey = document._id || `doc-${index}`;
                    const isPreviewOpen = previewDocId === docKey;

                    return (
                      <article className="training-document-card" key={docKey}>
                        <div className="training-document-row">
                          <div className="training-document-icon">
                            <FaFilePdf />
                          </div>

                          <div className="training-document-content">
                            <span className="training-document-number">
                              DOCUMENT {String(index + 1).padStart(2, "0")}
                            </span>
                            <h3>{document.title}</h3>
                            {document.heading && <p>{document.heading}</p>}

                            <div className="training-document-actions">
                              <button
                                type="button"
                                className="training-preview-btn"
                                onClick={() =>
                                  setPreviewDocId(
                                    isPreviewOpen ? null : docKey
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
                                rel="noopener noreferrer"
                                className="training-document-btn"
                              >
                                <FaFilePdf />
                                <span>View Document</span>
                                <FaExternalLinkAlt />
                              </a>
                              <a
                                href={document.pdfUrl}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                className="training-download-btn"
                              >
                                <FaDownload />
                                <span>Download</span>
                              </a>
                            </div>
                          </div>
                        </div>

                        {isPreviewOpen && (
                          <div className="training-preview-frame-wrap">
                            <iframe
                              title={
                                document.title || "Training Document PDF"
                              }
                              src={document.pdfUrl}
                              className="training-preview-iframe"
                            />
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="training-empty-box">
                  <p>No training documents matched your search.</p>
                </div>
              )}
            </section>
          )}

          {/* ================= Bottom CTA Banner ================= */}
          <div className="training-info-box">
            <div className="training-cta-copy">
              <span className="training-info-label">
                Training &amp; Internship Cell
              </span>
              <h3>Building Industry-Ready Professionals</h3>
              <p>
                The Training and Internship Cell empowers students with
                practical workplace exposure, technical proficiency, and career
                confidence before graduation.
              </p>
            </div>

            <div className="training-cta-actions">
              <Link
                to="/Placements/PlacementsRecords"
                className="training-cta-btn is-gold"
              >
                Placement Records <FaArrowRight />
              </Link>
              <Link
                to="/Placements/OurRecruiters"
                className="training-cta-btn is-outline"
              >
                Our Recruiters
              </Link>
              <Link
                to="/Placements/T&PActivities"
                className="training-cta-btn is-outline"
              >
                T&amp;P Activities
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default TrainingInternship;

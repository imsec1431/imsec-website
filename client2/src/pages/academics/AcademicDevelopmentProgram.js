import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Container, Row, Spinner } from "react-bootstrap";
import {
  FaBookOpen,
  FaCalendarAlt,
  FaChalkboardTeacher,
  FaExternalLinkAlt,
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaMapMarkerAlt,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaUsers,
  FaYoutube,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { getAcademicDevelopmentPrograms } from "../../services/academicDevelopmentProgramPublicService";

import "./AcademicDevelopmentProgram.css";

const featuredProgramImage =
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80";

const AcademicDevelopmentProgram = () => {
  const [programs, setPrograms] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPrograms = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getAcademicDevelopmentPrograms();

      if (res?.data?.success) {
        const activeItems = (res.data.data || []).filter((item) => item.active);
        setPrograms(activeItems);
      } else {
        setPrograms([]);
      }
    } catch (err) {
      console.error("Failed to fetch academic development programs:", err);
      setError(
        err?.response?.data?.message ||
          "Unable to load Academic Development Programs.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  const counts = useMemo(() => {
    const upcoming = programs.filter(
      (item) => item.status === "Upcoming",
    ).length;
    const completed = programs.filter(
      (item) => item.status !== "Upcoming",
    ).length;
    return {
      All: programs.length,
      Upcoming: upcoming,
      Completed: completed,
    };
  }, [programs]);

  const filteredPrograms = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return programs.filter((item) => {
      const normalizedStatus =
        item.status === "Upcoming" ? "Upcoming" : "Completed";
      const statusMatch =
        statusFilter === "All" || normalizedStatus === statusFilter;
      const searchMatch =
        !query ||
        String(item.title || "")
          .toLowerCase()
          .includes(query) ||
        String(item.venue || "")
          .toLowerCase()
          .includes(query);
      return statusMatch && searchMatch;
    });
  }, [programs, statusFilter, searchText]);

  if (loading) {
    return (
      <div className="academicDevelopmentProgramPage">
        <div className="adpLoadingState">
          <Spinner animation="border" />
          <p>Loading Academic Development Programs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="academicDevelopmentProgramPage">
      {/* ================= HERO (90% WIDTH) ================= */}
      <section className="adp-hero">
        <div className="adpHeroContainer text-center">
          <span className="adpEyebrow">ACADEMICS</span>

          <h1 className="text-center">Academic Development Programs</h1>

          <p className="text-center">
            Enhancing teaching quality, research capability, innovation, and
            professional excellence among faculty members and academic
            professionals.
          </p>

          {programs.length > 0 && (
            <div className="adpHeroMeta">
              <span>
                <strong>{counts.All}</strong> Total Programs
              </span>
              {counts.Upcoming > 0 && (
                <span>
                  <strong>{counts.Upcoming}</strong> Upcoming
                </span>
              )}
              {counts.Completed > 0 && (
                <span>
                  <strong>{counts.Completed}</strong> Completed
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      <div className="adpContainer">
        {error && (
          <div className="adpErrorCard">
            <p>{error}</p>
            <button
              type="button"
              className="adpRetryBtn"
              onClick={fetchPrograms}
            >
              <FaSyncAlt /> Retry
            </button>
          </div>
        )}

        {/* ================= ABOUT ================= */}
        <section className="adp-about">
          <Container fluid className="px-0">
            <Row className="align-items-center g-4">
              <Col lg={6}>
                <img
                  src={featuredProgramImage}
                  alt="Academic Development Program seminar session"
                  className="img-fluid adp-image"
                />
              </Col>

              <Col lg={6}>
                <span className="section-tag">ACADEMIC EXCELLENCE</span>

                <h2 className="section-title">
                  Faculty Growth &amp; Pedagogical Innovation
                </h2>

                <p>
                  Academic Development Programs are designed to enhance teaching
                  quality, research capability, innovation, leadership, and
                  professional skills among faculty members and academic
                  professionals.
                </p>

                <p>
                  These initiatives promote continuous learning, modern
                  pedagogy, industry collaboration, and excellence in higher
                  education.
                </p>
              </Col>
            </Row>
          </Container>
        </section>

        {/* ================= PROGRAMS ================= */}
        <section className="program-section">
          <Container fluid className="px-0">
            <div className="adpProgramsTop">
              <div>
                <span className="section-tag">PROGRAMS</span>
                <h2 className="section-title">
                  Upcoming &amp; Completed Programs
                </h2>
              </div>

              {programs.length > 0 && (
                <div className="adpFilterToolbar">
                  <div className="adpFilterPills" role="tablist">
                    {["All", "Upcoming", "Completed"].map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={statusFilter === tab}
                        className={`adpFilterPill ${
                          statusFilter === tab ? "is-active" : ""
                        }`}
                        onClick={() => setStatusFilter(tab)}
                      >
                        <span>{tab}</span>
                        <small>{counts[tab]}</small>
                      </button>
                    ))}
                  </div>

                  <div className="adpSearchBox">
                    <FaSearch className="adpSearchIcon" aria-hidden="true" />
                    <input
                      type="text"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      placeholder="Search by program title or venue..."
                      aria-label="Search programs"
                    />
                    {searchText && (
                      <button
                        type="button"
                        className="adpClearBtn"
                        onClick={() => setSearchText("")}
                        aria-label="Clear search"
                      >
                        <FaTimes />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {programs.length === 0 ? (
              <div className="adpEmptyState">
                <div className="adpEmptyIcon">
                  <FaChalkboardTeacher />
                </div>
                <h3>No Programs Available</h3>
                <p>
                  Academic development programs will appear here once published.
                </p>
              </div>
            ) : filteredPrograms.length === 0 ? (
              <div className="adpEmptyState">
                <div className="adpEmptyIcon">
                  <FaSearch />
                </div>
                <h3>No Matching Programs Found</h3>
                <p>Try clearing your search text or switching the status tab.</p>
                <button
                  type="button"
                  className="adpRetryBtn"
                  onClick={() => {
                    setSearchText("");
                    setStatusFilter("All");
                  }}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <Row className="g-4">
                {filteredPrograms.map((item) => (
                  <Col xl={3} lg={4} md={6} key={item._id}>
                    <article className="program-card">
                      {item.image && (
                        <div className="program-card-thumb">
                          <img src={item.image} alt={item.title} />
                          <span
                            className={
                              item.status === "Upcoming"
                                ? "upcoming"
                                : "completed"
                            }
                          >
                            {item.status}
                          </span>
                        </div>
                      )}

                      {!item.image && (
                        <span
                          className={`mb-2 ${
                            item.status === "Upcoming"
                              ? "upcoming"
                              : "completed"
                          }`}
                        >
                          {item.status}
                        </span>
                      )}

                      <h4>{item.title}</h4>

                      <div className="program-card-meta">
                        {item.date && (
                          <p>
                            <FaCalendarAlt aria-hidden="true" />
                            <span>
                              {new Date(item.date).toLocaleDateString()}
                            </span>
                          </p>
                        )}

                        {item.venue && (
                          <p>
                            <FaMapMarkerAlt aria-hidden="true" />
                            <span>{item.venue}</span>
                          </p>
                        )}
                      </div>

                      {item.status === "Upcoming" ? (
                        <div className="program-card-actions">
                          {item.detailsLink && (
                            <a
                              href={item.detailsLink}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-outline-primary"
                            >
                              <FaExternalLinkAlt /> View Details
                            </a>
                          )}

                          {item.registrationLink && (
                            <a
                              href={item.registrationLink}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-warning"
                            >
                              Register Now
                            </a>
                          )}
                        </div>
                      ) : (
                        <div className="program-social">
                          {item.facebookLink && (
                            <a
                              href={item.facebookLink}
                              target="_blank"
                              rel="noreferrer"
                              className="facebook"
                              aria-label="Facebook"
                            >
                              <FaFacebookF />
                            </a>
                          )}

                          {item.instagramLink && (
                            <a
                              href={item.instagramLink}
                              target="_blank"
                              rel="noreferrer"
                              className="instagram"
                              aria-label="Instagram"
                            >
                              <FaInstagram />
                            </a>
                          )}

                          {item.linkedinLink && (
                            <a
                              href={item.linkedinLink}
                              target="_blank"
                              rel="noreferrer"
                              className="linkedin"
                              aria-label="LinkedIn"
                            >
                              <FaLinkedinIn />
                            </a>
                          )}

                          {item.youtubeLink && (
                            <a
                              href={item.youtubeLink}
                              target="_blank"
                              rel="noreferrer"
                              className="youtube"
                              aria-label="YouTube"
                            >
                              <FaYoutube />
                            </a>
                          )}

                          {item.twitterLink && (
                            <a
                              href={item.twitterLink}
                              target="_blank"
                              rel="noreferrer"
                              className="twitter"
                              aria-label="X"
                            >
                              <FaXTwitter />
                            </a>
                          )}
                        </div>
                      )}
                    </article>
                  </Col>
                ))}
              </Row>
            )}
          </Container>
        </section>

        {/* ================= OBJECTIVES ================= */}
        <section className="objective-section">
          <Container fluid className="px-0">
            <div className="text-center mb-4">
              <span className="section-tag">OBJECTIVES</span>
              <h2 className="section-title">Program Objectives</h2>
            </div>

            <Row className="g-4">
              <Col lg={3} md={6}>
                <div className="objective-card">
                  <div className="objective-icon-box" aria-hidden="true">
                    <FaChalkboardTeacher className="objective-icon" />
                  </div>
                  <h4>Teaching Excellence</h4>
                  <p>
                    Enhance innovative teaching and learning methodologies.
                  </p>
                </div>
              </Col>

              <Col lg={3} md={6}>
                <div className="objective-card">
                  <div className="objective-icon-box" aria-hidden="true">
                    <FaBookOpen className="objective-icon" />
                  </div>
                  <h4>Research</h4>
                  <p>
                    Encourage quality research, innovation, and publications.
                  </p>
                </div>
              </Col>

              <Col lg={3} md={6}>
                <div className="objective-card">
                  <div className="objective-icon-box" aria-hidden="true">
                    <FaUsers className="objective-icon" />
                  </div>
                  <h4>Leadership</h4>
                  <p>
                    Develop academic leadership and professional competencies.
                  </p>
                </div>
              </Col>

              <Col lg={3} md={6}>
                <div className="objective-card">
                  <div className="objective-icon-box" aria-hidden="true">
                    <FaCalendarAlt className="objective-icon" />
                  </div>
                  <h4>Continuous Learning</h4>
                  <p>Promote lifelong learning and faculty development.</p>
                </div>
              </Col>
            </Row>
          </Container>
        </section>

        {/* ================= CTA ================= */}
        <section className="adp-cta">
          <div className="adp-cta-inner">
            <div>
              <h2>Join Our Academic Development Programs</h2>
              <p>
                Enhance your academic excellence, research capabilities, and
                teaching skills through our development programs.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AcademicDevelopmentProgram;

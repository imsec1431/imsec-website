import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import { FaLinkedinIn, FaGraduationCap } from "react-icons/fa6";
import {
  FaQuoteLeft,
  FaArrowRight,
  FaFlask,
  FaHandshake,
  FaChalkboardTeacher,
  FaAward,
  FaCogs,
} from "react-icons/fa";

import "./executivecouncil.css";
import { getMembers } from "../../services/executiveCouncilService";

const councilResponsibilities = [
  {
    icon: <FaGraduationCap />,
    title: "Academic Excellence",
    description:
      "Overseeing curriculum innovation, outcome-based education, and continuous academic enhancement across departments.",
  },
  {
    icon: <FaChalkboardTeacher />,
    title: "Faculty Mentorship",
    description:
      "Supporting faculty development programs, pedagogical excellence, and interdisciplinary teaching leadership.",
  },
  {
    icon: <FaFlask />,
    title: "Research & Innovation",
    description:
      "Driving funded research initiatives, patent filings, startup incubation, and technical consultancy projects.",
  },
  {
    icon: <FaHandshake />,
    title: "Industry Collaborations",
    description:
      "Building corporate partnerships, Centres of Excellence, internships, and placement readiness programs.",
  },
  {
    icon: <FaAward />,
    title: "Quality Assurance",
    description:
      "Maintaining high accreditation standards through periodic academic audits and institutional benchmarking.",
  },
  {
    icon: <FaCogs />,
    title: "Student Development",
    description:
      "Creating vibrant co-curricular ecosystems, leadership forums, and global career pathways for students.",
  },
];

const ExecutiveCouncil = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [failedImages, setFailedImages] = useState({});

  const fetchMembers = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await getMembers();

      if (res.data?.data) {
        setMembers(res.data.data);
      }
    } catch (err) {
      console.error("Executive Council load error:", err);
      setError("Unable to load Executive Council members right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const getInitials = (name = "") =>
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "EC";

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const HeroSection = () => (
    <section className="executive-hero" aria-labelledby="executive-hero-title">
      <div className="executive-hero-grid">
        <div className="executive-hero-content">
          <span className="executive-hero-eyebrow">
            About IMSEC • Leadership &amp; Governance
          </span>
          <h1 id="executive-hero-title">Executive Council</h1>
          <p>
            Experienced academicians, mentors, and administrators guiding IMS
            Engineering College toward academic rigor, research excellence, and
            holistic student growth.
          </p>

          {!loading && (
            <div className="executive-hero-actions">
              <button
                type="button"
                className="executive-hero-btn is-primary"
                onClick={() => scrollToSection("executive-members-section")}
              >
                <span>Council Members</span>
                <FaArrowRight aria-hidden="true" />
              </button>

              <button
                type="button"
                className="executive-hero-btn is-secondary"
                onClick={() =>
                  scrollToSection("executive-responsibilities-section")
                }
              >
                Responsibilities
              </button>

              <Link
                to="/about/GoverningBody"
                className="executive-hero-btn is-secondary"
              >
                Governing Body
              </Link>

              <Link
                to="/about/OrganizationalChart"
                className="executive-hero-btn is-secondary"
              >
                Org Chart
              </Link>
            </div>
          )}
        </div>

        <aside
          className="executive-hero-panel"
          aria-label="Executive Council Snapshot"
        >
          <div className="executive-hero-panel-head">
            <span>Leadership Council</span>
            <span className="executive-hero-panel-pill">IMSEC Leadership</span>
          </div>

          <div className="executive-hero-panel-stats">
            <div className="executive-hero-stat">
              <strong>{loading ? "..." : members.length}</strong>
              <span>Members</span>
            </div>
            <div className="executive-hero-stat">
              <strong>{councilResponsibilities.length}</strong>
              <span>Functions</span>
            </div>
            <div className="executive-hero-stat">
              <strong>3</strong>
              <span>Mandates</span>
            </div>
          </div>

          <p className="executive-hero-panel-note">
            Academic leaders and administrators fostering innovation, industry
            partnerships, and outcome-based student development.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <div className="executive-page">
        <HeroSection />
        <div className="executive-status">
          <div className="executive-spinner" aria-hidden="true" />
          <h3>Loading Executive Council...</h3>
          <p>Please wait while we fetch council leadership details.</p>
        </div>
      </div>
    );
  }

  return (
    <main className="executive-page">
      {/* ================= Hero ================= */}
      <HeroSection />

      {/* ================= Members ================= */}
      <section id="executive-members-section" className="executive-members">
        <Container fluid="lg">
          <div className="executive-members-card">
            <div className="executive-section-header text-center">
              <span className="executive-section-badge">LEADERSHIP TEAM</span>
              <h2 className="section-title centered">
                Meet Our Executive Council
              </h2>
            </div>

            {error ? (
              <div className="executive-empty-state">
                <p>{error}</p>
              </div>
            ) : members.length === 0 ? (
              <div className="executive-empty-state">
                <p>No council members are published at the moment.</p>
              </div>
            ) : (
              <Row className="g-4">
                {members.map((member, index) => {
                  const hasValidImage =
                    Boolean(member.imageUrl) && !failedImages[member._id];

                  return (
                    <Col lg={3} md={6} sm={12} key={member._id || index}>
                      <article className="member-card">
                        <div className="member-card-top">
                          <span className="member-index">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="member-image-wrapper">
                          {hasValidImage ? (
                            <img
                              src={member.imageUrl}
                              alt={member.name}
                              className="member-image"
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [member._id]: true,
                                }))
                              }
                            />
                          ) : (
                            <div
                              className="member-image-fallback"
                              aria-label={member.name}
                            >
                              {getInitials(member.name)}
                            </div>
                          )}
                        </div>

                        <div className="member-body">
                          <h4>{member.name}</h4>

                          <span className="member-designation">
                            {member.designation}
                          </span>

                          {member.linkedin && (
                            <div className="member-social">
                              <a
                                href={member.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${member.name} on LinkedIn`}
                                title="Connect on LinkedIn"
                              >
                                <FaLinkedinIn />
                                <span>LinkedIn</span>
                              </a>
                            </div>
                          )}
                        </div>
                      </article>
                    </Col>
                  );
                })}
              </Row>
            )}
          </div>
        </Container>
      </section>

      {/* ================= Roles & Responsibilities ================= */}
      <section
        id="executive-responsibilities-section"
        className="executive-responsibilities"
      >
        <Container fluid="lg">
          <div className="executive-responsibilities-card">
            <div className="executive-section-header text-center">
              <span className="executive-section-badge">KEY FUNCTIONS</span>
              <h2 className="section-title centered">
                Roles &amp; Responsibilities
              </h2>
            </div>

            <Row className="g-4">
              {councilResponsibilities.map((item, index) => (
                <Col lg={4} md={6} sm={12} key={index}>
                  <div className="executive-resp-card">
                    <div className="executive-resp-top">
                      <div className="executive-resp-icon">{item.icon}</div>
                      <span className="executive-resp-index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h4>{item.title}</h4>

                    <p>{item.description}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </div>
        </Container>
      </section>

      {/* ================= Leadership Quote ================= */}
      <section className="leadership-quote">
        <Container>
          <div className="quote-box">
            <div className="quote-icon-badge">
              <FaQuoteLeft />
            </div>

            <span className="quote-eyebrow">VISIONARY LEADERSHIP</span>

            <h2>
              &ldquo;Strong leadership inspires innovation, builds character and
              creates opportunities for every student to achieve excellence.&rdquo;
            </h2>

            {/* <h5>Executive Council</h5> */}

            <div className="executive-quote-actions">
              <Link
                to="/about/GoverningBody"
                className="executive-quote-btn primary"
              >
                Governing Body <FaArrowRight />
              </Link>
              <Link
                to="/about/DirectorsMessage"
                className="executive-quote-btn secondary"
              >
                Director&apos;s Message <FaArrowRight />
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
};

export default ExecutiveCouncil;

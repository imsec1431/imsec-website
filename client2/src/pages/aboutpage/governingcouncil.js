import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import {
  FaUsers,
  FaLinkedinIn,
  FaBuilding,
  FaCompass,
  FaGraduationCap,
} from "react-icons/fa6";
import {
  FaUniversity,
  FaCheckCircle,
  FaQuoteLeft,
  FaArrowRight,
  FaAward,
  FaBalanceScale,
  FaClipboardCheck,
} from "react-icons/fa";

import "./governingcouncil.css";
import { getMembers } from "../../services/governingCouncilService";

const responsibilities = [
  {
    icon: <FaCompass />,
    title: "Strategic Planning",
    description:
      "Formulating long-term institutional roadmaps aligned with national higher education goals and industry shifts.",
  },
  {
    icon: <FaGraduationCap />,
    title: "Academic Excellence",
    description:
      "Strengthening outcome-based curricula, faculty research output, and holistic student learning outcomes.",
  },
  {
    icon: <FaUniversity />,
    title: "Institutional Governance",
    description:
      "Ensuring transparent, accountable, and ethical administration across all academic and operational bodies.",
  },
  {
    icon: <FaBalanceScale />,
    title: "Financial Oversight",
    description:
      "Guiding sustainable budgeting, infrastructure investment, and scholarship initiatives for campus growth.",
  },
  {
    icon: <FaAward />,
    title: "Quality Assurance",
    description:
      "Upholding NBA, NAAC, AICTE, and AKTU benchmarks through continuous academic and administrative audits.",
  },
  {
    icon: <FaClipboardCheck />,
    title: "Policy Formulation",
    description:
      "Establishing progressive institutional policies supporting innovation, inclusivity, and research culture.",
  },
];

const GoverningCouncil = () => {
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
      console.error("Governing Council load error:", err);
      setError("Unable to load Governing Body members right now.");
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
      .join("") || "GB";

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const HeroSection = () => (
    <section className="governing-hero" aria-labelledby="governing-hero-title">
      <div className="governing-hero-grid">
        <div className="governing-hero-content">
          <span className="governing-hero-eyebrow">
            About IMSEC • Statutory Board
          </span>
          <h1 id="governing-hero-title">Governing Body</h1>
          <p>
            Providing strategic direction, policy oversight, and academic
            stewardship to uphold the highest standards of engineering and
            management education at IMS Engineering College, Ghaziabad.
          </p>

          {!loading && (
            <div className="governing-hero-actions">
              <button
                type="button"
                className="governing-hero-btn is-primary"
                onClick={() => scrollToSection("governing-members-section")}
              >
                <span>Board Members</span>
                <FaArrowRight aria-hidden="true" />
              </button>

              <button
                type="button"
                className="governing-hero-btn is-secondary"
                onClick={() =>
                  scrollToSection("governing-responsibilities-section")
                }
              >
                Responsibilities
              </button>

              <Link
                to="/about/ExecutiveCouncil"
                className="governing-hero-btn is-secondary"
              >
                Executive Council
              </Link>

              <Link
                to="/about/OrganizationalChart"
                className="governing-hero-btn is-secondary"
              >
                Org Chart
              </Link>
            </div>
          )}
        </div>

        <aside
          className="governing-hero-panel"
          aria-label="Governing Body Snapshot"
        >
          <div className="governing-hero-panel-head">
            <span>Governance Overview</span>
            <span className="governing-hero-panel-pill">Statutory Board</span>
          </div>

          <div className="governing-hero-panel-stats">
            <div className="governing-hero-stat">
              <strong>{loading ? "..." : members.length}</strong>
              <span>Members</span>
            </div>
            <div className="governing-hero-stat">
              <strong>{responsibilities.length}</strong>
              <span>Functions</span>
            </div>
            <div className="governing-hero-stat">
              <strong>3</strong>
              <span>Mandates</span>
            </div>
          </div>

          <p className="governing-hero-panel-note">
            Distinguished academicians, industry leaders, university nominees,
            and institutional representatives guiding quality benchmarks.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <div className="governing-page">
        <HeroSection />
        <div className="governing-status">
          <div className="governing-spinner" aria-hidden="true" />
          <h3>Loading Governing Body...</h3>
          <p>Please wait while we fetch board member details.</p>
        </div>
      </div>
    );
  }

  return (
    <main className="governing-page">
      {/* ================= Hero ================= */}
      <HeroSection />

      {/* ================= Introduction ================= */}
      <section className="governing-intro">
        <Container>
          <div className="governing-intro-card">
            <div className="governing-section-header text-center">
              <span className="governing-section-badge">GOVERNANCE MANDATE</span>
              <h2 className="section-title centered">Governing Body</h2>
            </div>

            <div className="governing-intro-copy">
              <p>
                The Governing Body provides strategic direction, policy guidance
                and administrative oversight for IMS Engineering College.
              </p>

              <p>
                It consists of distinguished academicians, industry experts,
                university nominees, management representatives and faculty
                members committed to institutional excellence.
              </p>
            </div>

            <div className="governing-mandate-pills">
              <span>
                <FaCheckCircle /> Policy Guidance
              </span>
              <span>
                <FaCheckCircle /> Strategic Oversight
              </span>
              <span>
                <FaCheckCircle /> Statutory Compliance
              </span>
            </div>
          </div>
        </Container>
      </section>

      {/* ================= Governing Members ================= */}
      <section id="governing-members-section" className="governing-members">
        <Container fluid="lg">
          <div className="governing-members-card">
            <div className="governing-section-header text-center">
              <span className="governing-section-badge">BOARD COMPOSITION</span>
              <h2 className="section-title centered">
                Governing Council Members
              </h2>
              {members.length > 0 && (
                <div className="governing-member-count">
                  <FaUsers /> {members.length} Board Members
                </div>
              )}
            </div>

            {error ? (
              <div className="governing-empty-state">
                <p>{error}</p>
              </div>
            ) : members.length === 0 ? (
              <div className="governing-empty-state">
                <p>No governing board members are published at the moment.</p>
              </div>
            ) : (
              <Row className="g-4">
                {members.map((member, index) => {
                  const hasValidImage =
                    Boolean(member.imageUrl) && !failedImages[member._id];

                  return (
                    <Col lg={3} md={6} sm={12} key={member._id || index}>
                      <article className="governing-card">
                        <div className="governing-card-top">
                          <span className="governing-index">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="governing-image-box">
                          {hasValidImage ? (
                            <img
                              src={member.imageUrl}
                              alt={member.name}
                              className="governing-photo"
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [member._id]: true,
                                }))
                              }
                            />
                          ) : (
                            <div
                              className="governing-photo-fallback"
                              aria-label={member.name}
                            >
                              {getInitials(member.name)}
                            </div>
                          )}
                        </div>

                        <div className="governing-body">
                          <h4>{member.name}</h4>

                          <span className="designation">
                            {member.designation}
                          </span>

                          {member.nominatedBy && (
                            <div className="nominee-box">
                              <div className="nominee">
                                <FaBuilding />
                                <span>NOMINATED BY</span>
                              </div>
                              <p className="nominee-text">
                                {member.nominatedBy}
                              </p>
                            </div>
                          )}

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
        id="governing-responsibilities-section"
        className="governing-responsibilities"
      >
        <Container fluid="lg">
          <div className="governing-responsibilities-card">
            <div className="governing-section-header text-center">
              <span className="governing-section-badge">KEY FUNCTIONS</span>
              <h2 className="section-title centered">
                Roles &amp; Responsibilities
              </h2>
            </div>

            <Row className="g-4">
              {responsibilities.map((item, index) => (
                <Col lg={4} md={6} sm={12} key={index}>
                  <div className="responsibility-card">
                    <div className="responsibility-card-top">
                      <div className="responsibility-icon">{item.icon}</div>
                      <span className="responsibility-index">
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

      {/* ================= Quote ================= */}
      <section className="governing-quote">
        <Container>
          <div className="quote-box">
            <div className="quote-icon-badge">
              <FaQuoteLeft />
            </div>

            <span className="quote-eyebrow">GOVERNANCE VISION</span>

            <h2>
              &ldquo;Strong governance creates a strong institution. Our
              commitment is to academic excellence, innovation and ethical
              leadership.&rdquo;
            </h2>

            <h5>&mdash; Governing Body, IMSEC</h5>

            <div className="governing-quote-actions">
              <Link
                to="/about/ExecutiveCouncil"
                className="governing-quote-btn primary"
              >
                Executive Council <FaArrowRight />
              </Link>
              <Link
                to="/about/Approvals"
                className="governing-quote-btn secondary"
              >
                Approvals &amp; Affiliations <FaArrowRight />
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
};

export default GoverningCouncil;

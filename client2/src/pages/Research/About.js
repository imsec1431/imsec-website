import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAtom,
  FaAward,
  FaBuilding,
  FaBullseye,
  FaCheckCircle,
  FaCogs,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaFileAlt,
  FaFlask,
  FaLaptopCode,
  FaLeaf,
  FaLightbulb,
  FaMicroscope,
  FaRocket,
  FaSearch,
  FaShieldAlt,
  FaSyncAlt,
  FaTimes,
  FaUniversity,
  FaUsers,
} from "react-icons/fa";

import { getResearchAbout } from "../../services/researchAboutService";
import { getResearchPartners } from "../../services/researchPartnerPublicService";
import "./About.css";

/* =====================================================
   STATIC RESEARCH ECOSYSTEM
===================================================== */
const ecosystem = [
  {
    id: 1,
    title: "Research Centers",
    icon: <FaMicroscope />,
    description:
      "Dedicated interdisciplinary research labs promoting applied discovery, experimentation, and scientific excellence.",
  },
  {
    id: 2,
    title: "Innovation Cell",
    icon: <FaLightbulb />,
    description:
      "Nurturing novel prototypes, startup incubation, patent ideation, and student-led product engineering.",
  },
  {
    id: 3,
    title: "Industry Collaboration",
    icon: <FaUsers />,
    description:
      "Active MoUs and consultancy partnerships bridging academic research with real-world industrial challenges.",
  },
  {
    id: 4,
    title: "Sponsored Projects",
    icon: <FaUniversity />,
    description:
      "Faculty and research scholars pursuing government and industry funded grants across emerging domains.",
  },
];

/* =====================================================
   STATIC PHILOSOPHY
===================================================== */
const philosophy = [
  {
    title: "Innovation",
    subtitle: "Original inquiry, experimentation, and creative problem solving.",
    icon: <FaLightbulb />,
  },
  {
    title: "Research Ethics",
    subtitle: "Academic integrity, originality, and peer-reviewed rigor.",
    icon: <FaShieldAlt />,
  },
  {
    title: "Collaboration",
    subtitle: "Cross-disciplinary synergy across academia and industry.",
    icon: <FaUsers />,
  },
  {
    title: "Technology Transfer",
    subtitle: "Translating laboratory research into scalable real-world solutions.",
    icon: <FaRocket />,
  },
];

/* =====================================================
   STATIC FOCUS AREAS
===================================================== */
const focusAreas = [
  {
    title: "Artificial Intelligence",
    domain: "Intelligent Systems",
    category: "Computing & AI",
    description:
      "Cognitive reasoning, computer vision, and applied intelligent automation.",
    icon: <FaAtom />,
  },
  {
    title: "Machine Learning",
    domain: "Predictive Analytics",
    category: "Computing & AI",
    description:
      "Deep learning architectures, pattern recognition, and decision models.",
    icon: <FaLaptopCode />,
  },
  {
    title: "Data Science",
    domain: "Big Data & Insights",
    category: "Computing & AI",
    description:
      "Large-scale data mining, visualization, and statistical modeling.",
    icon: <FaFlask />,
  },
  {
    title: "Cyber Security",
    domain: "Resilient Networks",
    category: "Systems & Security",
    description:
      "Cryptography, threat intelligence, and secure enterprise architectures.",
    icon: <FaShieldAlt />,
  },
  {
    title: "Internet of Things",
    domain: "Connected Devices",
    category: "Systems & Security",
    description:
      "Smart sensing, embedded edge nodes, and industrial telemetry.",
    icon: <FaMicroscope />,
  },
  {
    title: "Cloud Computing",
    domain: "Scalable Architecture",
    category: "Systems & Security",
    description:
      "Distributed orchestration, edge-cloud frameworks, and virtualization.",
    icon: <FaUniversity />,
  },
  {
    title: "Robotics",
    domain: "Automation & Control",
    category: "Hardware & Sustainability",
    description:
      "Mechatronics, autonomous navigation, and precision industrial control.",
    icon: <FaCogs />,
  },
  {
    title: "Renewable Energy",
    domain: "Sustainable Power",
    category: "Hardware & Sustainability",
    description:
      "Clean energy harvesting, smart grids, and low-carbon technologies.",
    icon: <FaLeaf />,
  },
];

/* =====================================================
   STATIC SDGS
===================================================== */
const sdgs = [
  {
    title: "Quality Education",
    tag: "SDG 04",
    description:
      "Expanding equitable technical learning, research mentoring, and skill development.",
  },
  {
    title: "Good Health & Well-Being",
    tag: "SDG 03",
    description:
      "Supporting healthcare analytics, bio-engineering, and diagnostic innovations.",
  },
  {
    title: "Affordable & Clean Energy",
    tag: "SDG 07",
    description:
      "Advancing solar, wind, and energy-efficient power electronics research.",
  },
  {
    title: "Industry, Innovation & Infrastructure",
    tag: "SDG 09",
    description:
      "Building resilient digital infrastructure, patents, and industrial prototypes.",
  },
  {
    title: "Climate Action",
    tag: "SDG 13",
    description:
      "Developing sustainable environmental monitoring and carbon-reduction solutions.",
  },
];

const ResearchAbout = () => {
  const [about, setAbout] = useState(null);
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [partnerFilter, setPartnerFilter] = useState("All");
  const [partnerSearch, setPartnerSearch] = useState("");
  const [focusFilter, setFocusFilter] = useState("All");
  const [focusSearch, setFocusSearch] = useState("");

  const fetchResearchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [aboutResult, partnersResult] = await Promise.allSettled([
        getResearchAbout(),
        getResearchPartners(),
      ]);

      if (aboutResult.status === "fulfilled") {
        setAbout(aboutResult.value?.data?.data || null);
      }

      if (partnersResult.status === "fulfilled") {
        const partnerData = partnersResult.value?.data?.data || [];
        const activePartners = partnerData
          .filter((partner) => partner.status === "Active")
          .sort(
            (a, b) => Number(a.priority || 0) - Number(b.priority || 0)
          );
        setPartners(activePartners);
      }

      if (
        aboutResult.status === "rejected" &&
        partnersResult.status === "rejected"
      ) {
        setError("Unable to load research information right now.");
      }
    } catch (err) {
      console.error("Research About Error:", err);
      setError("Unable to load research information right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResearchData();
  }, [fetchResearchData]);

  const focusCategories = useMemo(
    () => ["All", ...new Set(focusAreas.map((item) => item.category))],
    []
  );

  const filteredFocusAreas = useMemo(() => {
    const query = focusSearch.trim().toLowerCase();

    return focusAreas.filter((item) => {
      const matchesCat =
        focusFilter === "All" || item.category === focusFilter;
      const matchesQuery =
        !query ||
        [item.title, item.domain, item.category, item.description]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(query));

      return matchesCat && matchesQuery;
    });
  }, [focusFilter, focusSearch]);

  const partnerTypes = useMemo(() => {
    const types = new Set(partners.map((p) => p.type).filter(Boolean));
    return ["All", ...Array.from(types)];
  }, [partners]);

  const filteredPartners = useMemo(() => {
    const query = partnerSearch.trim().toLowerCase();

    return partners.filter((partner) => {
      const matchesType =
        partnerFilter === "All" || partner.type === partnerFilter;
      const matchesQuery =
        !query ||
        [partner.name, partner.type, partner.description]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(query));

      return matchesType && matchesQuery;
    });
  }, [partners, partnerFilter, partnerSearch]);

  const renderParagraphs = (text) => {
    if (!text) return null;
    const normalized = text.replace(/\r\n/g, "\n");
    const hasDoubleNewline = /\n\s*\n/.test(normalized);

    const paragraphs = hasDoubleNewline
      ? normalized.split(/\n\s*\n/)
      : normalized.split("\n");

    return paragraphs
      .map((p) => (hasDoubleNewline ? p.replace(/\n/g, " ") : p).trim())
      .filter((p) => p.length > 0)
      .map((paragraph, index) => <p key={index}>{paragraph}</p>);
  };

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (loading) {
    return (
      <main className="research-about-page">
        <div className="research-about-status">
          <Spinner animation="border" role="status" />
          <h3>Loading Research Portal</h3>
          <p>Fetching Research &amp; Innovation details...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="research-about-page">
      {/* ================= Hero Banner (Solid #002147 + 2-Col Snapshot) ================= */}
      <section className="research-about-hero">
        <div className="research-hero-grid">
          <div className="research-about-hero-content">
            <span className="research-hero-eyebrow">
              RESEARCH &amp; INNOVATION
            </span>
            <h1>Research @ IMSEC</h1>
            <p className="research-hero-subtitle">
              Applied Research, Patents &amp; Industry Collaboration
            </p>
            <p className="research-hero-lead">
              Fostering interdisciplinary discovery, applied innovation, patents,
              indexed research publications, and meaningful industry-academic
              collaborations at IMS Engineering College.
            </p>

            <div className="research-hero-actions">
              <button
                type="button"
                className="research-hero-btn is-primary"
                onClick={() => scrollToSection("research-ecosystem")}
              >
                <span>Research Ecosystem</span>
                <FaArrowRight />
              </button>
              <button
                type="button"
                className="research-hero-btn is-secondary"
                onClick={() => scrollToSection("research-focus")}
              >
                <span>Focus Areas</span>
              </button>
              {partners.length > 0 && (
                <button
                  type="button"
                  className="research-hero-btn is-secondary"
                  onClick={() => scrollToSection("research-partners")}
                >
                  <span>Partners</span>
                </button>
              )}
              <Link
                to="/Research/ResearchPolicy"
                className="research-hero-btn is-secondary"
              >
                <FaFileAlt />
                <span>Research Policy</span>
              </Link>
            </div>
          </div>

          <aside className="research-hero-panel" aria-label="Research Snapshot">
            <div className="research-hero-panel-head">
              <span>RESEARCH SNAPSHOT</span>
              <span className="research-hero-panel-pill">INNOVATION HUB</span>
            </div>

            <div className="research-hero-panel-stats">
              <div className="research-panel-stat">
                <strong>{focusAreas.length}</strong>
                <span>Thrust Areas</span>
              </div>
              <div className="research-panel-stat">
                <strong>{partners.length}</strong>
                <span>Partners</span>
              </div>
              <div className="research-panel-stat">
                <strong>{sdgs.length}</strong>
                <span>UN SDGs</span>
              </div>
            </div>

            <p className="research-hero-panel-note">
              Driving applied engineering outcomes across{" "}
              {ecosystem.length} core institutional pillars covering dedicated
              research laboratories, patent filing, consultancy, and sponsored
              grants.
            </p>
          </aside>
        </div>
      </section>

      {/* ================= Main Content (90% Width) ================= */}
      <section className="research-about-content">
        <div className="research-about-container">
          {error && (
            <div className="research-error-banner" role="alert">
              <div className="research-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="research-retry-btn"
                onClick={fetchResearchData}
              >
                <FaSyncAlt />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* ================= Quick Highlights Strip ================= */}
          <div className="research-stats-strip">
            <div className="research-stat-card">
              <div className="research-stat-icon">
                <FaMicroscope />
              </div>
              <div>
                <strong>{ecosystem.length} Core Pillars</strong>
                <span>Labs, IIC, MoUs &amp; Grants</span>
              </div>
            </div>

            <div className="research-stat-card">
              <div className="research-stat-icon">
                <FaAtom />
              </div>
              <div>
                <strong>{focusAreas.length} Thrust Areas</strong>
                <span>AI, Cyber, IoT &amp; Clean Tech</span>
              </div>
            </div>

            <div className="research-stat-card">
              <div className="research-stat-icon">
                <FaBuilding />
              </div>
              <div>
                <strong>
                  {partners.length > 0
                    ? `${partners.length} Partners`
                    : "Active MoUs"}
                </strong>
                <span>Industry &amp; Academic Ties</span>
              </div>
            </div>

            <div className="research-stat-card">
              <div className="research-stat-icon">
                <FaAward />
              </div>
              <div>
                <strong>IPR &amp; Publications</strong>
                <span>Patents, Journals &amp; Grants</span>
              </div>
            </div>
          </div>

          {/* ================= Introduction Highlight Box ================= */}
          <div className="research-about-introduction">
            <Row className="align-items-center g-4">
              <Col lg={7}>
                <span className="research-section-eyebrow">
                  01 • RESEARCH OVERVIEW
                </span>
                <h2>Advancing Knowledge &amp; Applied Innovation</h2>
                <p>
                  IMS Engineering College is committed to fostering an ecosystem
                  of innovation, interdisciplinary research, and knowledge
                  creation that addresses societal and industrial challenges.
                  The institute actively encourages faculty members,
                  researchers, and students to undertake high-impact research,
                  publish in indexed journals, file patents, and collaborate
                  with premier industries and academic institutions.
                </p>
                <div className="research-overview-chips">
                  <span>
                    <FaCheckCircle /> Indexed Publications
                  </span>
                  <span>
                    <FaCheckCircle /> Patents &amp; IPR Filing
                  </span>
                  <span>
                    <FaCheckCircle /> Sponsored R&amp;D Grants
                  </span>
                </div>
              </Col>

              <Col lg={5}>
                <div className="research-impact-panel">
                  <div className="research-impact-head">
                    <div className="research-impact-icon">
                      <FaAward />
                    </div>
                    <div>
                      <span>INSTITUTIONAL COMMITMENT</span>
                      <h3>Research &amp; Innovation Outcomes</h3>
                    </div>
                  </div>
                  <p>
                    Building a vibrant research culture where academic inquiry
                    transforms into patented inventions, quality publications,
                    and real-world engineering prototypes.
                  </p>
                  <ul className="research-impact-list">
                    <li>
                      <FaCheckCircle /> SCI / Scopus Indexed Faculty &amp;
                      Student Papers
                    </li>
                    <li>
                      <FaCheckCircle /> Dedicated Patent Filing &amp; IPR Support
                    </li>
                    <li>
                      <FaCheckCircle /> Funded Projects &amp; Industrial
                      Consultancy
                    </li>
                  </ul>
                </div>
              </Col>
            </Row>
          </div>

          {/* ================= Vision & Mission ================= */}
          {about && (about.vision || about.mission) && (
            <Row className="g-4 mb-4">
              {about.vision && (
                <Col lg={about.mission ? 6 : 12}>
                  <section className="research-about-section research-vm-card research-vm-vision h-100">
                    <div className="research-vm-head">
                      <div className="research-vm-icon">
                        <FaEye />
                      </div>
                      <div>
                        <span className="research-section-eyebrow">
                          DIRECTION
                        </span>
                        <h2>Vision</h2>
                      </div>
                    </div>
                    <div className="research-about-text">
                      {renderParagraphs(about.vision)}
                    </div>
                  </section>
                </Col>
              )}
              {about.mission && (
                <Col lg={about.vision ? 6 : 12}>
                  <section className="research-about-section research-vm-card research-vm-mission h-100">
                    <div className="research-vm-head">
                      <div className="research-vm-icon">
                        <FaBullseye />
                      </div>
                      <div>
                        <span className="research-section-eyebrow">
                          COMMITMENT
                        </span>
                        <h2>Mission</h2>
                      </div>
                    </div>
                    <div className="research-about-text">
                      {renderParagraphs(about.mission)}
                    </div>
                  </section>
                </Col>
              )}
            </Row>
          )}

          {/* ================= Philosophy ================= */}
          <section className="research-about-section">
            <div className="research-section-header">
              <span className="research-section-eyebrow">
                02 • CORE PRINCIPLES
              </span>
              <h2>Our Philosophy</h2>
            </div>
            <Row className="g-3">
              {philosophy.map((item, idx) => (
                <Col lg={3} md={6} sm={6} key={idx}>
                  <div className="research-grid-card">
                    <div className="research-card-top">
                      <div className="research-card-icon">{item.icon}</div>
                      <span className="research-card-num">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h5>{item.title}</h5>
                    <p className="research-grid-subtext">{item.subtitle}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Research Ecosystem ================= */}
          <section
            className="research-about-section"
            id="research-ecosystem"
          >
            <div className="research-section-header">
              <span className="research-section-eyebrow">
                03 • INFRASTRUCTURE
              </span>
              <h2>Research Ecosystem</h2>
            </div>
            <Row className="g-3">
              {ecosystem.map((item, idx) => (
                <Col lg={3} md={6} sm={6} key={item.id}>
                  <div className="research-grid-card">
                    <div className="research-card-top">
                      <div className="research-card-icon">{item.icon}</div>
                      <span className="research-card-num">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Research Focus Areas ================= */}
          <section className="research-about-section" id="research-focus">
            <div className="research-partners-top">
              <div className="research-section-header mb-0">
                <span className="research-section-eyebrow">04 • DOMAINS</span>
                <h2>Research Focus Areas</h2>
              </div>

              <div className="research-head-controls">
                <div className="research-count-chip">
                  <FaAtom />
                  <span>
                    Showing <strong>{filteredFocusAreas.length}</strong> of{" "}
                    {focusAreas.length}
                  </span>
                </div>
              </div>
            </div>

            <div className="research-filter-toolbar">
              <div className="research-search-box">
                <FaSearch className="research-search-icon" />
                <input
                  type="text"
                  placeholder="Search thrust areas by technology, domain, or keyword..."
                  aria-label="Search research focus areas"
                  value={focusSearch}
                  onChange={(e) => setFocusSearch(e.target.value)}
                />
                {focusSearch && (
                  <button
                    type="button"
                    className="research-search-clear-btn"
                    onClick={() => setFocusSearch("")}
                    aria-label="Clear focus area search"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>

              <div className="research-partner-filters">
                {focusCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`research-partner-filter-btn ${
                      focusFilter === cat ? "is-active" : ""
                    }`}
                    onClick={() => setFocusFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredFocusAreas.length > 0 ? (
              <Row className="g-3 mt-1">
                {filteredFocusAreas.map((item, idx) => (
                  <Col lg={3} md={6} sm={6} key={item.title}>
                    <div className="research-grid-card research-focus-card">
                      <div className="research-card-top">
                        <div className="research-card-icon">{item.icon}</div>
                        <span className="research-focus-domain">
                          {item.domain}
                        </span>
                      </div>
                      <h5>{item.title}</h5>
                      <p>{item.description}</p>
                      <span className="research-focus-index">
                        Thrust Area {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                  </Col>
                ))}
              </Row>
            ) : (
              <div className="research-empty-partners">
                <p>No research focus areas matched your current filter.</p>
                <button
                  type="button"
                  className="research-reset-btn"
                  onClick={() => {
                    setFocusFilter("All");
                    setFocusSearch("");
                  }}
                >
                  Reset Filters
                </button>
              </div>
            )}
          </section>

          {/* ================= Industry & Academic Partners ================= */}
          <section className="research-about-section" id="research-partners">
            <div className="research-partners-top">
              <div className="research-section-header mb-0">
                <span className="research-section-eyebrow">
                  05 • COLLABORATIONS
                </span>
                <h2>Industry &amp; Academic Partners</h2>
              </div>

              <div className="research-head-controls">
                <div className="research-count-chip">
                  <FaBuilding />
                  <span>
                    Showing <strong>{filteredPartners.length}</strong> of{" "}
                    {partners.length}
                  </span>
                </div>
              </div>
            </div>

            {partners.length > 0 && (
              <div className="research-filter-toolbar">
                <div className="research-search-box">
                  <FaSearch className="research-search-icon" />
                  <input
                    type="text"
                    placeholder="Search active partners by organization name, type, or area..."
                    aria-label="Search research partners"
                    value={partnerSearch}
                    onChange={(e) => setPartnerSearch(e.target.value)}
                  />
                  {partnerSearch && (
                    <button
                      type="button"
                      className="research-search-clear-btn"
                      onClick={() => setPartnerSearch("")}
                      aria-label="Clear partner search"
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>

                {partnerTypes.length > 2 && (
                  <div className="research-partner-filters">
                    {partnerTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        className={`research-partner-filter-btn ${
                          partnerFilter === type ? "is-active" : ""
                        }`}
                        onClick={() => setPartnerFilter(type)}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <Row className="g-3 mt-1">
              {filteredPartners.length > 0 ? (
                filteredPartners.map((partner) => (
                  <Col lg={3} md={6} sm={6} key={partner._id}>
                    <div className="research-partner-card">
                      <div>
                        <div className="research-partner-head">
                          {partner.type && (
                            <span
                              className={`partner-type-badge ${
                                partner.type === "Industry"
                                  ? "is-industry"
                                  : "is-academic"
                              }`}
                            >
                              {partner.type === "Industry" ? (
                                <FaBuilding />
                              ) : (
                                <FaUniversity />
                              )}
                              {partner.type}
                            </span>
                          )}
                        </div>
                        <h4>{partner.name}</h4>
                        {partner.description && (
                          <p className="partner-desc">{partner.description}</p>
                        )}
                      </div>

                      {partner.website && (
                        <a
                          href={partner.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="partner-link"
                        >
                          <span>Visit Website</span>
                          <FaExternalLinkAlt />
                        </a>
                      )}
                    </div>
                  </Col>
                ))
              ) : (
                <Col xs={12}>
                  <div className="research-empty-partners">
                    <p>
                      {partners.length === 0
                        ? "No active research partners published yet."
                        : "No active research partners matched your current filter."}
                    </p>
                    {(partnerFilter !== "All" || partnerSearch) && (
                      <button
                        type="button"
                        className="research-reset-btn"
                        onClick={() => {
                          setPartnerFilter("All");
                          setPartnerSearch("");
                        }}
                      >
                        Reset Filters
                      </button>
                    )}
                  </div>
                </Col>
              )}
            </Row>
          </section>

          {/* ================= Sustainable Development Goals ================= */}
          <section className="research-about-section">
            <div className="research-section-header">
              <span className="research-section-eyebrow">
                06 • GLOBAL IMPACT
              </span>
              <h2>Sustainable Development Goals</h2>
            </div>
            <Row className="g-3">
              {sdgs.map((item, idx) => (
                <Col lg={4} md={6} key={idx}>
                  <div className="research-sdg-card">
                    <div className="sdg-icon-box">
                      <FaLeaf className="sdg-icon" />
                    </div>
                    <div>
                      <span className="sdg-tag">{item.tag}</span>
                      <h5>{item.title}</h5>
                      <p className="sdg-desc">{item.description}</p>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Research Quick Links CTA ================= */}
          <section className="research-cta-banner">
            <div className="research-cta-copy">
              <span className="research-cta-badge">
                IMSEC RESEARCH PORTAL
              </span>
              <h2>Explore Publications, Patents &amp; Policies</h2>
              <p>
                Discover faculty research outputs, intellectual property
                filings, conference proceedings, and institutional research
                guidelines.
              </p>
            </div>

            <div className="research-cta-actions">
              <Link
                to="/Research/ResearchPublications"
                className="research-cta-btn is-gold"
              >
                <span>Publications</span>
                <FaArrowRight />
              </Link>
              <Link
                to="/Research/Patents"
                className="research-cta-btn is-outline"
              >
                <span>Patents</span>
              </Link>
              <Link
                to="/Research/ConferencePublications"
                className="research-cta-btn is-outline"
              >
                <span>Conferences</span>
              </Link>
              <Link
                to="/Research/ResearchPolicy"
                className="research-cta-btn is-outline"
              >
                <span>Research Policy</span>
              </Link>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
};

export default ResearchAbout;

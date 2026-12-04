import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaAtom,
  FaBuilding,
  FaBullseye,
  FaCheckCircle,
  FaCogs,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaFlask,
  FaGlobe,
  FaLaptopCode,
  FaLeaf,
  FaLightbulb,
  FaMicroscope,
  FaSyncAlt,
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
    subtitle: "Original inquiry & creative problem solving",
    icon: <FaLightbulb />,
  },
  {
    title: "Research Ethics",
    subtitle: "Academic integrity & peer-reviewed rigor",
    icon: <FaFlask />,
  },
  {
    title: "Collaboration",
    subtitle: "Cross-disciplinary & institutional synergy",
    icon: <FaUsers />,
  },
  {
    title: "Technology",
    subtitle: "Translating theory into scalable solutions",
    icon: <FaLaptopCode />,
  },
];

/* =====================================================
   STATIC FOCUS AREAS
===================================================== */
const focusAreas = [
  {
    title: "Artificial Intelligence",
    domain: "Intelligent Systems",
    icon: <FaAtom />,
  },
  {
    title: "Machine Learning",
    domain: "Predictive Analytics",
    icon: <FaLaptopCode />,
  },
  {
    title: "Data Science",
    domain: "Big Data & Insights",
    icon: <FaLaptopCode />,
  },
  {
    title: "Cyber Security",
    domain: "Resilient Networks",
    icon: <FaCogs />,
  },
  {
    title: "Internet of Things",
    domain: "Connected Devices",
    icon: <FaMicroscope />,
  },
  {
    title: "Cloud Computing",
    domain: "Scalable Architecture",
    icon: <FaUniversity />,
  },
  {
    title: "Robotics",
    domain: "Automation & Control",
    icon: <FaCogs />,
  },
  {
    title: "Renewable Energy",
    domain: "Sustainable Power",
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
  },
  {
    title: "Good Health & Well-Being",
    tag: "SDG 03",
  },
  {
    title: "Affordable & Clean Energy",
    tag: "SDG 07",
  },
  {
    title: "Industry, Innovation & Infrastructure",
    tag: "SDG 09",
  },
  {
    title: "Climate Action",
    tag: "SDG 13",
  },
];

const ResearchAbout = () => {
  const [about, setAbout] = useState(null);
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [partnerFilter, setPartnerFilter] = useState("All");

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

  const partnerTypes = useMemo(() => {
    const types = new Set(partners.map((p) => p.type).filter(Boolean));
    return ["All", ...Array.from(types)];
  }, [partners]);

  const filteredPartners = useMemo(() => {
    if (partnerFilter === "All") return partners;
    return partners.filter((partner) => partner.type === partnerFilter);
  }, [partners, partnerFilter]);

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

  if (loading) {
    return (
      <main className="research-about-page">
        <div className="research-about-status">
          <Spinner animation="border" />
          <p>Loading Research Information...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="research-about-page">
      {/* ================= Hero Banner (90% Width) ================= */}
      <section className="research-about-hero">
        <div className="research-about-hero-content">
          <span className="research-hero-eyebrow">RESEARCH &amp; INNOVATION</span>
          <h1>Research @ IMSEC</h1>
          <p>
            Fostering interdisciplinary discovery, applied innovation, patents,
            and meaningful industry-academic collaborations at IMSEC.
          </p>

          <div className="research-hero-meta">
            <span>
              <FaAtom />
              <strong>{focusAreas.length}</strong> Thrust Areas
            </span>
            <span>
              <FaBuilding />
              <strong>{partners.length}</strong> Active Partners
            </span>
            <span>
              <FaGlobe />
              <strong>{sdgs.length}</strong> UN SDG Alignments
            </span>
          </div>
        </div>
      </section>

      {/* ================= Main Content (90% Width) ================= */}
      <section className="research-about-content">
        <div className="research-about-container">
          {error && (
            <div className="research-error-banner">
              <div className="research-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="research-retry-btn"
                onClick={fetchResearchData}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* ================= Introduction Highlight Box ================= */}
          <div className="research-about-introduction">
            <span className="research-section-eyebrow">RESEARCH OVERVIEW</span>
            <h2>Advancing Knowledge &amp; Applied Innovation</h2>
            <p>
              IMS Engineering College is committed to fostering an ecosystem of
              innovation, interdisciplinary research, and knowledge creation
              that addresses societal and industrial challenges. The institute
              actively encourages faculty members, researchers, and students to
              undertake high-impact research, publish in indexed journals, file
              patents, and collaborate with premier industries and academic
              institutions.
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
                        <h2>Our Vision</h2>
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
                        <h2>Our Mission</h2>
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
              <span className="research-section-eyebrow">CORE PRINCIPLES</span>
              <h2>Our Philosophy</h2>
            </div>
            <Row className="g-3">
              {philosophy.map((item, idx) => (
                <Col lg={3} md={6} sm={6} key={idx}>
                  <div className="research-grid-card text-center">
                    <div className="research-card-icon">{item.icon}</div>
                    <h5>{item.title}</h5>
                    <p className="research-grid-subtext">{item.subtitle}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Research Ecosystem ================= */}
          <section className="research-about-section">
            <div className="research-section-header">
              <span className="research-section-eyebrow">INFRASTRUCTURE</span>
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
          <section className="research-about-section">
            <div className="research-section-header">
              <span className="research-section-eyebrow">DOMAINS</span>
              <h2>Research Focus Areas</h2>
            </div>
            <Row className="g-3">
              {focusAreas.map((item, idx) => (
                <Col lg={3} md={4} sm={6} key={idx}>
                  <div className="research-grid-card research-focus-card text-center">
                    <div className="research-card-icon">{item.icon}</div>
                    <h5>{item.title}</h5>
                    <span className="research-focus-domain">{item.domain}</span>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Industry & Academic Partners ================= */}
          <section className="research-about-section">
            <div className="research-partners-top">
              <div className="research-section-header mb-0">
                <span className="research-section-eyebrow">COLLABORATIONS</span>
                <h2>Industry &amp; Academic Partners</h2>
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

            <Row className="g-3 mt-2">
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
                          Visit Website <FaExternalLinkAlt />
                        </a>
                      )}
                    </div>
                  </Col>
                ))
              ) : (
                <Col xs={12}>
                  <div className="research-empty-partners">
                    No active research partners available for this selection.
                  </div>
                </Col>
              )}
            </Row>
          </section>

          {/* ================= Sustainable Development Goals ================= */}
          <section className="research-about-section">
            <div className="research-section-header">
              <span className="research-section-eyebrow">GLOBAL IMPACT</span>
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
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          </section>
        </div>
      </section>
    </main>
  );
};

export default ResearchAbout;

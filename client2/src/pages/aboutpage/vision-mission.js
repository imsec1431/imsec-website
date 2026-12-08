import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import "./vision-mission.css";
import {
  FaEye,
  FaBullseye,
  FaCheckCircle,
  FaGraduationCap,
  FaArrowRight,
  FaAward,
  FaShieldAlt,
  FaLightbulb,
  FaUserTie,
  FaFlask,
  FaUsers,
} from "react-icons/fa";

import { getVisionMission } from "../../services/visionMissionService";

const VisionMission = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadVisionMission = async () => {
      try {
        setLoading(true);

        const response = await getVisionMission();

        if (response?.success) {
          setData(response.data);
        } else {
          setError(
            response?.message || "Unable to load Vision & Mission information.",
          );
        }
      } catch (err) {
        console.error("Vision Mission API Error:", err);

        setError(
          err?.response?.data?.message ||
          "Unable to load Vision & Mission information.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadVisionMission();
  }, []);

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (loading) {
    return (
      <div className="vm-page">
        <section className="vm-hero" aria-labelledby="vm-hero-title">
          <div className="vm-hero-grid">
            <div className="vm-hero-content">
              <span className="vm-hero-eyebrow">
                About IMSEC • Purpose &amp; Direction
              </span>
              <h1 id="vm-hero-title">Vision &amp; Mission</h1>
              <p>
                Shaping technically competent, innovative, and socially
                responsible leaders through outcome-based technical and
                management education.
              </p>
            </div>

            <aside
              className="vm-hero-panel"
              aria-label="Vision and Mission Snapshot"
            >
              <div className="vm-hero-panel-head">
                <span>Guiding Principles</span>
                <span className="vm-hero-panel-pill">Est. 2002</span>
              </div>

              <div className="vm-hero-panel-stats">
                <div className="vm-hero-stat">
                  <strong>...</strong>
                  <span>Mission Goals</span>
                </div>
                <div className="vm-hero-stat">
                  <strong>...</strong>
                  <span>Pillars</span>
                </div>
                <div className="vm-hero-stat">
                  <strong>...</strong>
                  <span>Core Values</span>
                </div>
              </div>

              <p className="vm-hero-panel-note">
                Institutional vision, outcome-based mission objectives, and
                foundational values guiding academic excellence at IMSEC.
              </p>
            </aside>
          </div>
        </section>

        <div className="vm-status">
          <div className="vm-spinner" aria-hidden="true" />
          <h3>Loading Vision &amp; Mission...</h3>
          <p>Please wait while we fetch institutional vision and mission.</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="vm-page">
        <div className="vm-status">
          <Container>
            <h3>Unable to Load Information</h3>
            <p>{error || "Vision & Mission information is unavailable."}</p>
          </Container>
        </div>
      </div>
    );
  }

  /*
   * ---------------------------------------------------------
   * NORMALIZE API DATA
   * ---------------------------------------------------------
   */

  const missionItems = [
    ...(Array.isArray(data.missionItems)
      ? data.missionItems
      : Array.isArray(data.mission?.items)
        ? data.mission.items
        : []),
  ].sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0));

  const missionCards = [
    ...(Array.isArray(data.missionCards)
      ? data.missionCards
      : Array.isArray(data.mission?.cards)
        ? data.mission.cards
        : []),
  ].sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0));

  const values = [
    ...(Array.isArray(data.values)
      ? data.values
      : Array.isArray(data.coreValues)
        ? data.coreValues
        : []),
  ].sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0));

  const getMissionItemText = (item) => {
    if (typeof item === "string") {
      return item;
    }

    return item?.text || item?.description || item?.title || item?.value || "";
  };

  const getMissionCardDescription = (item) => {
    if (typeof item === "string") {
      return item;
    }

    return item?.desc || item?.description || item?.text || "";
  };

  const getValueText = (item) => {
    if (typeof item === "string") {
      return item;
    }

    return item?.text || item?.value || item?.title || item?.name || "";
  };

  const getValueMeta = (item) => {
    const label = getValueText(item);
    const key = label.trim().toLowerCase();
    const apiDesc =
      typeof item === "object" && item
        ? item.description || item.desc || ""
        : "";

    if (key.includes("integrity") || key.includes("ethic")) {
      return {
        label,
        icon: <FaShieldAlt />,
        desc:
          apiDesc ||
          "Upholding honesty, transparency, and strong moral character in every endeavor.",
      };
    }

    if (key.includes("innovation") || key.includes("creativ")) {
      return {
        label,
        icon: <FaLightbulb />,
        desc:
          apiDesc ||
          "Encouraging creative problem-solving, modern thinking, and technological curiosity.",
      };
    }

    if (key.includes("leadership")) {
      return {
        label,
        icon: <FaUserTie />,
        desc:
          apiDesc ||
          "Nurturing confident, socially responsible leaders ready to inspire positive change.",
      };
    }

    if (key.includes("excellence") || key.includes("quality")) {
      return {
        label,
        icon: <FaAward />,
        desc:
          apiDesc ||
          "Striving for the highest standards across teaching, learning, and outcomes.",
      };
    }

    if (key.includes("research")) {
      return {
        label,
        icon: <FaFlask />,
        desc:
          apiDesc ||
          "Advancing interdisciplinary inquiry, experimentation, and impactful discovery.",
      };
    }

    if (key.includes("team") || key.includes("collab")) {
      return {
        label,
        icon: <FaUsers />,
        desc:
          apiDesc ||
          "Fostering mutual respect, shared purpose, and collaborative achievement.",
      };
    }

    return {
      label,
      icon: <FaAward />,
      desc:
        apiDesc ||
        "Guided by purpose-driven principles that shape well-rounded professionals.",
    };
  };

  const resolvedValues = (
    values.length > 0
      ? values
      : [
          "Integrity",
          "Innovation",
          "Leadership",
          "Excellence",
          "Research",
          "Team Work",
        ]
  ).map(getValueMeta);

  const pillarsCount = missionCards.length || 6;

  return (
    <div className="vm-page">
      {/* =====================================================
          HERO
      ====================================================== */}

      <section className="vm-hero" aria-labelledby="vm-hero-title">
        <div className="vm-hero-grid">
          <div className="vm-hero-content">
            <span className="vm-hero-eyebrow">
              About IMSEC • Purpose &amp; Direction
            </span>
            <h1 id="vm-hero-title">{data.heroTitle || "Vision & Mission"}</h1>
            <p>
              Our commitment to academic excellence, impactful research,
              ethical leadership, and empowering students to thrive in a global
              technological ecosystem.
            </p>

            <div className="vm-hero-actions">
              <button
                type="button"
                className="vm-hero-btn is-primary"
                onClick={() => scrollToSection("vm-vision-mission")}
              >
                <span>Vision &amp; Mission</span>
                <FaArrowRight aria-hidden="true" />
              </button>

              <button
                type="button"
                className="vm-hero-btn is-secondary"
                onClick={() => scrollToSection("vm-mission-pillars")}
              >
                Mission Pillars
              </button>

              <button
                type="button"
                className="vm-hero-btn is-secondary"
                onClick={() => scrollToSection("vm-core-values")}
              >
                Core Values
              </button>

              <Link to="/about/aboutimsec" className="vm-hero-btn is-secondary">
                About IMSEC
              </Link>
            </div>
          </div>

          <aside
            className="vm-hero-panel"
            aria-label="Vision and Mission Snapshot"
          >
            <div className="vm-hero-panel-head">
              <span>Guiding Principles</span>
              <span className="vm-hero-panel-pill">Est. 2002</span>
            </div>

            <div className="vm-hero-panel-stats">
              <div className="vm-hero-stat">
                <strong>{missionItems.length || 1}</strong>
                <span>Mission Goals</span>
              </div>
              <div className="vm-hero-stat">
                <strong>{pillarsCount}</strong>
                <span>Pillars</span>
              </div>
              <div className="vm-hero-stat">
                <strong>{resolvedValues.length}</strong>
                <span>Core Values</span>
              </div>
            </div>

            <p className="vm-hero-panel-note">
              Outcome-based technical education, ethics, innovation, and strong
              industry partnerships driving institutional excellence.
            </p>
          </aside>
        </div>
      </section>

      {/* =====================================================
          INTRODUCTION
      ====================================================== */}

      <section className="vm-intro-section">
        <Container>
          <div className="vm-card-shell">
            <Row className="align-items-center g-4 g-lg-5">
              {data.introImage && (
                <Col lg={6}>
                  <div className="vm-image-frame">
                    <img
                      src={data.introImage}
                      alt={data.introTitle || "Vision and Mission"}
                      className="img-fluid"
                    />
                  </div>
                </Col>
              )}

              <Col lg={data.introImage ? 6 : 12}>
                <span className="vm-section-badge">GUIDING PURPOSE</span>
                <h2 className="section-title">
                  {data.introTitle || "Inspiring Future Leaders"}
                </h2>

                <p className="section-text">{data.introDescription}</p>
              </Col>
            </Row>
          </div>
        </Container>
      </section>

      {/* =====================================================
          VISION & MISSION
      ====================================================== */}

      <section id="vm-vision-mission" className="vision-section">
        <Container>
          <Row className="g-4">
            {/* VISION */}

            <Col lg={6}>
              <div className="vision-card">
                <div className="vision-card-top">
                  <div className="icon-box">
                    <FaEye />
                  </div>
                  <span className="vision-pill"> VISION</span>
                </div>

                <h3>{(data.visionTitle || "Vision").replace(/^our\s+/i, "")}</h3>

                <p>{data.visionDescription}</p>
              </div>
            </Col>

            {/* MISSION */}

            <Col lg={6}>
              <div className="vision-card">
                <div className="vision-card-top">
                  <div className="icon-box">
                    <FaBullseye />
                  </div>
                  <span className="vision-pill"> MISSION</span>
                </div>

                <h3>{(data.missionTitle || "Mission").replace(/^our\s+/i, "")}</h3>

                {missionItems.length > 0 ? (
                  <ul className="vm-mission-list">
                    {missionItems.map((item, index) => (
                      <li key={item?._id || item?.id || index}>
                        <FaCheckCircle />
                        <span>{getMissionItemText(item)}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>
                    {data.missionDescription ||
                      "Provide quality technical education, develop leadership and innovation, promote industry collaboration, encourage research and entrepreneurship, and build ethical and responsible professionals."}
                  </p>
                )}
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* =====================================================
          MISSION CARDS (NAVY SHOWCASE)
      ====================================================== */}

      <section id="vm-mission-pillars" className="mission-section">
        <Container>
          <div className="vm-section-header text-center mb-4">
            <span className="vm-hero-eyebrow">
              {data.missionSectionTag || "OUR PILLARS"}
            </span>
            <h2 className="section-title light centered">
              {data.missionSectionTitle || "What We Believe"}
            </h2>
          </div>

          {missionCards.length > 0 ? (
            <Row className="g-4">
              {missionCards.map((item, index) => (
                <Col lg={4} md={6} key={item?._id || item?.id || index}>
                  <div className="mission-card">
                    <div className="mission-card-top">
                      <div className="mission-icon">{item?.icon || "🎓"}</div>
                      <span className="mission-index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h4>{item?.title || item?.name || ""}</h4>

                    <p>{getMissionCardDescription(item)}</p>
                  </div>
                </Col>
              ))}
            </Row>
          ) : (
            <Row className="g-4">
              {[
                {
                  icon: "🎓",
                  title: "Quality Education",
                  desc: "Provide outcome-based quality technical education.",
                },
                {
                  icon: "🔬",
                  title: "Research",
                  desc: "Promote innovation and interdisciplinary research.",
                },
                {
                  icon: "🏢",
                  title: "Industry Connect",
                  desc: "Build strong collaboration with industries.",
                },
                {
                  icon: "👨‍💼",
                  title: "Leadership",
                  desc: "Develop ethical and responsible leaders.",
                },
                {
                  icon: "🚀",
                  title: "Entrepreneurship",
                  desc: "Encourage startup culture and innovation.",
                },
                {
                  icon: "🌎",
                  title: "Global Exposure",
                  desc: "Prepare students for global opportunities.",
                },
              ].map((item, index) => (
                <Col lg={4} md={6} key={index}>
                  <div className="mission-card">
                    <div className="mission-card-top">
                      <div className="mission-icon">{item.icon}</div>
                      <span className="mission-index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h4>{item.title}</h4>

                    <p>{item.desc}</p>
                  </div>
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </section>

      {/* =====================================================
          CORE VALUES
      ====================================================== */}

      <section id="vm-core-values" className="vm-values-section">
        <Container>
          <div className="vm-card-shell">
            <div className="vm-section-header text-center mb-4">
              <span className="vm-section-badge">OUR ETHOS</span>
              <h2 className="section-title centered">
                {data.valuesSectionTitle || "Core Values"}
              </h2>
              <p className="vm-values-subtitle">
                Foundational principles that guide our academic culture, ethical
                conduct, and pursuit of excellence at IMSEC.
              </p>
            </div>

            <Row className="g-3 g-md-4 justify-content-center">
              {resolvedValues.map((valueItem, index) => (
                <Col lg={4} md={6} sm={6} xs={12} key={index}>
                  <div className="value-card">
                    <div className="value-card-top">
                      <span className="value-icon">{valueItem.icon}</span>
                      <span className="value-index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="value-label">{valueItem.label}</h3>
                    <p className="value-desc">{valueItem.desc}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </div>
        </Container>
      </section>

      {/* =====================================================
          EDUCATIONAL PHILOSOPHY
      ====================================================== */}

      <section className="vm-philosophy-section">
        <Container>
          <div className="vm-card-shell">
            <Row className="align-items-center g-4 g-lg-5">
              <Col lg={data.philosophyImage ? 6 : 12}>
                <span className="vm-section-badge">ACADEMIC APPROACH</span>
                <h2 className="section-title">
                  {data.philosophyTitle || "Our Educational Philosophy"}{" "}
                  {data.philosophyHighlight && (
                    <span>{data.philosophyHighlight}</span>
                  )}
                </h2>

                <p className="section-text">{data.philosophyDescription}</p>
              </Col>

              {data.philosophyImage && (
                <Col lg={6}>
                  <div className="vm-image-frame">
                    <img
                      src={data.philosophyImage}
                      alt={data.philosophyTitle || "Educational Philosophy"}
                      className="img-fluid"
                    />
                  </div>
                </Col>
              )}
            </Row>
          </div>
        </Container>
      </section>

      {/* =====================================================
          CTA
      ====================================================== */}

      <section className="cta-section vm-cta-section">
        <Container className="text-center">
          <div className="vm-cta-icon">
            <FaGraduationCap />
          </div>

          <span className="vm-cta-badge">LOOKING AHEAD</span>

          <h2>{data.ctaTitle || "Shape Your Future With IMSEC"}</h2>

          <p>
            {data.ctaDescription ||
              "Join one of the leading engineering institutions committed to academic excellence and innovation."}
          </p>

          <div className="vm-cta-actions">
            <Link to="/about/aboutimsec" className="vm-cta-btn primary">
              About IMSEC <FaArrowRight />
            </Link>
            <Link to="/Academics/courses" className="vm-cta-btn secondary">
              Explore Courses <FaArrowRight />
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default VisionMission;

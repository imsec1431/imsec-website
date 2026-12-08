import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col, Card } from "react-bootstrap";
import {
  FaGraduationCap,
  FaArrowRight,
  FaCheckCircle,
  FaExpandAlt,
  FaTimes,
} from "react-icons/fa";

import { getAboutImsec } from "../../services/aboutImsecService";

import "./about-imsec.css";

const AboutImsec = () => {
  const [about, setAbout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedFacility, setSelectedFacility] = useState(null);

  /* =========================================================
     LOAD ABOUT IMSEC
  ========================================================= */

  useEffect(() => {
    const loadAbout = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAboutImsec();

        if (response?.success && response?.data) {
          setAbout(response.data);
        } else {
          throw new Error(response?.message || "Failed to load About IMSEC.");
        }
      } catch (err) {
        console.error("About IMSEC Load Error:", err);

        setError(
          err?.response?.data?.message ||
            err.message ||
            "Failed to load About IMSEC.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadAbout();
  }, []);

  /* =========================================================
     CLOSE LIGHTBOX ON ESCAPE
  ========================================================= */

  useEffect(() => {
    if (!selectedFacility) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedFacility(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedFacility]);

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {
    return (
      <div className="about-imsec-page">
        <section className="overview-hero" aria-labelledby="about-imsec-title">
          <div className="overview-hero-grid">
            <div className="overview-hero-content">
              <span className="about-hero-eyebrow">
                About IMSEC • Est. 2002
              </span>
              <h1 id="about-imsec-title">About IMSEC</h1>
              <p>
                Discover our legacy of engineering excellence, industry
                partnerships, innovation ecosystem, and modern campus life in
                Ghaziabad.
              </p>
            </div>

            <aside
              className="overview-hero-panel"
              aria-label="IMSEC Institutional Snapshot"
            >
              <div className="overview-hero-panel-head">
                <span>Institutional Profile</span>
                <span className="overview-hero-panel-pill">Est. 2002</span>
              </div>

              <div className="overview-hero-panel-stats">
                <div className="overview-hero-stat">
                  <strong>...</strong>
                  <span>Highlights</span>
                </div>
                <div className="overview-hero-stat">
                  <strong>...</strong>
                  <span>Strengths</span>
                </div>
                <div className="overview-hero-stat">
                  <strong>...</strong>
                  <span>Facilities</span>
                </div>
              </div>

              <p className="overview-hero-panel-note">
                AICTE approved and AKTU affiliated institution committed to
                outcome-based engineering education on NH-09, Ghaziabad.
              </p>
            </aside>
          </div>
        </section>

        <div className="about-imsec-loading">
          <div className="about-imsec-spinner" aria-hidden="true" />
          <h3>Loading About IMSEC...</h3>
          <p>Please wait while we fetch institutional details.</p>
        </div>
      </div>
    );
  }

  /* =========================================================
     ERROR
  ========================================================= */

  if (error || !about) {
    return (
      <div className="about-imsec-error">
        <div>
          <h3>Unable to load About IMSEC</h3>

          <p>{error || "About IMSEC information is currently unavailable."}</p>
        </div>
      </div>
    );
  }

  /* =========================================================
     SORT HELPERS
  ========================================================= */

  const highlights = [...(about.highlights || [])].sort(
    (a, b) => (a.displayOrder || 0) - (b.displayOrder || 0),
  );

  const whyChooseItems = [...(about.whyChooseItems || [])].sort(
    (a, b) => (a.displayOrder || 0) - (b.displayOrder || 0),
  );

  const facilities = [...(about.facilities || [])].sort(
    (a, b) => (a.displayOrder || 0) - (b.displayOrder || 0),
  );

  return (
    <div className="about-imsec-page">
      {/* =====================================================
          HERO BANNER
      ===================================================== */}

      <section className="overview-hero" aria-labelledby="about-imsec-title">
        <div className="overview-hero-grid">
          <div className="overview-hero-content">
            <span className="about-hero-eyebrow">About IMSEC • Est. 2002</span>
            <h1 id="about-imsec-title">{about.heroTitle || "About IMSEC"}</h1>
            <p>
              Nurturing technically competent leaders, innovators, and
              entrepreneurs since 2002 with quality engineering education, NAAC
              accreditation, and strong industry collaborations.
            </p>

            <div className="overview-hero-actions">
              <button
                type="button"
                className="overview-hero-btn is-primary"
                onClick={() => scrollToSection("about-overview-section")}
              >
                <span>Institutional Overview</span>
                <FaArrowRight aria-hidden="true" />
              </button>

              {highlights.length > 0 && (
                <button
                  type="button"
                  className="overview-hero-btn is-secondary"
                  onClick={() => scrollToSection("about-highlights-section")}
                >
                  Highlights
                </button>
              )}

              <Link
                to="/about/Campus"
                className="overview-hero-btn is-secondary"
              >
                Explore Campus
              </Link>

              <Link
                to="/about/Approvals"
                className="overview-hero-btn is-secondary"
              >
                Approvals
              </Link>
            </div>
          </div>

          <aside
            className="overview-hero-panel"
            aria-label="IMSEC Institutional Snapshot"
          >
            <div className="overview-hero-panel-head">
              <span>Institutional Profile</span>
              <span className="overview-hero-panel-pill">Est. 2002</span>
            </div>

            <div className="overview-hero-panel-stats">
              <div className="overview-hero-stat">
                <strong>{highlights.length}</strong>
                <span>Highlights</span>
              </div>
              <div className="overview-hero-stat">
                <strong>{whyChooseItems.length}</strong>
                <span>Strengths</span>
              </div>
              <div className="overview-hero-stat">
                <strong>{facilities.length}</strong>
                <span>Facilities</span>
              </div>
            </div>

            <p className="overview-hero-panel-note">
              AICTE approved and AKTU affiliated institution dedicated to
              outcome-based engineering education on NH-09, Ghaziabad.
            </p>
          </aside>
        </div>
      </section>

      {/* =====================================================
          ABOUT IMSEC
      ===================================================== */}

      <section id="about-overview-section" className="about-section">
        <Container>
          <div className="about-intro-card">
            <Row className="align-items-center g-4 g-lg-5">
              <Col lg={6}>
                <div className="about-image-frame">
                  <img
                    src={about.aboutImage}
                    alt="IMSEC Campus"
                    className="img-fluid"
                  />
                  <div className="about-image-badge">
                    <span>EST. 2002</span>
                    <strong>NAAC Accredited • AKTU Affiliated</strong>
                  </div>
                </div>
              </Col>

              <Col lg={6}>
                {/* <h6 className="section-tag">{about.aboutTag}</h6> */}
                <span className="about-section-badge">
                  {about.aboutTag || "INSTITUTIONAL OVERVIEW"}
                </span>

                <h2 className="section-title">{about.aboutTitle}</h2>

                <p className="section-text">{about.aboutDescription1}</p>

                <p className="section-text">{about.aboutDescription2}</p>

                <div className="about-trust-pills">
                  <span>
                    <FaCheckCircle /> AICTE Approved
                  </span>
                  <span>
                    <FaCheckCircle /> AKTU Affiliated
                  </span>
                  <span>
                    <FaCheckCircle /> 250+ Recruiters
                  </span>
                </div>
              </Col>
            </Row>
          </div>
        </Container>
      </section>

      {/* =====================================================
          OVERVIEW HIGHLIGHTS
      ===================================================== */}

      {highlights.length > 0 && (
        <section id="about-highlights-section" className="highlight-section">
          <Container>
            <div className="about-section-header text-center mb-4">
              <span className="about-hero-eyebrow">KEY PILLARS</span>
              <h2 className="section-title light centered">
                Institutional Highlights
              </h2>
            </div>

            <Row className="g-4">
              {highlights.map((item, index) => (
                <Col lg={4} md={6} key={item._id || index}>
                  <Card className="highlight-card border-0">
                    <Card.Body>
                      <div className="highlight-number">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <h4>{item.title}</h4>

                      <p>{item.description}</p>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </Container>
        </section>
      )}

      {/* =====================================================
          WHY CHOOSE IMSEC
      ===================================================== */}

      <section className="why-imsec">
        <Container>
          <div className="about-section-header text-center mb-4">
            <span className="about-section-badge">
              {about.whyChooseTag || "WHY CHOOSE US"}
            </span>
            <h2 className="section-title centered">{about.whyChooseTitle}</h2>

            <p className="section-subtitle mx-auto">
              {about.whyChooseDescription}
            </p>
          </div>

          <Row className="g-4">
            {whyChooseItems.map((item, index) => (
              <Col lg={4} md={6} key={item._id || index}>
                <div className="feature-card">
                  <div className="feature-card-top">
                    <div className="feature-icon">{item.icon}</div>
                    <span className="feature-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h4>{item.title}</h4>

                  <p>{item.text}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* =====================================================
          CAMPUS FACILITIES
      ===================================================== */}

      <section className="facility-section">
        <Container>
          <div className="about-section-header text-center mb-4">
            <span className="about-section-badge">
              {about.facilityTag || "CAMPUS INFRASTRUCTURE"}
            </span>
            <h2 className="section-title centered">{about.facilityTitle}</h2>

            <p className="section-subtitle mx-auto">
              {about.facilityDescription}
            </p>
          </div>

          <Row className="g-4">
            {facilities.map((item, index) => (
              <Col lg={4} md={6} key={item._id || index}>
                <button
                  type="button"
                  className="facility-card"
                  onClick={() => setSelectedFacility(item)}
                  aria-label={`View ${item.title}`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="facility-img"
                  />

                  <span className="facility-expand-chip" aria-hidden="true">
                    <FaExpandAlt />
                  </span>

                  <div className="facility-overlay">
                    <h4>{item.title}</h4>
                    <span className="facility-caption">Click to preview</span>
                  </div>
                </button>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* =====================================================
          CTA
      ===================================================== */}

      <section className="cta-section about-imsec-cta">
        <Container>
          <Row className="justify-content-center text-center">
            <Col lg={10} md={12} className="text-center">
              <div className="about-cta-icon">
                <FaGraduationCap />
              </div>

              <span className="about-cta-badge">DISCOVER IMSEC</span>

              <h2>{about.ctaTitle}</h2>

              <p>{about.ctaDescription}</p>

              <div className="about-cta-actions">
                <Link to="/Academics/courses" className="about-cta-btn primary">
                  Explore Courses <FaArrowRight />
                </Link>
                <Link to="/about/Campus" className="about-cta-btn secondary">
                  Campus Life <FaArrowRight />
                </Link>
                <Link to="/about/ContactUs" className="about-cta-btn secondary">
                  Contact Us <FaArrowRight />
                </Link>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* =====================================================
          FACILITY LIGHTBOX MODAL
      ===================================================== */}

      {selectedFacility && (
        <div
          className="facility-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedFacility.title}
          onClick={() => setSelectedFacility(null)}
        >
          <div
            className="facility-modal-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="facility-modal-close"
              aria-label="Close facility preview"
              onClick={() => setSelectedFacility(null)}
            >
              <FaTimes />
            </button>

            <img src={selectedFacility.image} alt={selectedFacility.title} />

            <div className="facility-modal-caption">
              <span>CAMPUS FACILITY</span>
              <h3>{selectedFacility.title}</h3>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AboutImsec;

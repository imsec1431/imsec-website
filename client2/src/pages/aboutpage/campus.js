import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col, Button } from "react-bootstrap";

import {
  FaBookOpen,
  FaComputer,
  FaBuilding,
  FaFutbol,
  FaWifi,
  FaLaptop,
  FaPlay,
  FaArrowRight,
  FaLeaf,
  FaGraduationCap,
} from "react-icons/fa6";
import { FaExpandAlt, FaTimes, FaCompass } from "react-icons/fa";

import { getCampus } from "../../services/campusService";

import "./campus.css";

const Campus = () => {
  const [campus, setCampus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedGalleryItem, setSelectedGalleryItem] = useState(null);

  /* =====================================================
     LOAD PUBLIC CAMPUS
  ===================================================== */

  useEffect(() => {
    const loadCampus = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getCampus();

        if (response?.data) {
          setCampus(response.data);
        } else {
          setError("Campus information is not available.");
        }
      } catch (err) {
        console.error("Failed to load campus:", err);

        setError(
          err?.response?.data?.message || "Failed to load campus information.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadCampus();
  }, []);

  /* =====================================================
     CLOSE GALLERY LIGHTBOX ON ESCAPE
  ===================================================== */

  useEffect(() => {
    if (!selectedGalleryItem) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedGalleryItem(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedGalleryItem]);

  /* =====================================================
     FACILITY ICON
  ===================================================== */

  const getFacilityIcon = (icon) => {
    switch (icon) {
      case "BookOpen":
        return <FaBookOpen />;

      case "Computer":
        return <FaComputer />;

      case "Building":
        return <FaBuilding />;

      case "Futbol":
        return <FaFutbol />;

      case "Wifi":
        return <FaWifi />;

      case "Laptop":
        return <FaLaptop />;

      default:
        return <FaBuilding />;
    }
  };

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const galleryCount = campus?.gallery?.length || 0;
  const facilitiesCount = campus?.facilities?.length || 0;
  const studentLifeCount = campus?.studentLife?.length || 0;

  const HeroSection = () => (
    <section
      className="campus-hero-section"
      aria-labelledby="campus-hero-title"
    >
      <div className="campus-hero-grid">
        <div className="campus-hero-content">
          <span className="campus-hero-eyebrow">About IMSEC • Life @ IMSEC</span>
          <h1 id="campus-hero-title">Campus &amp; Infrastructure</h1>
          <p>
            Discover a vibrant, technology-enabled campus designed to inspire
            learning, interdisciplinary research, innovation, and an enriching
            student experience at IMS Engineering College, Ghaziabad.
          </p>

          {!loading && !error && campus && (
            <div className="campus-hero-actions">
              <button
                type="button"
                className="campus-hero-btn is-primary"
                onClick={() => scrollToSection("campus-overview")}
              >
                <span>Campus Overview</span>
                <FaArrowRight aria-hidden="true" />
              </button>

              {galleryCount > 0 && (
                <button
                  type="button"
                  className="campus-hero-btn is-secondary"
                  onClick={() => scrollToSection("campus-gallery")}
                >
                  Gallery
                </button>
              )}

              {facilitiesCount > 0 && (
                <button
                  type="button"
                  className="campus-hero-btn is-secondary"
                  onClick={() => scrollToSection("campus-facilities")}
                >
                  Facilities
                </button>
              )}

              <Link
                to="/about/Location"
                className="campus-hero-btn is-secondary"
              >
                Location &amp; Map
              </Link>
            </div>
          )}
        </div>

        <aside
          className="campus-hero-panel"
          aria-label="Campus Overview Snapshot"
        >
          <div className="campus-hero-panel-head">
            <span>Campus Profile</span>
            <span className="campus-hero-panel-pill">Life @ IMSEC</span>
          </div>

          <div className="campus-hero-panel-stats">
            <div className="campus-hero-stat">
              <strong>{loading ? "..." : galleryCount}</strong>
              <span>Gallery</span>
            </div>
            <div className="campus-hero-stat">
              <strong>{loading ? "..." : facilitiesCount}</strong>
              <span>Facilities</span>
            </div>
            <div className="campus-hero-stat">
              <strong>{loading ? "..." : studentLifeCount}</strong>
              <span>Activities</span>
            </div>
          </div>

          <p className="campus-hero-panel-note">
            Smart classrooms, modern labs, eco-friendly green spaces, and
            student facilities supporting holistic development on NH-09.
          </p>
        </aside>
      </div>
    </section>
  );

  /* =====================================================
     LOADING
  ===================================================== */

  if (loading) {
    return (
      <div className="campus-public-page">
        <HeroSection />
        <div className="campus-page-loading">
          <div className="campus-spinner" aria-hidden="true" />
          <h3>Loading Campus...</h3>
          <p>Please wait while we load campus details.</p>
        </div>
      </div>
    );
  }

  /* =====================================================
     ERROR
  ===================================================== */

  if (error || !campus) {
    return (
      <div className="campus-public-page">
        <HeroSection />
        <div className="campus-page-error">
          <Container>
            <h3>Campus information unavailable</h3>
            <p>{error || "Unable to load campus information."}</p>
          </Container>
        </div>
      </div>
    );
  }

  return (
    <main className="campus-public-page">
      {/* =================================================
          CAMPUS HERO
      ================================================= */}

      <HeroSection />

      {/* =================================================
          CAMPUS OVERVIEW
      ================================================= */}

      <section id="campus-overview" className="campus-overview-section">
        <Container>
          <div className="campus-card-shell">
            <Row className="align-items-center g-4 g-lg-5">
              {campus.overviewImage && (
                <Col lg={6} className="campus-overview-image-col">
                  <div className="campus-overview-image-wrapper">
                    <img
                      src={campus.overviewImage}
                      alt={campus.overviewTitle || "IMSEC Campus"}
                      className="campus-overview-image"
                    />
                  </div>
                </Col>
              )}

              <Col lg={campus.overviewImage ? 6 : 12}>
                <div className="campus-section-content">
                  <span className="campus-section-tag">CAMPUS OVERVIEW</span>

                  <h2>{campus.overviewTitle}</h2>

                  <p className="campus-section-description">
                    {campus.overviewDescription}
                  </p>

                  {campus.overviewStats?.length > 0 && (
                    <Row className="campus-stats-row g-3">
                      {[...campus.overviewStats]
                        .sort(
                          (a, b) =>
                            (a.displayOrder || 0) - (b.displayOrder || 0),
                        )
                        .map((stat, index) => (
                          <Col xs={4} key={`${stat.label}-${index}`}>
                            <div className="campus-stat">
                              <strong>{stat.value}</strong>
                              <span>{stat.label}</span>
                            </div>
                          </Col>
                        ))}
                    </Row>
                  )}
                </div>
              </Col>
            </Row>
          </div>
        </Container>
      </section>

      {/* =================================================
          GALLERY
      ================================================= */}

      {campus.gallery?.length > 0 && (
        <section id="campus-gallery" className="campus-gallery-section">
          <Container>
            <div className="campus-card-shell">
              <div className="campus-section-heading text-center">
                <span className="campus-section-tag">CAMPUS GALLERY</span>

                <h2>Explore Our Campus</h2>

                <p>
                  Take a glimpse at the vibrant learning environment at IMSEC.
                </p>
              </div>

              <Row className="g-4">
                {[...campus.gallery]
                  .sort(
                    (a, b) => (a.displayOrder || 0) - (b.displayOrder || 0),
                  )
                  .map((item, index) => (
                    <Col md={6} lg={4} key={`${item.title}-${index}`}>
                      <button
                        type="button"
                        className="campus-gallery-card"
                        onClick={() => setSelectedGalleryItem(item)}
                        aria-label={`View ${item.title || "campus image"}`}
                      >
                        {item.image && (
                          <div className="campus-gallery-image-wrapper">
                            <img
                              src={item.image}
                              alt={item.title || "IMSEC Campus"}
                              className="campus-gallery-image"
                            />
                            <span
                              className="campus-gallery-expand"
                              aria-hidden="true"
                            >
                              <FaExpandAlt />
                            </span>
                          </div>
                        )}

                        <div className="campus-gallery-content">
                          <h4>{item.title}</h4>
                          <span>Click to enlarge</span>
                        </div>
                      </button>
                    </Col>
                  ))}
              </Row>
            </div>
          </Container>
        </section>
      )}

      {/* =================================================
          FACILITIES (NAVY SHOWCASE BAND)
      ================================================= */}

      {campus.facilities?.length > 0 && (
        <section id="campus-facilities" className="campus-facilities-section">
          <Container>
            <div className="campus-section-heading text-center">
              <span className="campus-hero-eyebrow">CAMPUS FACILITIES</span>

              <h2 className="light">Everything You Need to Learn</h2>

              <p className="light">
                Modern facilities designed to support academic excellence and
                student life.
              </p>
            </div>

            <Row className="g-4">
              {[...campus.facilities]
                .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
                .map((facility, index) => (
                  <Col sm={6} lg={4} key={`${facility.title}-${index}`}>
                    <div className="campus-facility-card">
                      <div className="campus-facility-icon">
                        {getFacilityIcon(facility.icon)}
                      </div>

                      <h4>{facility.title}</h4>
                    </div>
                  </Col>
                ))}
            </Row>
          </Container>
        </section>
      )}

      {/* =================================================
          VIRTUAL CAMPUS TOUR
      ================================================= */}

      <section className="campus-tour-section">
        <Container>
          <div className="campus-card-shell">
            <Row className="align-items-center g-4 g-lg-5">
              {campus.tourImage && (
                <Col lg={6}>
                  <div className="campus-tour-image-wrapper">
                    <img
                      src={campus.tourImage}
                      alt={campus.tourTitle || "Virtual Campus Tour"}
                      className="campus-tour-image"
                    />

                    {campus.tourVideoLink && (
                      <a
                        href={campus.tourVideoLink}
                        target="_blank"
                        rel="noreferrer"
                        className="campus-tour-play-button"
                        aria-label="Watch Virtual Campus Tour"
                      >
                        <FaPlay />
                      </a>
                    )}
                  </div>
                </Col>
              )}

              <Col lg={campus.tourImage ? 6 : 12}>
                <div className="campus-section-content">
                  <span className="campus-section-tag">
                    {campus.tourTag || "VIRTUAL TOUR"}
                  </span>

                  <h2>{campus.tourTitle}</h2>

                  <p className="campus-section-description">
                    {campus.tourDescription}
                  </p>

                  {campus.tourVideoLink && (
                    <Button
                      href={campus.tourVideoLink}
                      target="_blank"
                      rel="noreferrer"
                      className="campus-primary-button"
                    >
                      {campus.tourButtonText || "Watch Tour"}
                      <FaArrowRight />
                    </Button>
                  )}
                </div>
              </Col>
            </Row>
          </div>
        </Container>
      </section>

      {/* =================================================
          GREEN CAMPUS
      ================================================= */}

      <section className="campus-green-section">
        <Container>
          <div className="campus-green-shell">
            <Row className="justify-content-center">
              <Col lg={10} xl={9}>
                <div className="campus-green-content text-center">
                  <div className="campus-green-icon">
                    <FaLeaf />
                  </div>

                  <span className="campus-green-badge">
                    {campus.greenTag || "ECO-FRIENDLY CAMPUS"}
                  </span>

                  <h2>{campus.greenTitle}</h2>

                  <p>{campus.greenDescription}</p>

                  <div className="campus-green-card">
                    <h3>{campus.greenCardTitle}</h3>

                    <p>{campus.greenCardDescription}</p>
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </Container>
      </section>

      {/* =================================================
          STUDENT LIFE
      ================================================= */}

      {campus.studentLife?.length > 0 && (
        <section className="campus-student-life-section">
          <Container>
            <div className="campus-card-shell">
              <div className="campus-section-heading text-center">
                <span className="campus-section-tag">
                  {campus.studentLifeTag || "VIBRANT COMMUNITY"}
                </span>

                <h2>{campus.studentLifeTitle}</h2>
              </div>

              <Row className="g-4 justify-content-center">
                {[...campus.studentLife]
                  .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
                  .map((activity, index) => (
                    <Col sm={6} md={4} key={`${activity.title}-${index}`}>
                      <div className="campus-student-life-card">
                        <span>{String(index + 1).padStart(2, "0")}</span>

                        <h4>{activity.title}</h4>
                      </div>
                    </Col>
                  ))}
              </Row>
            </div>
          </Container>
        </section>
      )}

      {/* =================================================
          CTA
      ================================================= */}

      <section className="campus-cta-section">
        <Container>
          <div className="campus-cta-content text-center">
            <div className="campus-cta-icon">
              <FaGraduationCap />
            </div>

            <span className="campus-cta-badge">EXPERIENCE IMSEC</span>

            <h2>{campus.ctaTitle}</h2>

            <p>{campus.ctaDescription}</p>

            <div className="campus-cta-actions">
              <Link to="/about/Location" className="campus-cta-btn primary">
                <FaCompass /> Location &amp; Directions
              </Link>
              <Link to="/about/ContactUs" className="campus-cta-btn secondary">
                Contact Us <FaArrowRight />
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* =================================================
          GALLERY LIGHTBOX MODAL
      ================================================= */}

      {selectedGalleryItem && (
        <div
          className="campus-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedGalleryItem.title || "Campus gallery preview"}
          onClick={() => setSelectedGalleryItem(null)}
        >
          <div
            className="campus-modal-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="campus-modal-close"
              aria-label="Close image preview"
              onClick={() => setSelectedGalleryItem(null)}
            >
              <FaTimes />
            </button>

            <img
              src={selectedGalleryItem.image}
              alt={selectedGalleryItem.title || "IMSEC Campus"}
            />

            {selectedGalleryItem.title && (
              <div className="campus-modal-caption">
                <span>CAMPUS GALLERY</span>
                <h3>{selectedGalleryItem.title}</h3>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default Campus;

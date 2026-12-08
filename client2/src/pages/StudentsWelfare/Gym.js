import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaArrowRight,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaDumbbell,
  FaEnvelope,
  FaExclamationCircle,
  FaHeartbeat,
  FaImages,
  FaMapMarkerAlt,
  FaPhone,
  FaRunning,
  FaShieldAlt,
  FaSyncAlt,
  FaTimes,
  FaUser,
} from "react-icons/fa";

import gymService from "../../services/gymService";
import "./gym.css";

const DEFAULT_DATA = {
  title: "Gym",
  heading: "Gym & Fitness Centre",
  description:
    "The institute provides a well-equipped gym and fitness facility to encourage students and staff to maintain an energetic, healthy, and active campus lifestyle.",
  facilityDescription:
    "The gym provides a clean, motivating environment for regular strength training, cardio conditioning, and physical well-being during designated campus hours.",
  timings: "Monday to Saturday: 7:00 AM to 8:00 PM",
  location: "Institute Campus",
  contactPerson: "Gym & Fitness Centre Coordinator",
  contactEmail: "gym@imsec.ac.in",
  contactPhone: "+91-120-4081999",
  photo1:
    "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=85",
  photo2:
    "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1200&q=85",
  published: true,
};

const FITNESS_PILLARS = [
  {
    icon: FaDumbbell,
    title: "Strength & Conditioning",
    desc: "Free weights and resistance stations supporting balanced muscular fitness.",
  },
  {
    icon: FaRunning,
    title: "Cardio & Stamina",
    desc: "Dedicated cardiovascular equipment to boost endurance and daily energy.",
  },
  {
    icon: FaClock,
    title: "Structured Schedule",
    desc: "Convenient morning and evening hours aligned around academic schedules.",
  },
  {
    icon: FaShieldAlt,
    title: "Safe & Supervised",
    desc: "Maintained workout spaces encouraging safe form, hygiene, and discipline.",
  },
];

const Gym = () => {
  const [data, setData] = useState(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const fetchGym = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await gymService.getGym();
      const pageData = response?.data?.data || response?.data || response;

      if (pageData) {
        setData({
          ...DEFAULT_DATA,
          ...pageData,
        });
      } else {
        setData(DEFAULT_DATA);
      }
    } catch (err) {
      console.error("Gym Page Error:", err);
      setData(DEFAULT_DATA);
      setError(
        "Unable to sync live gym details right now. Showing standard fitness centre information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGym();
  }, [fetchGym]);

  const photos = useMemo(
    () => [data.photo1, data.photo2].filter(Boolean),
    [data.photo1, data.photo2]
  );

  const handlePrevPhoto = useCallback(
    (event) => {
      if (event) event.stopPropagation();
      if (!photos.length) return;
      setLightboxIndex((prev) => (prev <= 0 ? photos.length - 1 : prev - 1));
    },
    [photos.length]
  );

  const handleNextPhoto = useCallback(
    (event) => {
      if (event) event.stopPropagation();
      if (!photos.length) return;
      setLightboxIndex((prev) => (prev >= photos.length - 1 ? 0 : prev + 1));
    },
    [photos.length]
  );

  useEffect(() => {
    if (lightboxIndex === null) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      } else if (event.key === "ArrowLeft") {
        handlePrevPhoto();
      } else if (event.key === "ArrowRight") {
        handleNextPhoto();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, handlePrevPhoto, handleNextPhoto]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="gym-hero">
      <div className="gym-hero-grid">
        <div className="gym-hero-content">
          <span className="gym-hero-eyebrow">Student Welfare</span>
          <h1>{data.title || DEFAULT_DATA.title}</h1>
          <p>
            Empowering IMSEC students and staff with modern fitness equipment,
            structured workout hours, and a motivating environment for physical
            well-being.
          </p>

          <div className="gym-hero-actions">
            <button
              type="button"
              className="gym-hero-btn is-primary"
              onClick={() => scrollToSection("gym-schedule-location")}
            >
              Timings &amp; Location <FaArrowRight />
            </button>
            <button
              type="button"
              className="gym-hero-btn is-secondary"
              onClick={() => scrollToSection("gym-overview-gallery")}
            >
              Facilities &amp; Gallery
            </button>
            <Link
              to="/student-welfare/sports"
              className="gym-hero-btn is-secondary"
            >
              Sports Facilities
            </Link>
          </div>
        </div>

        <aside
          className="gym-hero-panel"
          aria-label="Gym & Fitness Centre Snapshot"
        >
          <div className="gym-hero-panel-head">
            <span>Fitness Centre</span>
            <span className="gym-hero-panel-pill">Active Campus</span>
          </div>

          <div className="gym-hero-panel-stats">
            <div className="gym-panel-stat">
              <strong>{FITNESS_PILLARS.length}</strong>
              <span>Focus Areas</span>
            </div>
            <div className="gym-panel-stat">
              <strong>{photos.length}</strong>
              <span>Facility Views</span>
            </div>
            <div className="gym-panel-stat">
              <strong>Mon–Sat</strong>
              <span>Open Hours</span>
            </div>
          </div>

          <p className="gym-hero-panel-note">
            Dedicated strength and cardiovascular zones encouraging stamina,
            energy, and balanced wellness alongside rigorous engineering studies.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <main className="gym-page">
        {renderHero()}

        <div className="gym-status">
          <Spinner animation="border" className="gym-spinner" />
          <h2>Loading Gym &amp; Fitness Centre</h2>
          <p>Please wait while we load timings, facilities, and gallery.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="gym-page">
      {renderHero()}

      <div className="gym-content">
        <div className="gym-container">
          {error && (
            <div className="gym-error-banner" role="alert">
              <div className="gym-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="gym-retry-btn"
                onClick={fetchGym}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* Overview & Photo Gallery Card */}
          <section className="gym-section-card" id="gym-overview-gallery">
            <Row className="align-items-center g-4 mb-4">
              <Col lg={8}>
                <span className="gym-section-eyebrow">
                  Fitness &amp; Well-Being
                </span>
                <h2>{data.heading || DEFAULT_DATA.heading}</h2>
                <p className="gym-text">
                  {data.description || DEFAULT_DATA.description}
                </p>

                <div className="gym-intro-chips">
                  <span>
                    <FaCheckCircle /> Strength Training
                  </span>
                  <span>
                    <FaCheckCircle /> Cardio Conditioning
                  </span>
                  <span>
                    <FaCheckCircle /> Clean Workout Environment
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="gym-highlight-box">
                  <div className="gym-highlight-icon">
                    <FaDumbbell />
                  </div>
                  <h3>Student Fitness Culture</h3>
                  <p>
                    Consistent workout habits improve focus, reduce stress, and
                    keep campus life vibrant through morning and evening hours.
                  </p>
                </div>
              </Col>
            </Row>

            {photos.length > 0 && (
              <Row className="g-4 mt-1">
                {photos.map((photoUrl, index) => (
                  <Col
                    md={photos.length === 1 ? 12 : 6}
                    key={`gym-photo-${index}`}
                  >
                    <button
                      type="button"
                      className="gym-photo-card"
                      onClick={() => setLightboxIndex(index)}
                      aria-label={`View gym facility image ${index + 1}`}
                    >
                      <img
                        src={photoUrl}
                        alt={`IMSEC Gym facility ${index + 1}`}
                      />
                      <div className="gym-photo-overlay">
                        <span>
                          <FaImages /> View Full Photo
                        </span>
                      </div>
                    </button>
                  </Col>
                ))}
              </Row>
            )}
          </section>

          {/* Timings & Location */}
          <Row className="g-4" id="gym-schedule-location">
            <Col md={6}>
              <div className="gym-detail-card">
                <div className="gym-detail-icon">
                  <FaClock />
                </div>
                <div>
                  <span>Gym Timings</span>
                  <h3>{data.timings || DEFAULT_DATA.timings}</h3>
                </div>
              </div>
            </Col>

            <Col md={6}>
              <div className="gym-detail-card">
                <div className="gym-detail-icon">
                  <FaMapMarkerAlt />
                </div>
                <div>
                  <span>Location</span>
                  <h3>{data.location || DEFAULT_DATA.location}</h3>
                </div>
              </div>
            </Col>
          </Row>

          {/* Facilities & Pillars Card */}
          <section className="gym-section-card gym-section-tint">
            <div className="gym-facility-banner">
              <div className="gym-facility-icon">
                <FaHeartbeat />
              </div>
              <div>
                <h3>Gym &amp; Fitness Facilities</h3>
                <p>
                  {data.facilityDescription || DEFAULT_DATA.facilityDescription}
                </p>
              </div>
            </div>

            <Row className="g-4">
              {FITNESS_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <Col lg={3} md={6} key={item.title}>
                    <div className="gym-pillar-card">
                      <div className="gym-pillar-icon">
                        <Icon />
                      </div>
                      <h4>{item.title}</h4>
                      <p>{item.desc}</p>
                    </div>
                  </Col>
                );
              })}
            </Row>
          </section>

          {/* Contact Coordinator Card */}
          {data.published !== false && (
            <section className="gym-contact-card">
              <div className="gym-contact-icon">
                <FaUser />
              </div>

              <div className="gym-contact-content">
                <span className="gym-section-eyebrow">Gym Contact</span>
                <h3>{data.contactPerson || DEFAULT_DATA.contactPerson}</h3>

                {data.contactEmail || data.contactPhone ? (
                  <div className="gym-contact-details">
                    {data.contactEmail && (
                      <a href={`mailto:${data.contactEmail}`}>
                        <FaEnvelope />
                        <span>{data.contactEmail}</span>
                      </a>
                    )}

                    {data.contactPhone && (
                      <a href={`tel:${data.contactPhone}`}>
                        <FaPhone />
                        <span>{data.contactPhone}</span>
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="gym-contact-note">
                    Students and staff can visit the Fitness Centre desk during
                    operational hours for membership registration and guidance.
                  </p>
                )}
              </div>
            </section>
          )}

          {/* Bottom Callout */}
          <section className="gym-cta-banner">
            <div className="gym-cta-copy">
              <span className="gym-cta-badge">Active Campus Culture</span>
              <h3>Balance Academics with Physical Wellness</h3>
              <p>
                Regular physical exercise builds stamina, relieves academic
                stress, and promotes disciplined daily habits. Visit the Fitness
                Centre during scheduled hours to stay active on campus.
              </p>
            </div>

            <div className="gym-cta-actions">
              <Link
                to="/student-welfare/sports"
                className="gym-cta-btn is-gold"
              >
                Sports Facilities <FaArrowRight />
              </Link>
              <Link
                to="/student-welfare/medical-support"
                className="gym-cta-btn is-outline"
              >
                Medical Support
              </Link>
              <Link
                to="/student-welfare/counselling-support"
                className="gym-cta-btn is-outline"
              >
                Counselling Support
              </Link>
            </div>
          </section>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && photos[lightboxIndex] && (
        <div
          className="gym-lightbox"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Gym facility image preview"
        >
          <button
            type="button"
            className="gym-lightbox-close"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close photo preview"
          >
            <FaTimes />
          </button>

          {photos.length > 1 && (
            <button
              type="button"
              className="gym-lightbox-nav is-prev"
              onClick={handlePrevPhoto}
              aria-label="Previous photo"
            >
              <FaChevronLeft />
            </button>
          )}

          <img
            src={photos[lightboxIndex]}
            alt={`IMSEC Gym view ${lightboxIndex + 1}`}
            onClick={(event) => event.stopPropagation()}
          />

          {photos.length > 1 && (
            <button
              type="button"
              className="gym-lightbox-nav is-next"
              onClick={handleNextPhoto}
              aria-label="Next photo"
            >
              <FaChevronRight />
            </button>
          )}
        </div>
      )}
    </main>
  );
};

export default Gym;

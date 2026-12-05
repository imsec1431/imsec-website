import React, { useCallback, useEffect, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaCheckCircle,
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
  const [lightboxImage, setLightboxImage] = useState("");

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

  const photos = [data.photo1, data.photo2].filter(Boolean);

  const renderHero = () => (
    <section className="gym-hero">
      <div className="gym-hero-content">
        <span className="gym-hero-eyebrow">Student Welfare</span>
        <h1>{data.title || DEFAULT_DATA.title}</h1>
        <p>
          Empowering IMSEC students and staff with modern fitness equipment,
          structured workout hours, and a motivating environment for physical
          well-being.
        </p>

        <div className="gym-hero-meta">
          <span>
            <FaDumbbell /> Strength &amp; Cardio Zone
          </span>
          <span>
            <FaClock /> Designated Daily Timings
          </span>
          <span>
            <FaHeartbeat /> Active Campus Lifestyle
          </span>
        </div>
      </div>
    </section>
  );

  if (loading) {
    return (
      <div className="gym-page">
        {renderHero()}

        <div className="gym-status">
          <Spinner animation="border" className="gym-spinner" />
          <h2>Loading Gym &amp; Fitness Centre</h2>
          <p>Please wait while we load timings, facilities, and gallery.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="gym-page">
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
          <section className="gym-section-card">
            <span className="gym-section-eyebrow">
              Fitness &amp; Well-Being
            </span>
            <h2>{data.heading || DEFAULT_DATA.heading}</h2>
            <p className="gym-text">{data.description || DEFAULT_DATA.description}</p>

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

            {photos.length > 0 && (
              <Row className="g-4 mt-2">
                {photos.map((photoUrl, index) => (
                  <Col md={photos.length === 1 ? 12 : 6} key={`gym-photo-${index}`}>
                    <button
                      type="button"
                      className="gym-photo-card"
                      onClick={() => setLightboxImage(photoUrl)}
                      aria-label={`View gym facility image ${index + 1}`}
                    >
                      <img
                        src={photoUrl}
                        alt={`IMSEC Gym facility ${index + 1}`}
                      />
                      <div className="gym-photo-overlay">
                        <span>
                          <FaImages /> View
                        </span>
                      </div>
                    </button>
                  </Col>
                ))}
              </Row>
            )}
          </section>

          {/* Timings & Location */}
          <Row className="g-4">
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
              </div>
            </section>
          )}

          {/* Bottom Callout */}
          <section className="gym-cta-banner">
            <span className="gym-cta-badge">Active Campus Culture</span>
            <h3>Balance Academics with Physical Wellness</h3>
            <p>
              Regular physical exercise builds stamina, relieves academic
              stress, and promotes disciplined daily habits. Visit the Fitness
              Centre during scheduled hours to stay active on campus.
            </p>
          </section>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxImage && (
        <div className="gym-lightbox" onClick={() => setLightboxImage("")}>
          <button
            type="button"
            className="gym-lightbox-close"
            onClick={() => setLightboxImage("")}
            aria-label="Close photo preview"
          >
            <FaTimes />
          </button>

          <img
            src={lightboxImage}
            alt="Gym view"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default Gym;

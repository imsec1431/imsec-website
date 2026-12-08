import React, { useCallback, useEffect, useState } from "react";
import { Accordion, Col, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBuilding,
  FaCalendarAlt,
  FaChair,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaDesktop,
  FaExclamationCircle,
  FaFan,
  FaHeadset,
  FaImages,
  FaLightbulb,
  FaMicrophone,
  FaShieldAlt,
  FaSyncAlt,
  FaTimes,
  FaUsers,
  FaVideo,
} from "react-icons/fa";

import { getAuditorium } from "../../services/auditoriumService";
import "./Auditorium.css";

const DEFAULT_DATA = {
  hero: {
    title: "Auditorium",
    subtitle:
      "A modern, acoustically designed campus venue for seminars, conferences, convocations, cultural programmes, and flagship institutional events at IMSEC.",
    image: { url: "" },
  },

  introduction: {
    tag: "Life @ IMSEC",
    title: "A Space for",
    highlight: "Ideas & Events",
    description1:
      "The auditorium at IMS Engineering College provides a modern and well-equipped venue for academic, cultural, and institutional events.",
    description2:
      "It serves as a central gathering space for students, faculty, and distinguished guests for seminars, conferences, workshops, cultural programmes, and flagship institutional ceremonies.",
    image: { url: "" },
  },

  features: [
    {
      icon: "FaUsers",
      title: "Spacious Seating",
      description:
        "A comfortable tiered seating arrangement designed to accommodate large gatherings and institutional programmes.",
    },
    {
      icon: "FaMicrophone",
      title: "Modern Audio System",
      description:
        "Integrated audio facilities support keynote lectures, seminars, conferences, cultural events, and presentations.",
    },
    {
      icon: "FaVideo",
      title: "Visual Presentation",
      description:
        "High-clarity projection and display systems help deliver engaging academic and professional programmes.",
    },
    {
      icon: "FaLightbulb",
      title: "Stage Lighting",
      description:
        "Professional stage illumination enhances academic, cultural, and ceremonial occasions across the year.",
    },
  ],

  facilities: [
    {
      icon: "FaChair",
      title: "Comfortable Seating",
      description:
        "Well-arranged ergonomic seating provides a comfortable viewing experience for students, faculty, and guests.",
    },
    {
      icon: "FaMicrophone",
      title: "Sound System",
      description:
        "Acoustic reinforcement and microphone equipment support speeches, lectures, performances, and panel sessions.",
    },
    {
      icon: "FaDesktop",
      title: "Presentation Support",
      description:
        "Dedicated presentation controls support seminars, workshops, conferences, and technical symposiums.",
    },
    {
      icon: "FaLightbulb",
      title: "Stage Lighting",
      description:
        "Configurable lighting arrangements provide balanced illumination tailored to diverse event formats.",
    },
    {
      icon: "FaFan",
      title: "Air Conditioned",
      description:
        "A climate-controlled indoor environment supports full-day conferences and extended institutional events.",
    },
    {
      icon: "FaShieldAlt",
      title: "Safe Environment",
      description:
        "Maintained with clear emergency access and safety protocols to ensure an organized venue for every programme.",
    },
  ],

  gallery: [],

  statistics: [
    {
      value: "500+",
      label: "Seating Capacity",
      icon: "FaUsers",
    },
    {
      value: "100+",
      label: "Events Every Year",
      icon: "FaCalendarAlt",
    },
    {
      value: "24×7",
      label: "Institutional Support",
      icon: "FaHeadset",
    },
    {
      value: "1",
      label: "Central Auditorium",
      icon: "FaBuilding",
    },
  ],

  uses: [
    "Seminars and Conferences",
    "Technical Workshops",
    "Guest Lectures",
    "Cultural Programmes",
    "Annual Functions",
    "Orientation Programmes",
    "Convocation Events",
    "Student Activities",
    "Faculty Development Programmes",
    "Institutional Meetings",
  ],

  rules: [
    "The auditorium should be booked in advance through the designated authority.",
    "Users must maintain cleanliness and discipline inside the auditorium.",
    "Food and beverages should not be consumed inside the auditorium unless specifically permitted.",
    "Audio and visual equipment should be operated only by authorized personnel.",
    "Any damage to auditorium property may be subject to institutional recovery procedures.",
    "Students must follow the instructions of faculty coordinators during events.",
    "The auditorium should be left clean and organized after every programme.",
    "Emergency exits and safety equipment must remain accessible at all times.",
  ],

  faqs: [
    {
      question: "What type of events can be organized in the auditorium?",
      answer:
        "The auditorium can be used for seminars, conferences, workshops, cultural programmes, orientation programmes, guest lectures, meetings, and other institutional activities.",
    },
    {
      question: "Can students use the auditorium?",
      answer:
        "Yes. Students can use the auditorium for approved academic, cultural, and institutional activities under the guidance of the concerned faculty or coordinator.",
    },
    {
      question: "Is advance booking required?",
      answer:
        "Yes. Events should be scheduled and the auditorium should be booked in advance through the appropriate institutional authority.",
    },
    {
      question: "Are audio and presentation facilities available?",
      answer:
        "The auditorium provides integrated facilities to support audio communication and visual presentations for institutional programmes.",
    },
  ],

  cta: {
    title: "A Venue for Every Occasion",
    description:
      "The IMSEC auditorium provides a modern, disciplined, and welcoming environment for learning, collaboration, celebration, and memorable institutional events.",
  },
};

const ICONS = {
  FaUsers,
  FaMicrophone,
  FaVideo,
  FaLightbulb,
  FaChair,
  FaDesktop,
  FaFan,
  FaShieldAlt,
  FaCalendarAlt,
  FaHeadset,
  FaBuilding,
  FaCheckCircle,
};

const getIcon = (iconName, fallback = FaCheckCircle) =>
  ICONS[iconName] || fallback;

const getImageUrl = (image, fallback = "") => {
  if (typeof image === "string") {
    return image.trim() || fallback;
  }

  return (image?.url || "").trim() || fallback;
};

const normalizeData = (apiData) => {
  if (!apiData) {
    return DEFAULT_DATA;
  }

  return {
    ...DEFAULT_DATA,
    ...apiData,
    hero: {
      ...DEFAULT_DATA.hero,
      ...(apiData.hero || {}),
    },
    introduction: {
      ...DEFAULT_DATA.introduction,
      ...(apiData.introduction || {}),
    },
    features:
      Array.isArray(apiData.features) && apiData.features.length
        ? apiData.features
        : DEFAULT_DATA.features,
    facilities:
      Array.isArray(apiData.facilities) && apiData.facilities.length
        ? apiData.facilities
        : DEFAULT_DATA.facilities,
    gallery: Array.isArray(apiData.gallery)
      ? apiData.gallery.filter((item) => Boolean(getImageUrl(item)))
      : DEFAULT_DATA.gallery,
    statistics:
      Array.isArray(apiData.statistics) && apiData.statistics.length
        ? apiData.statistics
        : DEFAULT_DATA.statistics,
    uses:
      Array.isArray(apiData.uses) && apiData.uses.length
        ? apiData.uses
        : DEFAULT_DATA.uses,
    rules:
      Array.isArray(apiData.rules) && apiData.rules.length
        ? apiData.rules
        : DEFAULT_DATA.rules,
    faqs:
      Array.isArray(apiData.faqs) && apiData.faqs.length
        ? apiData.faqs
        : DEFAULT_DATA.faqs,
    cta: {
      ...DEFAULT_DATA.cta,
      ...(apiData.cta || {}),
    },
  };
};

const Auditorium = () => {
  const [data, setData] = useState(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const fetchAuditorium = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAuditorium();
      const auditoriumData = response?.data || response;
      setData(normalizeData(auditoriumData));
    } catch (err) {
      console.error("Auditorium API Error:", err);
      setData(DEFAULT_DATA);
      setError(
        "Unable to sync live auditorium updates. Showing standard venue information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAuditorium();
  }, [fetchAuditorium]);

  const galleryUrls = data.gallery
    .map((img) => getImageUrl(img))
    .filter(Boolean);

  const handlePrevImage = useCallback(
    (event) => {
      if (event) event.stopPropagation();
      if (!galleryUrls.length) return;

      setLightboxIndex((prev) =>
        prev <= 0 ? galleryUrls.length - 1 : prev - 1
      );
    },
    [galleryUrls.length]
  );

  const handleNextImage = useCallback(
    (event) => {
      if (event) event.stopPropagation();
      if (!galleryUrls.length) return;

      setLightboxIndex((prev) =>
        prev >= galleryUrls.length - 1 ? 0 : prev + 1
      );
    },
    [galleryUrls.length]
  );

  useEffect(() => {
    if (lightboxIndex === null) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowLeft") handlePrevImage();
      if (event.key === "ArrowRight") handleNextImage();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, handlePrevImage, handleNextImage]);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => {
    const firstStat = data.statistics?.[0] || {
      value: "500+",
      label: "Seating",
    };
    const secondStat = data.statistics?.[1] || {
      value: "100+",
      label: "Annual Events",
    };

    return (
      <section className="auditorium-hero">
        <div className="auditorium-hero-grid">
          <div className="auditorium-hero-content">
            <span className="auditorium-hero-eyebrow">Life @ IMSEC</span>
            <h1>{data.hero?.title || "Auditorium"}</h1>
            <p>{data.hero?.subtitle || DEFAULT_DATA.hero.subtitle}</p>

            <div className="auditorium-hero-actions">
              <button
                type="button"
                className="auditorium-hero-btn auditorium-hero-btn-primary"
                onClick={() => scrollToSection("auditorium-facilities")}
              >
                <FaDesktop /> Explore Facilities
              </button>
              <button
                type="button"
                className="auditorium-hero-btn auditorium-hero-btn-outline"
                onClick={() => scrollToSection("auditorium-guidelines")}
              >
                <FaShieldAlt /> Venue Guidelines
              </button>
              <Link
                to="/Life@IMSEC/Events"
                className="auditorium-hero-btn auditorium-hero-btn-outline"
              >
                <FaCalendarAlt /> Campus Events <FaArrowRight />
              </Link>
            </div>
          </div>

          <aside className="auditorium-hero-panel" aria-label="Venue Snapshot">
            <div className="auditorium-hero-panel-head">
              <span>Venue Snapshot</span>
              <span className="auditorium-hero-panel-pill">Central Hall</span>
            </div>

            <div className="auditorium-hero-panel-stats">
              <div className="auditorium-panel-stat">
                <strong>{firstStat.value}</strong>
                <span>{firstStat.label}</span>
              </div>
              <div className="auditorium-panel-stat">
                <strong>{secondStat.value}</strong>
                <span>{secondStat.label}</span>
              </div>
              <div className="auditorium-panel-stat">
                <strong>{data.facilities.length}</strong>
                <span>Core Facilities</span>
              </div>
            </div>

            <p className="auditorium-hero-panel-note">
              Acoustically engineered, air-conditioned central auditorium
              supporting national conferences, keynote talks, convocations, and
              student cultural fests.
            </p>
          </aside>
        </div>
      </section>
    );
  };

  if (loading) {
    return (
      <div className="auditorium-page">
        {renderHero()}

        <div className="auditorium-status">
          <Spinner animation="border" className="auditorium-spinner" />
          <h2>Loading Auditorium</h2>
          <p>
            Please wait while we load venue details, facilities, and gallery.
          </p>
        </div>
      </div>
    );
  }

  const introImageUrl = getImageUrl(data.introduction?.image);

  return (
    <div className="auditorium-page">
      {renderHero()}

      <div className="auditorium-content">
        <div className="auditorium-container">
          {error && (
            <div className="auditorium-error-banner" role="alert">
              <div className="auditorium-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="auditorium-retry-btn"
                onClick={fetchAuditorium}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* Introduction Card */}
          <section className="auditorium-section-card">
            <Row className="align-items-center g-4">
              <Col lg={6}>
                <span className="auditorium-section-eyebrow">
                  {data.introduction?.tag || "Life @ IMSEC"}
                </span>

                <h2 className="auditorium-heading">
                  {data.introduction?.title || "A Space for"}{" "}
                  <span>
                    {data.introduction?.highlight || "Ideas & Events"}
                  </span>
                </h2>

                {data.introduction?.description1 && (
                  <p className="auditorium-text">
                    {data.introduction.description1}
                  </p>
                )}

                {data.introduction?.description2 && (
                  <p className="auditorium-text">
                    {data.introduction.description2}
                  </p>
                )}

                <div className="auditorium-intro-chips">
                  <span>
                    <FaCheckCircle /> Academic Events
                  </span>
                  <span>
                    <FaCheckCircle /> Cultural Programmes
                  </span>
                  <span>
                    <FaCheckCircle /> Conferences &amp; Workshops
                  </span>
                </div>
              </Col>

              <Col lg={6}>
                <div className="auditorium-intro-media">
                  {introImageUrl ? (
                    <img
                      src={introImageUrl}
                      alt="IMSEC Auditorium"
                      className="auditorium-intro-image"
                    />
                  ) : (
                    <div className="auditorium-intro-placeholder">
                      <FaBuilding />
                      <span>Central Institutional Auditorium</span>
                    </div>
                  )}

                  <div className="auditorium-image-badge">
                    <strong>IMSEC</strong>
                    <span>Central Auditorium</span>
                  </div>
                </div>
              </Col>
            </Row>
          </section>

          {/* Statistics Strip */}
          {data.statistics.length > 0 && (
            <section className="auditorium-stats-strip">
              <Row className="g-3">
                {data.statistics.map((stat, index) => {
                  const Icon = getIcon(stat.icon, FaBuilding);
                  return (
                    <Col lg={3} md={6} key={`stat-${index}`}>
                      <div className="auditorium-stat-card">
                        <div className="auditorium-stat-icon">
                          <Icon />
                        </div>
                        <strong>{stat.value}</strong>
                        <span>{stat.label}</span>
                      </div>
                    </Col>
                  );
                })}
              </Row>
            </section>
          )}

          {/* Highlights / Features Card */}
          {data.features.length > 0 && (
            <section className="auditorium-section-card">
              <div className="auditorium-section-head">
                <span className="auditorium-section-eyebrow">
                  Why Our Auditorium
                </span>
                <h2>
                  Designed for <span>Meaningful Experiences</span>
                </h2>
                <p>
                  A well-equipped venue designed to support academic sessions,
                  conferences, cultural showcases, and institutional milestones.
                </p>
              </div>

              <Row className="g-4">
                {data.features.map((feature, index) => {
                  const Icon = getIcon(feature.icon, FaCheckCircle);
                  return (
                    <Col lg={3} md={6} key={`feature-${index}`}>
                      <div className="auditorium-feature-card">
                        <div className="auditorium-feature-icon">
                          <Icon />
                        </div>
                        <h4>{feature.title}</h4>
                        <p>{feature.description}</p>
                      </div>
                    </Col>
                  );
                })}
              </Row>
            </section>
          )}

          {/* Facilities Card */}
          {data.facilities.length > 0 && (
            <section
              id="auditorium-facilities"
              className="auditorium-section-card auditorium-section-tint"
            >
              <div className="auditorium-section-head">
                <span className="auditorium-section-eyebrow">Facilities</span>
                <h2>
                  Everything You <span>Need for an Event</span>
                </h2>
                <p>
                  Dedicated infrastructure ensuring smooth execution, audio
                  clarity, comfort, and safety for participants and guests.
                </p>
              </div>

              <Row className="g-4">
                {data.facilities.map((facility, index) => {
                  const Icon = getIcon(facility.icon, FaCheckCircle);
                  return (
                    <Col lg={4} md={6} key={`facility-${index}`}>
                      <div className="auditorium-facility-card">
                        <div className="auditorium-facility-icon">
                          <Icon />
                        </div>
                        <div>
                          <h4>{facility.title}</h4>
                          <p>{facility.description}</p>
                        </div>
                      </div>
                    </Col>
                  );
                })}
              </Row>
            </section>
          )}

          {/* Uses & Venue Guidelines */}
          <Row id="auditorium-guidelines" className="g-4">
            <Col lg={5}>
              <section className="auditorium-section-card auditorium-card-full">
                <span className="auditorium-section-eyebrow">
                  Multi-Purpose Venue
                </span>
                <h2>
                  Ideal for <span>Every Occasion</span>
                </h2>
                <p className="auditorium-text">
                  The auditorium provides a versatile setting for diverse
                  academic, technical, and cultural gatherings throughout the
                  academic year.
                </p>

                <div className="auditorium-uses-grid">
                  {data.uses.map((use, index) => (
                    <div className="auditorium-use-item" key={`use-${index}`}>
                      <FaCheckCircle />
                      <span>{use}</span>
                    </div>
                  ))}
                </div>
              </section>
            </Col>

            <Col lg={7}>
              <section className="auditorium-section-card auditorium-card-full">
                <span className="auditorium-section-eyebrow">Guidelines</span>
                <h2>
                  Auditorium <span>Rules &amp; Etiquette</span>
                </h2>
                <p className="auditorium-text">
                  Please follow these institutional guidelines to keep the
                  venue safe, orderly, and well-maintained for every programme.
                </p>

                <div className="auditorium-rules-list">
                  {data.rules.map((rule, index) => (
                    <div className="auditorium-rule-item" key={`rule-${index}`}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <p>{rule}</p>
                    </div>
                  ))}
                </div>
              </section>
            </Col>
          </Row>

          {/* Photo Gallery */}
          {galleryUrls.length > 0 && (
            <section className="auditorium-section-card auditorium-section-tint">
              <div className="auditorium-section-head">
                <span className="auditorium-section-eyebrow">Gallery</span>
                <h2>
                  Explore Our <span>Auditorium</span>
                </h2>
                <p>
                  Click any photograph to view a larger glimpse of our campus
                  auditorium and hosted events.
                </p>
              </div>

              <div className="auditorium-gallery-grid">
                {galleryUrls.map((url, index) => (
                  <button
                    type="button"
                    className="auditorium-gallery-item"
                    key={`gallery-${index}`}
                    onClick={() => setLightboxIndex(index)}
                    aria-label={`View auditorium photo ${index + 1}`}
                  >
                    <img src={url} alt={`Auditorium ${index + 1}`} />
                    <span className="auditorium-gallery-index">
                      #{String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="auditorium-gallery-overlay">
                      <span>
                        <FaImages /> View Photo
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Frequently Asked Questions */}
          {data.faqs.length > 0 && (
            <section className="auditorium-section-card">
              <div className="auditorium-section-head">
                <span className="auditorium-section-eyebrow">FAQ</span>
                <h2>
                  Frequently Asked <span>Questions</span>
                </h2>
                <p>
                  Quick answers about auditorium bookings, event formats, and
                  on-site support facilities.
                </p>
              </div>

              <div className="auditorium-faq-wrapper">
                <Accordion flush>
                  {data.faqs.map((faq, index) => (
                    <Accordion.Item
                      eventKey={String(index)}
                      key={`faq-${index}`}
                    >
                      <Accordion.Header>{faq.question}</Accordion.Header>
                      <Accordion.Body>{faq.answer}</Accordion.Body>
                    </Accordion.Item>
                  ))}
                </Accordion>
              </div>
            </section>
          )}

          {/* Bottom Institutional Callout */}
          <section className="auditorium-cta-banner">
            <div className="auditorium-cta-content">
              <span className="auditorium-cta-badge">Life @ IMSEC</span>
              <h3>{data.cta?.title || DEFAULT_DATA.cta.title}</h3>
              <p>{data.cta?.description || DEFAULT_DATA.cta.description}</p>
            </div>

            <div className="auditorium-cta-links">
              <Link to="/Life@IMSEC/Events" className="auditorium-cta-btn">
                Campus Events <FaArrowRight />
              </Link>
              <Link
                to="/Life@IMSEC/students-clubs"
                className="auditorium-cta-btn auditorium-cta-btn-ghost"
              >
                Student Clubs <FaArrowRight />
              </Link>
              <Link
                to="/Life@IMSEC/language-communication-lab"
                className="auditorium-cta-btn auditorium-cta-btn-ghost"
              >
                Communication Lab <FaArrowRight />
              </Link>
            </div>
          </section>
        </div>
      </div>

      {/* Gallery Lightbox */}
      {lightboxIndex !== null && galleryUrls[lightboxIndex] && (
        <div
          className="auditorium-lightbox"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Auditorium photo gallery viewer"
        >
          <button
            type="button"
            className="auditorium-lightbox-close"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close gallery viewer"
          >
            <FaTimes />
          </button>

          {galleryUrls.length > 1 && (
            <button
              type="button"
              className="auditorium-lightbox-nav is-prev"
              onClick={handlePrevImage}
              aria-label="Previous photo"
            >
              <FaChevronLeft />
            </button>
          )}

          <div
            className="auditorium-lightbox-stage"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={galleryUrls[lightboxIndex]}
              alt={`Auditorium view ${lightboxIndex + 1}`}
            />
            <div className="auditorium-lightbox-caption">
              <span>IMSEC Central Auditorium</span>
              <strong>
                {lightboxIndex + 1} / {galleryUrls.length}
              </strong>
            </div>
          </div>

          {galleryUrls.length > 1 && (
            <button
              type="button"
              className="auditorium-lightbox-nav is-next"
              onClick={handleNextImage}
              aria-label="Next photo"
            >
              <FaChevronRight />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default Auditorium;

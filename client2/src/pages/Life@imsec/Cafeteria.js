import React, { useCallback, useEffect, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaCheckCircle,
  FaClock,
  FaCoffee,
  FaExclamationCircle,
  FaLeaf,
  FaShieldAlt,
  FaSyncAlt,
  FaTint,
  FaUsers,
  FaUtensils,
} from "react-icons/fa";

import { getCafeteria } from "../../services/cafeteriaService";
import "./Cafeteria.css";

const DEFAULT_DATA = {
  hero: {
    title: "Cafeteria",
    subtitle:
      "A vibrant, hygienic, and welcoming campus dining hub offering fresh meals, snacks, beverages, and comfortable seating for IMSEC students and staff.",
    breadcrumb: "Home / Life @ IMSEC / Cafeteria",
    image: {
      url: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=80",
      publicId: "",
    },
  },

  about: {
    title: "A Place to Relax & Refresh",
    description:
      "The cafeteria at IMS Engineering College provides students and staff with a comfortable and welcoming space to relax, refresh, and enjoy hygienically prepared meals and snacks throughout the academic day.",
    image: {
      url: "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=80",
      publicId: "",
    },
  },
};

const CAFETERIA_AMENITIES = [
  {
    icon: FaUtensils,
    title: "Fresh Meals & Snacks",
    desc: "Variety of freshly cooked hot meals, quick bites, and campus snacks prepared daily.",
  },
  {
    icon: FaCoffee,
    title: "Refreshments & Beverages",
    desc: "Hot beverages, cold drinks, and energizing refreshments between lectures and labs.",
  },
  {
    icon: FaLeaf,
    title: "Hygienic Preparation",
    desc: "Clean kitchen surfaces, filtered water usage, and disciplined food handling standards.",
  },
  {
    icon: FaUsers,
    title: "Spacious Seating Lounge",
    desc: "Bright and comfortable seating designed for group discussions, breaks, and socializing.",
  },
];

const HYGIENE_STANDARDS = [
  {
    code: "01",
    icon: FaShieldAlt,
    title: "Clean Kitchen Operations",
    desc: "Maintained preparation counters, food-grade utensils, and regular cleanliness inspections.",
  },
  {
    code: "02",
    icon: FaTint,
    title: "Filtered Water Usage",
    desc: "Purified water utilized across cooking, beverage stations, and campus drinking points.",
  },
  {
    code: "03",
    icon: FaClock,
    title: "Fresh Daily Batches",
    desc: "Meals and snacks prepared fresh through scheduled academic breaks and afternoon hours.",
  },
  {
    code: "04",
    icon: FaUsers,
    title: "Organized Campus Lounge",
    desc: "Well-ventilated, clean seating encouraging peer breaks and collaborative discussions.",
  },
];

const DINING_ETIQUETTE = [
  "Keep tables, trays, and common seating zones tidy after finishing meals.",
  "Dispose of wrappers and leftovers responsibly using designated bins.",
  "Follow orderly queues during peak break hours for smooth counter service.",
  "Maintain a respectful, student-friendly atmosphere inside the dining hall.",
];

const normalizeData = (data) => ({
  hero: {
    ...DEFAULT_DATA.hero,
    ...(data?.hero || {}),
    image: {
      ...DEFAULT_DATA.hero.image,
      ...(data?.hero?.image || {}),
    },
  },

  about: {
    ...DEFAULT_DATA.about,
    ...(data?.about || {}),
    image: {
      ...DEFAULT_DATA.about.image,
      ...(data?.about?.image || {}),
    },
  },
});

const getImageUrl = (image) => {
  if (typeof image === "string") {
    return image.trim();
  }

  return (image?.url || "").trim();
};

const Cafeteria = () => {
  const [data, setData] = useState(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCafeteria = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCafeteria();
      if (response?.data) {
        setData(normalizeData(response.data));
      } else {
        setData(DEFAULT_DATA);
      }
    } catch (err) {
      console.error("Cafeteria API Error:", err);
      setData(DEFAULT_DATA);
      setError(
        "Unable to sync live cafeteria updates right now. Showing standard cafeteria overview."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCafeteria();
  }, [loadCafeteria]);

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="caf-hero">
      <div className="caf-hero-grid">
        <div className="caf-hero-content">
          <span className="caf-hero-eyebrow">Life @ IMSEC</span>
          <h1>{data.hero?.title || DEFAULT_DATA.hero.title}</h1>
          <p>{data.hero?.subtitle || DEFAULT_DATA.hero.subtitle}</p>

          <div className="caf-hero-actions">
            <button
              type="button"
              className="caf-hero-btn caf-hero-btn-primary"
              onClick={() => scrollToSection("caf-amenities")}
            >
              <FaUtensils /> Dining Highlights
            </button>
            <button
              type="button"
              className="caf-hero-btn caf-hero-btn-outline"
              onClick={() => scrollToSection("caf-standards")}
            >
              <FaShieldAlt /> Hygiene Standards
            </button>
            <Link
              to="/Life@IMSEC/HostelMess"
              className="caf-hero-btn caf-hero-btn-outline"
            >
              Hostel &amp; Mess <FaArrowRight />
            </Link>
          </div>
        </div>

        <aside className="caf-hero-panel" aria-label="Cafeteria Snapshot">
          <div className="caf-hero-panel-head">
            <span>Dining Snapshot</span>
            <span className="caf-hero-panel-pill">Campus Hub</span>
          </div>

          <div className="caf-hero-panel-stats">
            <div className="caf-panel-stat">
              <strong>{CAFETERIA_AMENITIES.length}</strong>
              <span>Key Amenities</span>
            </div>
            <div className="caf-panel-stat">
              <strong>{HYGIENE_STANDARDS.length}</strong>
              <span>Quality Checks</span>
            </div>
            <div className="caf-panel-stat">
              <strong>Daily</strong>
              <span>Academic Hours</span>
            </div>
          </div>

          <p className="caf-hero-panel-note">
            Freshly cooked meals, energizing beverages, purified drinking water,
            and bright campus seating throughout daily academic hours.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <div className="cafeteria-page">
        {renderHero()}

        <div className="caf-status">
          <Spinner animation="border" className="caf-spinner" />
          <h2>Loading Cafeteria</h2>
          <p>Please wait while we load campus cafeteria details.</p>
        </div>
      </div>
    );
  }

  const aboutImageUrl = getImageUrl(data.about?.image);

  return (
    <main className="cafeteria-page">
      {renderHero()}

      <div className="caf-content">
        <div className="caf-container">
          {error && (
            <div className="caf-error-banner" role="alert">
              <div className="caf-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="caf-retry-btn"
                onClick={loadCafeteria}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* About Card */}
          <section className="caf-section-card">
            <Row className="align-items-center g-4">
              <Col lg={5}>
                <div className="caf-media-frame">
                  {aboutImageUrl ? (
                    <img
                      src={aboutImageUrl}
                      alt={data.about?.title || "IMSEC Cafeteria"}
                    />
                  ) : (
                    <div className="caf-media-placeholder">
                      <FaUtensils />
                      <span>IMSEC Campus Cafeteria</span>
                    </div>
                  )}

                  <div className="caf-image-badge">
                    <FaUtensils />
                    <span>IMSEC Cafeteria · Dining Lounge</span>
                  </div>
                </div>
              </Col>

              <Col lg={7}>
                <span className="caf-section-eyebrow">
                  Campus Dining Hub
                </span>
                <h2>{data.about?.title || DEFAULT_DATA.about.title}</h2>
                <p className="caf-text">
                  {data.about?.description || DEFAULT_DATA.about.description}
                </p>

                <div className="caf-intro-chips">
                  <span>
                    <FaCheckCircle /> Students &amp; Faculty Dining
                  </span>
                  <span>
                    <FaClock /> Open During Academic Hours
                  </span>
                  <span>
                    <FaShieldAlt /> Clean &amp; Supervised Service
                  </span>
                </div>
              </Col>
            </Row>
          </section>

          {/* Hygiene & Service Standards Navy Band */}
          <section
            id="caf-standards"
            className="caf-standards-band"
            aria-label="Cafeteria Quality and Hygiene Standards"
          >
            <div className="caf-standards-head">
              <div>
                <span className="caf-standards-eyebrow">
                  Quality &amp; Hygiene
                </span>
                <h2>Hygiene &amp; Campus Service Standards</h2>
              </div>
              <p>
                Consistent kitchen sanitation, filtered water, fresh batches,
                and organized seating ensure safe daily dining across campus.
              </p>
            </div>

            <div className="caf-standards-grid">
              {HYGIENE_STANDARDS.map((item) => {
                const Icon = item.icon;
                return (
                  <article className="caf-standard-card" key={item.code}>
                    <div className="caf-standard-top">
                      <span className="caf-standard-code">{item.code}</span>
                      <span className="caf-standard-icon">
                        <Icon />
                      </span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Dining Highlights */}
          <section
            id="caf-amenities"
            className="caf-section-card caf-section-tint"
          >
            <div className="caf-section-head">
              <span className="caf-section-eyebrow">What We Offer</span>
              <h2>Cafeteria Highlights &amp; Amenities</h2>
              <p>
                Thoughtfully maintained dining facilities built around
                freshness, cleanliness, and student convenience.
              </p>
            </div>

            <Row className="g-4">
              {CAFETERIA_AMENITIES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Col lg={3} md={6} key={item.title}>
                    <article className="caf-amenity-card">
                      <div className="caf-amenity-top">
                        <div className="caf-amenity-icon">
                          <Icon />
                        </div>
                        <span className="caf-amenity-index">
                          #{String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h4>{item.title}</h4>
                      <p>{item.desc}</p>
                    </article>
                  </Col>
                );
              })}
            </Row>
          </section>

          {/* Campus Dining Culture & Etiquette */}
          <section className="caf-section-card">
            <div className="caf-culture-grid">
              <div>
                <span className="caf-section-eyebrow">
                  Student Community Space
                </span>
                <h2>Collaborative Breaks &amp; Campus Culture</h2>
                <p className="caf-text">
                  Beyond meals and refreshments, the cafeteria serves as a lively
                  meeting point where engineering peers brainstorm project
                  ideas, unwind after studio and lab sessions, and build lasting
                  campus friendships.
                </p>

                <div className="caf-intro-chips">
                  <span>
                    <FaCoffee /> Quick Refreshment Breaks
                  </span>
                  <span>
                    <FaUsers /> Peer &amp; Team Discussions
                  </span>
                  <span>
                    <FaLeaf /> Clean Seating Zones
                  </span>
                </div>
              </div>

              <aside className="caf-etiquette-panel">
                <span className="caf-etiquette-tag">Shared Space Care</span>
                <h3>Cafeteria Etiquette</h3>
                <ul className="caf-etiquette-list">
                  {DINING_ETIQUETTE.map((rule, idx) => (
                    <li key={idx}>
                      <span>{String(idx + 1).padStart(2, "0")}</span>
                      <p>{rule}</p>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          </section>

          {/* Bottom Callout + Cross-Links */}
          <section className="caf-cta-banner">
            <div className="caf-cta-content">
              <span className="caf-cta-badge">Life @ IMSEC</span>
              <h3>Food, Comfort &amp; Community</h3>
              <p>
                A welcoming cafeteria environment where students and faculty can
                take a refreshing break, recharge between classes, and share
                quality time during the academic day.
              </p>
            </div>

            <div className="caf-cta-links">
              <Link to="/Life@IMSEC/HostelMess" className="caf-cta-btn">
                Hostel &amp; Mess <FaArrowRight />
              </Link>
              <Link
                to="/Life@IMSEC/students-clubs"
                className="caf-cta-btn caf-cta-btn-ghost"
              >
                Student Clubs <FaArrowRight />
              </Link>
              <Link
                to="/Life@IMSEC/Events"
                className="caf-cta-btn caf-cta-btn-ghost"
              >
                Campus Events <FaArrowRight />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default Cafeteria;

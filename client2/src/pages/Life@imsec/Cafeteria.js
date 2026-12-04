import React, { useCallback, useEffect, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaCheckCircle,
  FaClock,
  FaCoffee,
  FaExclamationCircle,
  FaLeaf,
  FaShieldAlt,
  FaSyncAlt,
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

  const renderHero = () => (
    <section className="caf-hero">
      <div className="caf-hero-content">
        <span className="caf-hero-eyebrow">Life @ IMSEC</span>
        <h1>{data.hero?.title || DEFAULT_DATA.hero.title}</h1>
        <p>{data.hero?.subtitle || DEFAULT_DATA.hero.subtitle}</p>

        <div className="caf-hero-meta">
          <span>
            <FaUtensils /> Fresh Meals &amp; Snacks
          </span>
          <span>
            <FaShieldAlt /> Hygienic Kitchen Standards
          </span>
          <span>
            <FaUsers /> Spacious Campus Seating
          </span>
        </div>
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
                    <span>IMSEC Cafeteria</span>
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

          {/* Dining Highlights */}
          <section className="caf-section-card caf-section-tint">
            <div className="caf-section-head">
              <span className="caf-section-eyebrow">What We Offer</span>
              <h2>Cafeteria Highlights &amp; Amenities</h2>
              <p>
                Thoughtfully maintained dining facilities built around freshness,
                cleanliness, and student convenience.
              </p>
            </div>

            <Row className="g-4">
              {CAFETERIA_AMENITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <Col lg={3} md={6} key={item.title}>
                    <div className="caf-amenity-card">
                      <div className="caf-amenity-icon">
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

          {/* Bottom Callout */}
          <section className="caf-cta-banner">
            <span className="caf-cta-badge">Life @ IMSEC</span>
            <h3>Food, Comfort &amp; Community</h3>
            <p>
              A welcoming cafeteria environment where students and faculty can
              take a refreshing break, recharge between classes, and share
              quality time during the academic day.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
};

export default Cafeteria;

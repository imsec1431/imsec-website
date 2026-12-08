import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBaseballBall,
  FaBasketballBall,
  FaCalendarAlt,
  FaCheckCircle,
  FaChess,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaDumbbell,
  FaEnvelope,
  FaExclamationCircle,
  FaExpandAlt,
  FaFutbol,
  FaHeartbeat,
  FaImages,
  FaMapMarkerAlt,
  FaMedal,
  FaPhone,
  FaRunning,
  FaSearch,
  FaSyncAlt,
  FaTableTennis,
  FaTimes,
  FaTrophy,
  FaUsers,
  FaVolleyballBall,
} from "react-icons/fa";

import sportsService from "../../services/sportsService";
import campusSportsImg from "../images/imsecsports.jpg";
import "./sports.css";

const DEFAULT_DATA = {
  title: "Sports",
  heroSubtitle:
    "Promoting physical fitness, sportsmanship, discipline, teamwork, and campus recreation across outdoor grounds and indoor arenas.",
  breadcrumb: "Home / Student Welfare / Sports",
  heading: "Sports & Physical Fitness",
  description:
    "The institute encourages students to participate in sports and physical fitness activities as an important part of holistic education. Sports provide opportunities to develop discipline, teamwork, leadership, confidence, and a healthy lifestyle.",

  coordinatorName: "Sports Coordinator",
  coordinatorDesignation: "Coordinator, Sports & Physical Education",
  coordinatorEmail: "sports@imsec.ac.in",
  coordinatorPhone: "+91-120-4081999",

  outdoorHeading: "Outdoor Sports Facilities",
  outdoorDescription:
    "Spacious outdoor grounds encouraging regular student practice, recreational play, and competitive inter-college tournaments.",

  indoorHeading: "Indoor Sports Facilities",
  indoorDescription:
    "Dedicated indoor courts and activity zones supporting recreational and competitive indoor games throughout the year.",

  fitnessHeading: "Fitness & Recreation",
  fitnessDescription:
    "Fitness and recreational programmes help students build stamina, agility, and consistent wellness habits alongside academics.",

  trainingHeading: "Coaching & Training",
  trainingDescription:
    "Students are encouraged to take part in regular practice sessions and structured coaching camps tailored to campus and university competitions.",

  activitiesHeading: "Sports Activities & Events",
  activitiesDescription:
    "IMSEC actively promotes student participation in annual sports meets, inter-college tournaments, fitness drives, and recreational events.",

  timingsHeading: "Sports Facility Timings",
  timings: "Monday to Saturday: 7:00 AM to 8:00 PM",

  facilities: [
    {
      _id: "default-cricket",
      title: "Cricket",
      description: "Facilities for cricket practice and recreational play.",
      category: "Outdoor",
      order: 1,
      isActive: true,
    },
    {
      _id: "default-football",
      title: "Football",
      description:
        "Outdoor football ground for practice and inter-department matches.",
      category: "Outdoor",
      order: 2,
      isActive: true,
    },
    {
      _id: "default-basketball",
      title: "Basketball",
      description:
        "Basketball court for regular practice and team recreation.",
      category: "Outdoor",
      order: 3,
      isActive: true,
    },
    {
      _id: "default-volleyball",
      title: "Volleyball",
      description:
        "Volleyball court for practice sessions, recreation, and tournaments.",
      category: "Outdoor",
      order: 4,
      isActive: true,
    },
    {
      _id: "default-badminton",
      title: "Badminton",
      description: "Indoor badminton courts for regular student practice.",
      category: "Indoor",
      order: 5,
      isActive: true,
    },
    {
      _id: "default-table-tennis",
      title: "Table Tennis",
      description:
        "Indoor table tennis setup for recreational and competitive rallies.",
      category: "Indoor",
      order: 6,
      isActive: true,
    },
    {
      _id: "default-chess",
      title: "Chess & Carrom",
      description: "Indoor mind sports and recreational games for students.",
      category: "Indoor",
      order: 7,
      isActive: true,
    },
    {
      _id: "default-gym",
      title: "Gym & Fitness",
      description:
        "Fitness facilities supporting conditioning and healthy lifestyle habits.",
      category: "Fitness",
      order: 8,
      isActive: true,
    },
  ],

  achievements: [
    {
      _id: "default-achievement-1",
      title: "Inter-College Sports Participation",
      description:
        "Students regularly represent the institute in inter-college and university-level sporting championships.",
      year: "2026",
      order: 1,
      isActive: true,
    },
    {
      _id: "default-achievement-2",
      title: "Annual Sports Activities",
      description:
        "Annual campus sports fests and inter-departmental competitions build camaraderie and athletic spirit.",
      year: "2026",
      order: 2,
      isActive: true,
    },
  ],

  images: [
    {
      _id: "default-image-1",
      title: "Sports & Fitness",
      imageUrl:
        "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1400&q=85",
      altText: "Sports and athletics facility",
      order: 1,
    },
    {
      _id: "default-image-2",
      title: "Basketball Facility",
      imageUrl:
        "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1400&q=85",
      altText: "Basketball sports facility",
      order: 2,
    },
    {
      _id: "default-image-3",
      title: "Football Facility",
      imageUrl:
        "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1400&q=85",
      altText: "Football sports facility",
      order: 3,
    },
    {
      _id: "default-image-4",
      title: "Fitness Activity",
      imageUrl:
        "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1400&q=85",
      altText: "Fitness activity",
      order: 4,
    },
  ],
};

const TRAINING_HIGHLIGHTS = [
  {
    icon: FaCalendarAlt,
    title: "Daily Practice Slots",
    text: "Morning and evening hours structured around academic schedules.",
  },
  {
    icon: FaUsers,
    title: "Inter-Department Meets",
    text: "Friendly leagues and selection trials across engineering and management.",
  },
  {
    icon: FaMedal,
    title: "University Zonal Representation",
    text: "Preparation and guidance for AKTU zonal and inter-collegiate events.",
  },
];

const getFacilityIcon = (title = "") => {
  const value = title.toLowerCase();
  if (value.includes("cricket")) return <FaBaseballBall />;
  if (value.includes("football")) return <FaFutbol />;
  if (value.includes("basketball")) return <FaBasketballBall />;
  if (value.includes("volleyball")) return <FaVolleyballBall />;
  if (value.includes("badminton") || value.includes("table tennis")) {
    return <FaTableTennis />;
  }
  if (value.includes("chess") || value.includes("carrom")) return <FaChess />;
  if (value.includes("gym") || value.includes("fitness")) return <FaDumbbell />;
  return <FaRunning />;
};

const Sports = () => {
  const [data, setData] = useState(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const loadSports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await sportsService.getSports();
      const pageData = response?.data?.data || response?.data || response;

      if (pageData && typeof pageData === "object") {
        setData({
          ...DEFAULT_DATA,
          ...pageData,
          facilities: Array.isArray(pageData.facilities)
            ? pageData.facilities
            : DEFAULT_DATA.facilities,
          achievements: Array.isArray(pageData.achievements)
            ? pageData.achievements
            : DEFAULT_DATA.achievements,
          images: Array.isArray(pageData.images)
            ? pageData.images
            : DEFAULT_DATA.images,
        });
      } else {
        setData(DEFAULT_DATA);
      }
    } catch (err) {
      console.error("Sports Page Error:", err);
      setData(DEFAULT_DATA);
      setError(
        "Unable to sync live sports details right now. Showing standard sports overview."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSports();
  }, [loadSports]);

  const activeFacilities = useMemo(
    () =>
      [...(data.facilities || [])]
        .filter((item) => item && item.isActive !== false)
        .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)),
    [data.facilities]
  );

  const categoryCounts = useMemo(() => {
    let outdoor = 0;
    let indoor = 0;
    let fitness = 0;

    activeFacilities.forEach((item) => {
      if (item.category === "Outdoor") outdoor += 1;
      else if (item.category === "Indoor") indoor += 1;
      else if (item.category === "Fitness") fitness += 1;
    });

    return {
      all: activeFacilities.length,
      Outdoor: outdoor,
      Indoor: indoor,
      Fitness: fitness,
    };
  }, [activeFacilities]);

  const filteredFacilities = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return activeFacilities.filter((item) => {
      const matchesCat =
        activeCategory === "all" || item.category === activeCategory;
      if (!matchesCat) return false;
      if (!query) return true;

      return (
        (item.title || "").toLowerCase().includes(query) ||
        (item.description || "").toLowerCase().includes(query) ||
        (item.category || "").toLowerCase().includes(query)
      );
    });
  }, [activeFacilities, activeCategory, searchQuery]);

  const fitnessFacilities = useMemo(
    () => activeFacilities.filter((item) => item.category === "Fitness"),
    [activeFacilities]
  );

  const activeAchievements = useMemo(
    () =>
      [...(data.achievements || [])]
        .filter((item) => item && item.isActive !== false)
        .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)),
    [data.achievements]
  );

  const galleryImages = useMemo(() => {
    const dynamicImages = [...(data.images || [])]
      .filter((item) => item?.imageUrl)
      .sort((a, b) => (Number(a.order) || 1) - (Number(b.order) || 1));

    return [
      {
        _id: "campus-sports-ground",
        title: "IMSEC Campus Basketball Court & Sports Ground",
        imageUrl: campusSportsImg,
        altText: "IMSEC campus basketball court and outdoor sports ground",
      },
      ...dynamicImages,
    ];
  }, [data.images]);

  const handlePrevImage = useCallback(
    (event) => {
      event?.stopPropagation();
      if (!galleryImages.length) return;
      setLightboxIndex((prev) =>
        prev <= 0 ? galleryImages.length - 1 : prev - 1
      );
    },
    [galleryImages.length]
  );

  const handleNextImage = useCallback(
    (event) => {
      event?.stopPropagation();
      if (!galleryImages.length) return;
      setLightboxIndex((prev) =>
        prev >= galleryImages.length - 1 ? 0 : prev + 1
      );
    },
    [galleryImages.length]
  );

  useEffect(() => {
    if (lightboxIndex === null) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      } else if (event.key === "ArrowLeft") {
        handlePrevImage();
      } else if (event.key === "ArrowRight") {
        handleNextImage();
      }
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

  const renderHero = () => (
    <section className="sp-hero">
      <div className="sp-hero-grid">
        <div className="sp-hero-content">
          <span className="sp-hero-eyebrow">
            Student Welfare • Sports &amp; Athletics
          </span>
          <h1>{data.title || DEFAULT_DATA.title}</h1>
          <p>{data.heroSubtitle || DEFAULT_DATA.heroSubtitle}</p>

          <div className="sp-hero-meta">
            <span>
              <FaTrophy /> {activeFacilities.length} Sports &amp; Fitness
              Facilities
            </span>
            <span>
              <FaClock /> {data.timings || DEFAULT_DATA.timings}
            </span>
            <span>
              <FaMedal /> Tournaments &amp; Recreation
            </span>
          </div>

          <div className="sp-hero-actions">
            <button
              type="button"
              className="sp-hero-btn is-primary"
              onClick={() => scrollToSection("sp-facilities")}
            >
              Explore Facilities <FaArrowRight />
            </button>
            <button
              type="button"
              className="sp-hero-btn is-secondary"
              onClick={() => scrollToSection("sp-gallery")}
            >
              <FaImages /> Sports Gallery
            </button>
            <button
              type="button"
              className="sp-hero-btn is-secondary"
              onClick={() => scrollToSection("sp-coordinator")}
            >
              Coordinator Info
            </button>
          </div>
        </div>

        <div className="sp-hero-visual">
          <button
            type="button"
            className="sp-hero-photo-frame"
            onClick={() => setLightboxIndex(0)}
            aria-label="View IMSEC campus sports ground photo"
          >
            <img
              src={campusSportsImg}
              alt="IMSEC Campus Basketball Court and Sports Ground"
            />
            <div className="sp-hero-photo-badge">
              <span>
                <FaTrophy /> Campus Sports Arena
              </span>
              <small>
                <FaExpandAlt /> View Photo
              </small>
            </div>
          </button>
        </div>
      </div>
    </section>
  );

  if (loading) {
    return (
      <div className="sports-page">
        {renderHero()}

        <div className="sp-status">
          <Spinner animation="border" className="sp-spinner" />
          <h2>Loading Sports &amp; Recreation</h2>
          <p>
            Please wait while we load facilities, timings, and highlights.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="sports-page">
      {renderHero()}

      <div className="sp-content">
        <div className="sp-container">
          {error && (
            <div className="sp-error-banner" role="alert">
              <div className="sp-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="sp-retry-btn"
                onClick={loadSports}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* Quick Stats Strip */}
          <section className="sp-stats-strip" aria-label="Sports overview highlights">
            <Row className="g-3">
              <Col lg={3} sm={6}>
                <div className="sp-stat-card">
                  <div className="sp-stat-icon">
                    <FaTrophy />
                  </div>
                  <div>
                    <span className="sp-stat-value">
                      {activeFacilities.length}+
                    </span>
                    <span className="sp-stat-label">Sports &amp; Fitness Zones</span>
                  </div>
                </div>
              </Col>

              <Col lg={3} sm={6}>
                <div className="sp-stat-card">
                  <div className="sp-stat-icon">
                    <FaFutbol />
                  </div>
                  <div>
                    <span className="sp-stat-value">
                      {categoryCounts.Outdoor} Outdoor • {categoryCounts.Indoor} Indoor
                    </span>
                    <span className="sp-stat-label">Dedicated Courts &amp; Grounds</span>
                  </div>
                </div>
              </Col>

              <Col lg={3} sm={6}>
                <div className="sp-stat-card">
                  <div className="sp-stat-icon">
                    <FaClock />
                  </div>
                  <div>
                    <span className="sp-stat-value">Mon – Sat</span>
                    <span className="sp-stat-label">Morning &amp; Evening Hours</span>
                  </div>
                </div>
              </Col>

              <Col lg={3} sm={6}>
                <div className="sp-stat-card">
                  <div className="sp-stat-icon">
                    <FaMedal />
                  </div>
                  <div>
                    <span className="sp-stat-value">Annual Meets</span>
                    <span className="sp-stat-label">Inter-College &amp; Zonal Events</span>
                  </div>
                </div>
              </Col>
            </Row>
          </section>

          {/* Overview Card */}
          <section className="sp-section-card">
            <Row className="align-items-center g-4">
              <Col lg={7}>
                <span className="sp-section-eyebrow">
                  Sports &amp; Fitness
                </span>
                <h2>{data.heading || DEFAULT_DATA.heading}</h2>
                <p className="sp-text">
                  {data.description || DEFAULT_DATA.description}
                </p>

                <div className="sp-intro-chips">
                  <span>
                    <FaCheckCircle /> Outdoor Grounds
                  </span>
                  <span>
                    <FaCheckCircle /> Indoor Courts
                  </span>
                  <span>
                    <FaCheckCircle /> Team Spirit &amp; Wellness
                  </span>
                  <span>
                    <FaCheckCircle /> Inter-College Meets
                  </span>
                </div>
              </Col>

              <Col lg={5}>
                <div className="sp-holistic-card">
                  <div className="sp-holistic-top">
                    <div className="sp-holistic-icon">
                      <FaHeartbeat />
                    </div>
                    <div>
                      <span className="sp-holistic-tag">Why Sports Matter</span>
                      <h3>Holistic Student Development</h3>
                    </div>
                  </div>
                  <p>
                    Sports and athletic activities cultivate teamwork, mental
                    resilience, discipline, leadership, and lifelong healthy
                    habits.
                  </p>
                  <ul className="sp-holistic-points">
                    <li>
                      <FaCheckCircle /> Builds leadership &amp; team synergy
                    </li>
                    <li>
                      <FaCheckCircle /> Boosts stamina &amp; academic focus
                    </li>
                    <li>
                      <FaCheckCircle /> Fosters competitive sportsmanship
                    </li>
                  </ul>
                </div>
              </Col>
            </Row>
          </section>

          {/* Interactive Facilities Directory */}
          {activeFacilities.length > 0 && (
            <section className="sp-section-card" id="sp-facilities">
              <div className="sp-board-head">
                <div>
                  <span className="sp-section-eyebrow">Campus Facilities</span>
                  <h2>Outdoor, Indoor &amp; Fitness Zones</h2>
                  <p>
                    {activeCategory === "Outdoor"
                      ? data.outdoorDescription
                      : activeCategory === "Indoor"
                        ? data.indoorDescription
                        : activeCategory === "Fitness"
                          ? data.fitnessDescription
                          : "Browse dedicated grounds, courts, and indoor games available across IMSEC."}
                  </p>
                </div>

                <div className="sp-filter-controls">
                  <div className="sp-search-wrap">
                    <FaSearch className="sp-search-icon" aria-hidden="true" />
                    <input
                      type="search"
                      className="sp-search-input"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search sport or activity..."
                      aria-label="Search sports facilities"
                    />
                  </div>

                  <div
                    className="sp-cat-pills"
                    role="tablist"
                    aria-label="Filter sports facilities"
                  >
                    <button
                      type="button"
                      className={`sp-cat-pill ${
                        activeCategory === "all" ? "is-active" : ""
                      }`}
                      onClick={() => setActiveCategory("all")}
                    >
                      All <span>{categoryCounts.all}</span>
                    </button>

                    {categoryCounts.Outdoor > 0 && (
                      <button
                        type="button"
                        className={`sp-cat-pill ${
                          activeCategory === "Outdoor" ? "is-active" : ""
                        }`}
                        onClick={() => setActiveCategory("Outdoor")}
                      >
                        Outdoor <span>{categoryCounts.Outdoor}</span>
                      </button>
                    )}

                    {categoryCounts.Indoor > 0 && (
                      <button
                        type="button"
                        className={`sp-cat-pill ${
                          activeCategory === "Indoor" ? "is-active" : ""
                        }`}
                        onClick={() => setActiveCategory("Indoor")}
                      >
                        Indoor <span>{categoryCounts.Indoor}</span>
                      </button>
                    )}

                    {categoryCounts.Fitness > 0 && (
                      <button
                        type="button"
                        className={`sp-cat-pill ${
                          activeCategory === "Fitness" ? "is-active" : ""
                        }`}
                        onClick={() => setActiveCategory("Fitness")}
                      >
                        Fitness <span>{categoryCounts.Fitness}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {filteredFacilities.length > 0 ? (
                <Row className="g-4">
                  {filteredFacilities.map((facility) => {
                    const catClass = (facility.category || "outdoor")
                      .toLowerCase()
                      .replace(/[^a-z]/g, "");

                    return (
                      <Col
                        lg={3}
                        md={6}
                        key={facility._id || facility.title}
                      >
                        <article className="sp-facility-card">
                          {facility.imageUrl && (
                            <div className="sp-facility-thumb">
                              <img
                                src={facility.imageUrl}
                                alt={facility.title}
                              />
                            </div>
                          )}

                          <div className="sp-facility-body">
                            <div className="sp-facility-top">
                              <div className="sp-facility-icon">
                                {getFacilityIcon(facility.title)}
                              </div>
                              {facility.category && (
                                <span
                                  className={`sp-cat-badge is-${catClass}`}
                                >
                                  {facility.category}
                                </span>
                              )}
                            </div>
                            <h3>{facility.title}</h3>
                            <p>{facility.description}</p>
                          </div>
                        </article>
                      </Col>
                    );
                  })}
                </Row>
              ) : (
                <div className="sp-empty-filter">
                  <p>
                    No sports facilities matched{" "}
                    {searchQuery ? `"${searchQuery}"` : "the selected filter"}.
                  </p>
                  <button
                    type="button"
                    className="sp-reset-btn"
                    onClick={() => {
                      setActiveCategory("all");
                      setSearchQuery("");
                    }}
                  >
                    Show All Facilities
                  </button>
                </div>
              )}
            </section>
          )}

          {/* Gallery Showcase */}
          {galleryImages.length > 0 && (
            <section className="sp-section-card sp-section-tint" id="sp-gallery">
              <div className="sp-section-head">
                <span className="sp-section-eyebrow">Sports Gallery</span>
                <h2>Athletics, Courts &amp; Grounds</h2>
                <p>
                  Click any photograph to inspect a full-screen glimpse of our
                  campus sports and fitness arenas.
                </p>
              </div>

              <Row className="g-4">
                {galleryImages.map((image, index) => (
                  <Col
                    lg={index === 0 ? 6 : 3}
                    md={6}
                    key={image._id || image.imageUrl}
                  >
                    <button
                      type="button"
                      className={`sp-gallery-card ${
                        index === 0 ? "is-featured" : ""
                      }`}
                      onClick={() => setLightboxIndex(index)}
                      aria-label={`View ${image.title || "sports photo"}`}
                    >
                      <img
                        src={image.imageUrl}
                        alt={image.altText || image.title || "Sports"}
                      />
                      <div className="sp-gallery-overlay">
                        <span>{image.title || "Campus Sports"}</span>
                        <small>
                          <FaExpandAlt /> View
                        </small>
                      </div>
                    </button>
                  </Col>
                ))}
              </Row>
            </section>
          )}

          {/* Fitness & Coaching Split */}
          <Row className="g-4">
            <Col lg={6}>
              <section className="sp-section-card sp-card-full sp-split-card">
                <div className="sp-split-header">
                  <div className="sp-split-icon">
                    <FaDumbbell />
                  </div>
                  <div>
                    <span className="sp-section-eyebrow">
                      Fitness &amp; Recreation
                    </span>
                    <h2>
                      {data.fitnessHeading || DEFAULT_DATA.fitnessHeading}
                    </h2>
                  </div>
                </div>

                <p className="sp-text">
                  {data.fitnessDescription || DEFAULT_DATA.fitnessDescription}
                </p>

                {fitnessFacilities.length > 0 && (
                  <div className="sp-feature-list">
                    {fitnessFacilities.map((facility) => (
                      <span
                        key={facility._id || facility.title}
                        className="sp-feature-chip"
                      >
                        <FaCheckCircle /> {facility.title}
                      </span>
                    ))}
                  </div>
                )}

                <div className="sp-split-footer">
                  <Link to="/student-welfare/gym" className="sp-inline-link">
                    Explore Campus Gym &amp; Fitness Centre <FaArrowRight />
                  </Link>
                </div>
              </section>
            </Col>

            <Col lg={6}>
              <section className="sp-section-card sp-card-full sp-split-card">
                <div className="sp-split-header">
                  <div className="sp-split-icon">
                    <FaRunning />
                  </div>
                  <div>
                    <span className="sp-section-eyebrow">
                      Training Programs
                    </span>
                    <h2>
                      {data.trainingHeading || DEFAULT_DATA.trainingHeading}
                    </h2>
                  </div>
                </div>

                <p className="sp-text">
                  {data.trainingDescription || DEFAULT_DATA.trainingDescription}
                </p>

                <div className="sp-training-list">
                  {TRAINING_HIGHLIGHTS.map((item) => {
                    const IconComponent = item.icon;
                    return (
                      <div key={item.title} className="sp-training-item">
                        <div className="sp-training-item-icon">
                          <IconComponent />
                        </div>
                        <div>
                          <h4>{item.title}</h4>
                          <p>{item.text}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </Col>
          </Row>

          {/* Activities & Achievements */}
          <section className="sp-section-card sp-section-tint">
            <div className="sp-activities-banner">
              <div className="sp-activities-icon">
                <FaMedal />
              </div>
              <div>
                <span className="sp-cta-badge">Events &amp; Highlights</span>
                <h3>{data.activitiesHeading || DEFAULT_DATA.activitiesHeading}</h3>
                <p>
                  {data.activitiesDescription ||
                    DEFAULT_DATA.activitiesDescription}
                </p>
              </div>
            </div>

            {activeAchievements.length > 0 && (
              <Row className="g-4">
                {activeAchievements.map((achievement) => (
                  <Col
                    lg={6}
                    key={achievement._id || achievement.title}
                  >
                    <div className="sp-achievement-card">
                      {achievement.imageUrl && (
                        <div className="sp-achievement-thumb">
                          <img
                            src={achievement.imageUrl}
                            alt={achievement.title}
                          />
                        </div>
                      )}
                      <div className="sp-achievement-head">
                        <div className="sp-achievement-icon">
                          <FaTrophy />
                        </div>
                        {achievement.year && (
                          <span className="sp-year-pill">
                            {achievement.year}
                          </span>
                        )}
                      </div>
                      <h4>{achievement.title}</h4>
                      <p>{achievement.description}</p>
                    </div>
                  </Col>
                ))}
              </Row>
            )}
          </section>

          {/* Timings & Coordinator Split */}
          <Row className="g-4" id="sp-coordinator">
            <Col lg={5}>
              <section className="sp-timing-card">
                <div className="sp-timing-icon">
                  <FaClock />
                </div>
                <div>
                  <span>Facility Schedule</span>
                  <h3>{data.timingsHeading || DEFAULT_DATA.timingsHeading}</h3>
                  <p>{data.timings || DEFAULT_DATA.timings}</p>
                </div>
              </section>
            </Col>

            <Col lg={7}>
              <section className="sp-contact-card">
                <span className="sp-section-eyebrow">Sports Coordination</span>
                <h3>{data.coordinatorName || DEFAULT_DATA.coordinatorName}</h3>
                {data.coordinatorDesignation && (
                  <p className="sp-designation">
                    {data.coordinatorDesignation}
                  </p>
                )}

                <div className="sp-contact-details">
                  {data.coordinatorEmail && (
                    <a href={`mailto:${data.coordinatorEmail}`}>
                      <FaEnvelope />
                      <span>{data.coordinatorEmail}</span>
                    </a>
                  )}

                  {data.coordinatorPhone && (
                    <a href={`tel:${data.coordinatorPhone}`}>
                      <FaPhone />
                      <span>{data.coordinatorPhone}</span>
                    </a>
                  )}

                  <div className="sp-campus-tag">
                    <FaMapMarkerAlt />
                    <span>Institute Campus</span>
                  </div>
                </div>
              </section>
            </Col>
          </Row>

          {/* Bottom Institutional Callout */}
          <section className="sp-cta-banner">
            <div className="sp-cta-inner">
              <div>
                <span className="sp-cta-badge">Campus Athletics</span>
                <h3>Teamwork, Discipline &amp; Healthy Competition</h3>
                <p>
                  Students across all departments are encouraged to participate
                  in daily sports practice, fitness sessions, and
                  university-level tournaments to build leadership and campus
                  camaraderie.
                </p>
              </div>
              <div className="sp-cta-actions">
                <Link to="/student-welfare/gym" className="sp-cta-link is-gold">
                  Campus Gym <FaArrowRight />
                </Link>
                <Link to="/Life@IMSEC/Events" className="sp-cta-link is-outline">
                  Campus Events <FaArrowRight />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Gallery Lightbox */}
      {lightboxIndex !== null && galleryImages[lightboxIndex] && (
        <div
          className="sp-lightbox"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Sports gallery viewer"
        >
          <button
            type="button"
            className="sp-lightbox-close"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close gallery viewer"
          >
            <FaTimes />
          </button>

          {galleryImages.length > 1 && (
            <button
              type="button"
              className="sp-lightbox-nav is-prev"
              onClick={handlePrevImage}
              aria-label="Previous photo"
            >
              <FaChevronLeft />
            </button>
          )}

          <div
            className="sp-lightbox-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={galleryImages[lightboxIndex].imageUrl}
              alt={
                galleryImages[lightboxIndex].altText ||
                galleryImages[lightboxIndex].title ||
                "Sports facility"
              }
            />
            <div className="sp-lightbox-caption">
              {galleryImages[lightboxIndex].title && (
                <p>{galleryImages[lightboxIndex].title}</p>
              )}
              <span className="sp-lightbox-counter">
                {lightboxIndex + 1} / {galleryImages.length}
              </span>
            </div>
          </div>

          {galleryImages.length > 1 && (
            <button
              type="button"
              className="sp-lightbox-nav is-next"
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

export default Sports;

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaBasketballBall,
  FaCheckCircle,
  FaChess,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaDumbbell,
  FaEnvelope,
  FaExclamationCircle,
  FaFutbol,
  FaImages,
  FaMapMarkerAlt,
  FaMedal,
  FaPhone,
  FaRunning,
  FaSyncAlt,
  FaTableTennis,
  FaTimes,
  FaTrophy,
} from "react-icons/fa";

import sportsService from "../../services/sportsService";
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
      isActive: true,
    },
    {
      _id: "default-football",
      title: "Football",
      description:
        "Outdoor football ground for practice and inter-department matches.",
      category: "Outdoor",
      isActive: true,
    },
    {
      _id: "default-basketball",
      title: "Basketball",
      description:
        "Basketball court for regular practice and team recreation.",
      category: "Outdoor",
      isActive: true,
    },
    {
      _id: "default-volleyball",
      title: "Volleyball",
      description:
        "Volleyball court for practice sessions, recreation, and tournaments.",
      category: "Outdoor",
      isActive: true,
    },
    {
      _id: "default-badminton",
      title: "Badminton",
      description: "Indoor badminton courts for regular student practice.",
      category: "Indoor",
      isActive: true,
    },
    {
      _id: "default-table-tennis",
      title: "Table Tennis",
      description:
        "Indoor table tennis setup for recreational and competitive rallies.",
      category: "Indoor",
      isActive: true,
    },
    {
      _id: "default-chess",
      title: "Chess & Carrom",
      description: "Indoor mind sports and recreational games for students.",
      category: "Indoor",
      isActive: true,
    },
    {
      _id: "default-gym",
      title: "Gym & Fitness",
      description:
        "Fitness facilities supporting conditioning and healthy lifestyle habits.",
      category: "Fitness",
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
      isActive: true,
    },
    {
      _id: "default-achievement-2",
      title: "Annual Sports Activities",
      description:
        "Annual campus sports fests and inter-departmental competitions build camaraderie and athletic spirit.",
      year: "2026",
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

const getFacilityIcon = (title = "") => {
  const value = title.toLowerCase();
  if (value.includes("cricket") || value.includes("football")) return <FaFutbol />;
  if (value.includes("basketball")) return <FaBasketballBall />;
  if (value.includes("badminton") || value.includes("table tennis")) return <FaTableTennis />;
  if (value.includes("chess") || value.includes("carrom")) return <FaChess />;
  if (value.includes("gym") || value.includes("fitness")) return <FaDumbbell />;
  return <FaRunning />;
};

const Sports = () => {
  const [data, setData] = useState(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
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
    () => (data.facilities || []).filter((item) => item && item.isActive !== false),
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
    if (activeCategory === "all") {
      return activeFacilities;
    }

    return activeFacilities.filter((item) => item.category === activeCategory);
  }, [activeFacilities, activeCategory]);

  const fitnessFacilities = useMemo(
    () => activeFacilities.filter((item) => item.category === "Fitness"),
    [activeFacilities]
  );

  const activeAchievements = useMemo(
    () => (data.achievements || []).filter((item) => item && item.isActive !== false),
    [data.achievements]
  );

  const galleryImages = useMemo(
    () =>
      [...(data.images || [])]
        .filter((item) => item?.imageUrl)
        .sort((a, b) => (Number(a.order) || 1) - (Number(b.order) || 1)),
    [data.images]
  );

  const handlePrevImage = (event) => {
    event.stopPropagation();
    if (!galleryImages.length) return;
    setLightboxIndex((prev) =>
      prev <= 0 ? galleryImages.length - 1 : prev - 1
    );
  };

  const handleNextImage = (event) => {
    event.stopPropagation();
    if (!galleryImages.length) return;
    setLightboxIndex((prev) =>
      prev >= galleryImages.length - 1 ? 0 : prev + 1
    );
  };

  const renderHero = () => (
    <section className="sp-hero">
      <div className="sp-hero-content">
        <span className="sp-hero-eyebrow">Student Welfare</span>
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
                </div>
              </Col>

              <Col lg={5}>
                <div className="sp-holistic-card">
                  <div className="sp-holistic-icon">
                    <FaTrophy />
                  </div>
                  <h3>Holistic Student Development</h3>
                  <p>
                    Sports and athletic activities cultivate teamwork, mental
                    resilience, discipline, leadership, and lifelong healthy
                    habits.
                  </p>
                </div>
              </Col>
            </Row>
          </section>

          {/* Interactive Facilities Directory */}
          {activeFacilities.length > 0 && (
            <section className="sp-section-card">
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

              <Row className="g-4">
                {filteredFacilities.map((facility) => (
                  <Col
                    lg={3}
                    md={6}
                    key={facility._id || facility.title}
                  >
                    <article className="sp-facility-card">
                      <div className="sp-facility-top">
                        <div className="sp-facility-icon">
                          {getFacilityIcon(facility.title)}
                        </div>
                        {facility.category && (
                          <span className="sp-cat-badge">
                            {facility.category}
                          </span>
                        )}
                      </div>
                      <h3>{facility.title}</h3>
                      <p>{facility.description}</p>
                    </article>
                  </Col>
                ))}
              </Row>
            </section>
          )}

          {/* Gallery Showcase */}
          {galleryImages.length > 0 && (
            <section className="sp-section-card sp-section-tint">
              <div className="sp-section-head">
                <span className="sp-section-eyebrow">Sports Gallery</span>
                <h2>Athletics, Courts &amp; Grounds</h2>
                <p>
                  Click any photograph to view a larger glimpse of our campus
                  sports and fitness facilities.
                </p>
              </div>

              <Row className="g-4">
                {galleryImages.map((image, index) => (
                  <Col
                    lg={3}
                    md={6}
                    key={image._id || image.imageUrl}
                  >
                    <button
                      type="button"
                      className="sp-gallery-card"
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
                          <FaImages /> View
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
              <section className="sp-section-card sp-card-full">
                <div className="sp-split-icon">
                  <FaDumbbell />
                </div>
                <span className="sp-section-eyebrow">
                  Fitness &amp; Recreation
                </span>
                <h2>{data.fitnessHeading || DEFAULT_DATA.fitnessHeading}</h2>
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
              </section>
            </Col>

            <Col lg={6}>
              <section className="sp-section-card sp-card-full">
                <div className="sp-split-icon">
                  <FaRunning />
                </div>
                <span className="sp-section-eyebrow">Training Programs</span>
                <h2>{data.trainingHeading || DEFAULT_DATA.trainingHeading}</h2>
                <p className="sp-text">
                  {data.trainingDescription || DEFAULT_DATA.trainingDescription}
                </p>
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
          <Row className="g-4">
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
            <span className="sp-cta-badge">Campus Athletics</span>
            <h3>Teamwork, Discipline &amp; Healthy Competition</h3>
            <p>
              Students across all departments are encouraged to participate in
              daily sports practice, fitness sessions, and university-level
              tournaments to build leadership and campus camaraderie.
            </p>
          </section>
        </div>
      </div>

      {/* Gallery Lightbox */}
      {lightboxIndex !== null && galleryImages[lightboxIndex] && (
        <div
          className="sp-lightbox"
          onClick={() => setLightboxIndex(null)}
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
            {galleryImages[lightboxIndex].title && (
              <p>{galleryImages[lightboxIndex].title}</p>
            )}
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

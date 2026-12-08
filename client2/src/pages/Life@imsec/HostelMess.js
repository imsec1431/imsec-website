import React, { useCallback, useEffect, useState } from "react";
import { Accordion, Col, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBed,
  FaBolt,
  FaBuilding,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaExclamationCircle,
  FaFirstAid,
  FaImages,
  FaLaptopHouse,
  FaLeaf,
  FaShieldAlt,
  FaSyncAlt,
  FaTimes,
  FaTint,
  FaTshirt,
  FaTv,
  FaUsers,
  FaUtensils,
  FaWifi,
} from "react-icons/fa";

import { getHostelMess } from "../../services/hostelMessService";
import "./HostelMess.css";

const DEFAULT_DATA = {
  hero: {
    title: "Hostel & Mess",
    subtitle:
      "Safe, comfortable, and well-supervised on-campus accommodation for boys and girls with nutritious dining, high-speed Wi-Fi, and modern student amenities at IMSEC.",
    breadcrumb: "Home / Life @ IMSEC / Hostel & Mess",
  },

  about: {
    tag: "Life @ IMSEC",
    title: "Comfortable",
    highlight: "Hostel Living",
    description1:
      "IMS Engineering College provides separate hostel facilities for boys and girls with modern infrastructure, comfortable rooms, high-speed Wi-Fi, recreation facilities, hygienic dining, and 24×7 security.",
    description2:
      "Our hostels create a safe, healthy, and student-friendly residential environment that supports academic focus as well as personal development.",
    image: {
      url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80",
    },
  },

  boysHostels: [
    {
      name: "Boys Hostel - A Block",
      image: {
        url: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200&q=80",
      },
      capacity: "300 Students",
      description:
        "Well-furnished hostel with spacious rooms, Wi-Fi connectivity, reading rooms, indoor games, and 24×7 security.",
      facilities: [
        "High-Speed Wi-Fi",
        "RO Drinking Water",
        "Laundry Service",
        "24×7 Security",
      ],
    },
    {
      name: "Boys Hostel - B Block",
      image: {
        url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80",
      },
      capacity: "250 Students",
      description:
        "Comfortable accommodation with modern amenities and dedicated wardens for student support.",
      facilities: [
        "Power Backup",
        "Indoor Games",
        "Medical Facility",
        "Common Room",
      ],
    },
  ],

  girlsHostels: [
    {
      name: "Girls Hostel",
      image: {
        url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200&q=80",
      },
      capacity: "350 Students",
      description:
        "Secure hostel with biometric access, CCTV surveillance, recreation area, dedicated lady wardens, and hygienic dining.",
      facilities: ["CCTV Surveillance", "High-Speed Wi-Fi", "Lady Wardens"],
    },
  ],

  mess: {
    tag: "Mess & Dining",
    title: "Healthy &",
    highlight: "Hygienic Food",
    description:
      "The college mess serves fresh, nutritious, and hygienically prepared meals under the supervision of experienced dining staff.",
    image: {
      url: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=1200&q=80",
    },
    items: [
      {
        icon: "utensils",
        title: "Nutritious Meals",
        description: "Fresh and balanced meals served daily to residents.",
      },
      {
        icon: "water",
        title: "RO Drinking Water",
        description: "Safe and purified drinking water across blocks.",
      },
      {
        icon: "dining",
        title: "Spacious Dining Hall",
        description:
          "Students enjoy meals in a bright and clean dining environment.",
      },
      {
        icon: "hygiene",
        title: "Clean & Hygienic Kitchen",
        description:
          "Kitchen operations follow regular cleanliness and hygiene checks.",
      },
    ],
  },

  facilities: [
    {
      icon: "wifi",
      title: "High-Speed Wi-Fi",
      description: "Reliable campus internet connectivity for study and research.",
    },
    {
      icon: "bed",
      title: "Furnished Rooms",
      description: "Comfortable rooms with beds, study desks, and storage.",
    },
    {
      icon: "security",
      title: "24×7 Security",
      description:
        "Supervised residential campus with round-the-clock security guards.",
    },
    {
      icon: "water",
      title: "RO Drinking Water",
      description: "Purified drinking water dispensers on hostel floors.",
    },
    {
      icon: "tv",
      title: "Common Room",
      description: "Shared recreation and relaxation lounge for residents.",
    },
    {
      icon: "food",
      title: "Dining Hall",
      description: "Dedicated hygienic mess facility with scheduled meals.",
    },
    {
      icon: "users",
      title: "Indoor Games",
      description: "Indoor recreational activities for balanced campus life.",
    },
    {
      icon: "study",
      title: "Study Room",
      description: "Quiet, well-lit study zones for focused exam preparation.",
    },
  ],

  gallery: [
    {
      url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80",
    },
    {
      url: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200&q=80",
    },
    {
      url: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=1200&q=80",
    },
    {
      url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200&q=80",
    },
    {
      url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80",
    },
    {
      url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80",
    },
  ],

  rules: [
    "Students must carry their Hostel Identity Card at all times.",
    "Maintain cleanliness and hygiene inside rooms and corridors.",
    "Ragging in any form is strictly prohibited on campus.",
    "Visitors are permitted only during officially designated hours.",
    "Silence must be maintained during evening and night study hours.",
    "Any willful damage to hostel property will be chargeable.",
  ],

  statistics: [
    {
      value: "1000+",
      label: "Hostel Capacity",
      icon: "users",
    },
    {
      value: "2",
      label: "Separate Hostels",
      icon: "building",
    },
    {
      value: "24×7",
      label: "Campus Security",
      icon: "security",
    },
    {
      value: "4",
      label: "Fresh Meals Daily",
      icon: "food",
    },
  ],

  faqs: [
    {
      question: "Are hostel rooms furnished?",
      answer:
        "Yes, rooms are furnished with beds, study tables, chairs, wardrobes, and essential residential fittings.",
    },
    {
      question: "Is Wi-Fi available in the hostel?",
      answer:
        "Yes, high-speed Wi-Fi connectivity is available throughout the hostel premises for academic work.",
    },
    {
      question: "Are separate hostels available for boys and girls?",
      answer:
        "Yes, the institute provides separate residential blocks with dedicated wardens and 24×7 security.",
    },
  ],

  cta: {
    title: "Experience Comfortable Hostel Life",
    description:
      "Enjoy a safe, secure, and comfortable residential experience with modern facilities and nutritious meals at IMS Engineering College.",
  },
};

const normalizeData = (apiData = {}) => {
  const normalized = {
    ...DEFAULT_DATA,
    ...apiData,
    hero: {
      ...DEFAULT_DATA.hero,
      ...(apiData.hero || {}),
    },
    about: {
      ...DEFAULT_DATA.about,
      ...(apiData.about || {}),
    },
    mess: {
      ...DEFAULT_DATA.mess,
      ...(apiData.mess || {}),
    },
    cta: {
      ...DEFAULT_DATA.cta,
      ...(apiData.cta || {}),
    },
  };

  if (!normalized.about.image || !normalized.about.image.url) {
    normalized.about.image = DEFAULT_DATA.about.image;
  }

  if (!Array.isArray(apiData.boysHostels)) {
    normalized.boysHostels = DEFAULT_DATA.boysHostels;
  } else {
    normalized.boysHostels = apiData.boysHostels.map((hostel) => ({
      ...hostel,
      name: hostel.name || hostel.title || "",
      image: hostel.image || { url: "" },
      facilities: Array.isArray(hostel.facilities) ? hostel.facilities : [],
    }));
  }

  if (!Array.isArray(apiData.girlsHostels)) {
    normalized.girlsHostels = DEFAULT_DATA.girlsHostels;
  } else {
    normalized.girlsHostels = apiData.girlsHostels.map((hostel) => ({
      ...hostel,
      name: hostel.name || hostel.title || "",
      image: hostel.image || { url: "" },
      facilities: Array.isArray(hostel.facilities) ? hostel.facilities : [],
    }));
  }

  if (!normalized.mess.description && normalized.mess.paragraph) {
    normalized.mess.description = normalized.mess.paragraph;
  }

  if (!Array.isArray(normalized.mess.items)) {
    normalized.mess.items = DEFAULT_DATA.mess.items;
  }

  if (!Array.isArray(apiData.facilities)) {
    normalized.facilities = DEFAULT_DATA.facilities;
  } else {
    normalized.facilities = apiData.facilities.map((facility) =>
      typeof facility === "string"
        ? { icon: "", title: facility, description: "" }
        : facility
    );
  }

  if (!Array.isArray(apiData.gallery)) {
    normalized.gallery = DEFAULT_DATA.gallery;
  }

  if (!Array.isArray(apiData.rules)) {
    normalized.rules = DEFAULT_DATA.rules;
  }

  if (!Array.isArray(apiData.statistics)) {
    normalized.statistics = DEFAULT_DATA.statistics;
  }

  if (!Array.isArray(apiData.faqs)) {
    normalized.faqs = DEFAULT_DATA.faqs;
  }

  return normalized;
};

const getImageUrl = (image) => {
  if (!image) {
    return "";
  }

  if (typeof image === "string") {
    return image.trim();
  }

  return (image.url || "").trim();
};

const getFacilityIcon = (icon) => {
  const value = String(icon || "").toLowerCase();
  if (value.includes("wifi")) return <FaWifi />;
  if (value.includes("security") || value.includes("shield")) return <FaShieldAlt />;
  if (value.includes("water") || value.includes("tint") || value.includes("ro")) return <FaTint />;
  if (value.includes("bed") || value.includes("room")) return <FaBed />;
  if (value.includes("tv") || value.includes("common")) return <FaTv />;
  if (value.includes("food") || value.includes("dining")) return <FaUtensils />;
  if (value.includes("user") || value.includes("game")) return <FaUsers />;
  if (value.includes("study") || value.includes("laptop")) return <FaLaptopHouse />;
  if (value.includes("power") || value.includes("bolt")) return <FaBolt />;
  if (value.includes("shirt") || value.includes("laundry")) return <FaTshirt />;
  if (value.includes("medical") || value.includes("first")) return <FaFirstAid />;
  if (value.includes("build")) return <FaBuilding />;
  return <FaBed />;
};

const getMessIcon = (icon, index) => {
  const value = String(icon || "").toLowerCase();
  if (value.includes("water") || value.includes("tint") || value.includes("ro")) return <FaTint />;
  if (value.includes("leaf") || value.includes("healthy")) return <FaLeaf />;
  if (value.includes("clock") || value.includes("time")) return <FaClock />;
  if (value.includes("dining") || value.includes("food") || value.includes("utensils")) return <FaUtensils />;

  const icons = [<FaUtensils />, <FaTint />, <FaTv />, <FaLeaf />];
  return icons[index % icons.length];
};

const HostelMess = () => {
  const [data, setData] = useState(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeWing, setActiveWing] = useState("all");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const loadHostelMess = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getHostelMess();
      if (response?.success && response?.data) {
        setData(normalizeData(response.data));
      } else {
        setData(DEFAULT_DATA);
      }
    } catch (err) {
      console.error("Hostel & Mess API Error:", err);
      setData(DEFAULT_DATA);
      setError(
        "Unable to sync live Hostel & Mess data right now. Showing standard residential details."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHostelMess();
  }, [loadHostelMess]);

  const galleryUrls = (data.gallery || [])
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

  const boysHostels = data.boysHostels || [];
  const girlsHostels = data.girlsHostels || [];

  const renderHero = () => {
    const primaryStat = data.statistics?.[0] || {
      value: "1000+",
      label: "Capacity",
    };

    return (
      <section className="hm-hero">
        <div className="hm-hero-grid">
          <div className="hm-hero-content">
            <span className="hm-hero-eyebrow">Life @ IMSEC</span>
            <h1>{data.hero?.title || "Hostel & Mess"}</h1>
            <p>{data.hero?.subtitle || DEFAULT_DATA.hero.subtitle}</p>

            <div className="hm-hero-actions">
              <button
                type="button"
                className="hm-hero-btn hm-hero-btn-primary"
                onClick={() => scrollToSection("hm-hostels")}
              >
                <FaBed /> Hostel Blocks
              </button>
              <button
                type="button"
                className="hm-hero-btn hm-hero-btn-outline"
                onClick={() => scrollToSection("hm-mess")}
              >
                <FaUtensils /> Mess &amp; Dining
              </button>
              <button
                type="button"
                className="hm-hero-btn hm-hero-btn-outline"
                onClick={() => scrollToSection("hm-rules-faq")}
              >
                <FaShieldAlt /> Rules &amp; FAQ
              </button>
            </div>
          </div>

          <aside className="hm-hero-panel" aria-label="Residential Snapshot">
            <div className="hm-hero-panel-head">
              <span>Residential Snapshot</span>
              <span className="hm-hero-panel-pill">Campus Living</span>
            </div>

            <div className="hm-hero-panel-stats">
              <div className="hm-panel-stat">
                <strong>{primaryStat.value}</strong>
                <span>{primaryStat.label}</span>
              </div>
              <div className="hm-panel-stat">
                <strong>{boysHostels.length + girlsHostels.length}</strong>
                <span>Hostel Blocks</span>
              </div>
              <div className="hm-panel-stat">
                <strong>{data.facilities?.length || 0}</strong>
                <span>Core Amenities</span>
              </div>
            </div>

            <p className="hm-hero-panel-note">
              Safe, supervised boys and girls hostel blocks with high-speed
              Wi-Fi, hygienic dining, RO drinking water, and 24×7 campus
              security.
            </p>
          </aside>
        </div>
      </section>
    );
  };

  if (loading) {
    return (
      <div className="hostel-mess-page">
        {renderHero()}

        <div className="hm-status">
          <Spinner animation="border" className="hm-spinner" />
          <h2>Loading Hostel &amp; Mess</h2>
          <p>
            Please wait while we load residential blocks, dining facilities, and
            hostel amenities.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="hostel-mess-page">
      {renderHero()}

      <div className="hm-content">
        <div className="hm-container">
          {error && (
            <div className="hm-error-banner" role="alert">
              <div className="hm-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="hm-retry-btn"
                onClick={loadHostelMess}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* About Living Card */}
          <section className="hm-section-card">
            <Row className="align-items-center g-4">
              <Col lg={5}>
                {getImageUrl(data.about?.image) ? (
                  <div className="hm-media-frame">
                    <img
                      src={getImageUrl(data.about.image)}
                      alt="IMSEC Hostel Living"
                    />
                    <div className="hm-media-badge">
                      <strong>IMSEC Campus</strong>
                      <span>Residential Living</span>
                    </div>
                  </div>
                ) : (
                  <div className="hm-media-placeholder">
                    <FaBed />
                    <span>IMSEC Residential Hostels</span>
                  </div>
                )}
              </Col>

              <Col lg={7}>
                <span className="hm-section-eyebrow">
                  {data.about?.tag || "Life @ IMSEC"}
                </span>
                <h2>
                  {data.about?.title || "Comfortable"}{" "}
                  <span>{data.about?.highlight || "Hostel Living"}</span>
                </h2>
                {data.about?.description1 && (
                  <p className="hm-text">{data.about.description1}</p>
                )}
                {data.about?.description2 && (
                  <p className="hm-text">{data.about.description2}</p>
                )}

                <div className="hm-intro-chips">
                  <span>
                    <FaCheckCircle /> Furnished Rooms
                  </span>
                  <span>
                    <FaCheckCircle /> High-Speed Wi-Fi
                  </span>
                  <span>
                    <FaCheckCircle /> Dedicated Wardens
                  </span>
                  <span>
                    <FaCheckCircle /> Hygienic Dining
                  </span>
                </div>
              </Col>
            </Row>
          </section>

          {/* Statistics Strip */}
          {data.statistics?.length > 0 && (
            <section className="hm-stats-strip">
              <Row className="g-3">
                {data.statistics.map((stat, index) => (
                  <Col lg={3} md={6} key={stat._id || index}>
                    <div className="hm-stat-card">
                      <div className="hm-stat-icon">
                        {getFacilityIcon(stat.icon)}
                      </div>
                      <strong>{stat.value}</strong>
                      <span>{stat.label}</span>
                    </div>
                  </Col>
                ))}
              </Row>
            </section>
          )}

          {/* Boys & Girls Hostels Showcase */}
          <section id="hm-hostels" className="hm-section-card">
            <div className="hm-board-head">
              <div>
                <span className="hm-section-eyebrow">
                  Residential Accommodation
                </span>
                <h2>
                  Boys &amp; Girls <span>Hostel Blocks</span>
                </h2>
                <p>
                  Separate residential wings equipped with furnishings,
                  high-speed internet, security, and dedicated hostel wardens.
                </p>
              </div>

              <div
                className="hm-wing-pills"
                role="tablist"
                aria-label="Hostel wing filter"
              >
                <button
                  type="button"
                  className={`hm-wing-pill ${
                    activeWing === "all" ? "is-active" : ""
                  }`}
                  onClick={() => setActiveWing("all")}
                >
                  All Hostels
                </button>
                <button
                  type="button"
                  className={`hm-wing-pill ${
                    activeWing === "boys" ? "is-active" : ""
                  }`}
                  onClick={() => setActiveWing("boys")}
                >
                  Boys ({boysHostels.length})
                </button>
                <button
                  type="button"
                  className={`hm-wing-pill ${
                    activeWing === "girls" ? "is-active" : ""
                  }`}
                  onClick={() => setActiveWing("girls")}
                >
                  Girls ({girlsHostels.length})
                </button>
              </div>
            </div>

            {(activeWing === "all" || activeWing === "boys") &&
              boysHostels.length > 0 && (
                <div className="hm-wing-group">
                  <h3 className="hm-wing-heading">Boys Hostels</h3>
                  <Row className="g-4">
                    {boysHostels.map((hostel, index) => (
                      <Col lg={6} key={hostel._id || `boys-${index}`}>
                        <article className="hm-hostel-card">
                          <div className="hm-hostel-media">
                            {getImageUrl(hostel.image) ? (
                              <img
                                src={getImageUrl(hostel.image)}
                                alt={hostel.name || "Boys Hostel"}
                              />
                            ) : (
                              <div className="hm-media-placeholder">
                                <FaBed />
                              </div>
                            )}
                            <span className="hm-hostel-index">
                              #{String(index + 1).padStart(2, "0")}
                            </span>
                            {hostel.capacity && (
                              <span className="hm-capacity-badge">
                                <FaUsers /> {hostel.capacity}
                              </span>
                            )}
                          </div>

                          <div className="hm-hostel-body">
                            <h4>{hostel.name}</h4>
                            <p>{hostel.description}</p>

                            {(hostel.facilities || []).length > 0 && (
                              <div className="hm-hostel-tags">
                                {hostel.facilities.map((fac, facIdx) => (
                                  <span key={facIdx}>
                                    <FaCheckCircle /> {fac}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </article>
                      </Col>
                    ))}
                  </Row>
                </div>
              )}

            {(activeWing === "all" || activeWing === "girls") &&
              girlsHostels.length > 0 && (
                <div className="hm-wing-group">
                  <h3 className="hm-wing-heading">Girls Hostels</h3>
                  <Row className="g-4">
                    {girlsHostels.map((hostel, index) => (
                      <Col
                        lg={girlsHostels.length === 1 ? 12 : 6}
                        key={hostel._id || `girls-${index}`}
                      >
                        <article className="hm-hostel-card">
                          <div className="hm-hostel-media">
                            {getImageUrl(hostel.image) ? (
                              <img
                                src={getImageUrl(hostel.image)}
                                alt={hostel.name || "Girls Hostel"}
                              />
                            ) : (
                              <div className="hm-media-placeholder">
                                <FaShieldAlt />
                              </div>
                            )}
                            <span className="hm-hostel-index">
                              #{String(index + 1).padStart(2, "0")}
                            </span>
                            {hostel.capacity && (
                              <span className="hm-capacity-badge">
                                <FaUsers /> {hostel.capacity}
                              </span>
                            )}
                          </div>

                          <div className="hm-hostel-body">
                            <h4>{hostel.name}</h4>
                            <p>{hostel.description}</p>

                            {(hostel.facilities || []).length > 0 && (
                              <div className="hm-hostel-tags">
                                {hostel.facilities.map((fac, facIdx) => (
                                  <span key={facIdx}>
                                    <FaShieldAlt /> {fac}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </article>
                      </Col>
                    ))}
                  </Row>
                </div>
              )}
          </section>

          {/* Mess & Dining Card */}
          <section id="hm-mess" className="hm-section-card hm-section-tint">
            <Row className="align-items-center g-4">
              <Col lg={5}>
                {getImageUrl(data.mess?.image) ? (
                  <div className="hm-media-frame">
                    <img
                      src={getImageUrl(data.mess.image)}
                      alt="IMSEC Hostel Mess"
                    />
                    <div className="hm-media-badge">
                      <strong>Hygienic Mess</strong>
                      <span>4 Fresh Meals Daily</span>
                    </div>
                  </div>
                ) : (
                  <div className="hm-media-placeholder">
                    <FaUtensils />
                    <span>IMSEC Dining Hall</span>
                  </div>
                )}
              </Col>

              <Col lg={7}>
                <span className="hm-section-eyebrow">
                  {data.mess?.tag || "Mess & Dining"}
                </span>
                <h2>
                  {data.mess?.title || "Healthy &"}{" "}
                  <span>{data.mess?.highlight || "Hygienic Food"}</span>
                </h2>
                <p className="hm-text">{data.mess?.description}</p>

                <Row className="g-3">
                  {(data.mess?.items || []).map((item, index) => {
                    const isString = typeof item === "string";
                    return (
                      <Col sm={6} key={item._id || index}>
                        <div className="hm-mess-item">
                          <div className="hm-mess-icon">
                            {getMessIcon(isString ? "" : item.icon, index)}
                          </div>
                          <div>
                            <strong>{isString ? item : item.title}</strong>
                            {!isString && item.description && (
                              <p>{item.description}</p>
                            )}
                          </div>
                        </div>
                      </Col>
                    );
                  })}
                </Row>
              </Col>
            </Row>
          </section>

          {/* Facilities Grid */}
          {data.facilities?.length > 0 && (
            <section className="hm-section-card">
              <div className="hm-section-head">
                <span className="hm-section-eyebrow">Hostel Facilities</span>
                <h2>
                  Everything You Need <span>Under One Roof</span>
                </h2>
                <p>
                  Modern residential amenities supporting health, comfort,
                  recreation, and uninterrupted study.
                </p>
              </div>

              <Row className="g-4">
                {data.facilities.map((item, index) => {
                  const title = typeof item === "string" ? item : item.title;
                  const description =
                    typeof item === "string" ? "" : item.description;
                  const icon = typeof item === "string" ? "" : item.icon;

                  return (
                    <Col lg={3} md={6} key={item._id || index}>
                      <div className="hm-facility-card">
                        <div className="hm-facility-icon">
                          {getFacilityIcon(icon)}
                        </div>
                        <h5>{title}</h5>
                        {description && <p>{description}</p>}
                      </div>
                    </Col>
                  );
                })}
              </Row>
            </section>
          )}

          {/* Gallery Grid */}
          {galleryUrls.length > 0 && (
            <section className="hm-section-card hm-section-tint">
              <div className="hm-section-head">
                <span className="hm-section-eyebrow">Gallery</span>
                <h2>
                  Hostel &amp; <span>Mess Gallery</span>
                </h2>
                <p>
                  Click any photo to view a larger glimpse of residential rooms
                  and dining spaces.
                </p>
              </div>

              <Row className="g-4">
                {galleryUrls.map((url, index) => (
                  <Col lg={4} md={6} key={`gallery-${index}`}>
                    <button
                      type="button"
                      className="hm-gallery-card"
                      onClick={() => setLightboxIndex(index)}
                      aria-label={`View hostel photo ${index + 1}`}
                    >
                      <img src={url} alt={`Hostel Gallery ${index + 1}`} />
                      <span className="hm-gallery-index">
                        #{String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="hm-gallery-overlay">
                        <span>
                          <FaImages /> View Photo
                        </span>
                      </div>
                    </button>
                  </Col>
                ))}
              </Row>
            </section>
          )}

          {/* Rules & FAQ Split */}
          <Row id="hm-rules-faq" className="g-4">
            <Col lg={6}>
              <section className="hm-section-card hm-card-full">
                <span className="hm-section-eyebrow">Hostel Rules</span>
                <h2>
                  Rules &amp; <span>Regulations</span>
                </h2>
                <p className="hm-text">
                  Residents are expected to adhere to institutional rules for
                  shared safety, discipline, and mutual respect.
                </p>

                <div className="hm-rules-list">
                  {(data.rules || []).map((rule, index) => (
                    <div className="hm-rule-item" key={index}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <p>{rule}</p>
                    </div>
                  ))}
                </div>
              </section>
            </Col>

            <Col lg={6}>
              <section className="hm-section-card hm-card-full">
                <span className="hm-section-eyebrow">FAQ</span>
                <h2>
                  Frequently Asked <span>Questions</span>
                </h2>
                <p className="hm-text">
                  Common questions from students and parents regarding hostel
                  accommodation and amenities.
                </p>

                <Accordion flush className="hm-faq-accordion">
                  {(data.faqs || []).map((faq, index) => (
                    <Accordion.Item
                      eventKey={String(index)}
                      key={faq._id || index}
                    >
                      <Accordion.Header>{faq.question}</Accordion.Header>
                      <Accordion.Body>{faq.answer}</Accordion.Body>
                    </Accordion.Item>
                  ))}
                </Accordion>
              </section>
            </Col>
          </Row>

          {/* Bottom Institutional Callout + Cross-Links */}
          <section className="hm-cta-banner">
            <div className="hm-cta-content">
              <span className="hm-cta-badge">Life @ IMSEC</span>
              <h3>{data.cta?.title || DEFAULT_DATA.cta.title}</h3>
              <p>{data.cta?.description || DEFAULT_DATA.cta.description}</p>
            </div>

            <div className="hm-cta-links">
              <Link to="/Life@IMSEC/cafeteria" className="hm-cta-btn">
                Campus Cafeteria <FaArrowRight />
              </Link>
              <Link
                to="/Life@IMSEC/students-clubs"
                className="hm-cta-btn hm-cta-btn-ghost"
              >
                Student Clubs <FaArrowRight />
              </Link>
              <Link
                to="/Life@IMSEC/Auditorium"
                className="hm-cta-btn hm-cta-btn-ghost"
              >
                Auditorium <FaArrowRight />
              </Link>
            </div>
          </section>
        </div>
      </div>

      {/* Gallery Lightbox */}
      {lightboxIndex !== null && galleryUrls[lightboxIndex] && (
        <div
          className="hm-lightbox"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Hostel and Mess photo gallery viewer"
        >
          <button
            type="button"
            className="hm-lightbox-close"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close gallery viewer"
          >
            <FaTimes />
          </button>

          {galleryUrls.length > 1 && (
            <button
              type="button"
              className="hm-lightbox-nav is-prev"
              onClick={handlePrevImage}
              aria-label="Previous photo"
            >
              <FaChevronLeft />
            </button>
          )}

          <div
            className="hm-lightbox-stage"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={galleryUrls[lightboxIndex]}
              alt={`Hostel gallery view ${lightboxIndex + 1}`}
            />
            <div className="hm-lightbox-caption">
              <span>IMSEC Hostel &amp; Mess</span>
              <strong>
                {lightboxIndex + 1} / {galleryUrls.length}
              </strong>
            </div>
          </div>

          {galleryUrls.length > 1 && (
            <button
              type="button"
              className="hm-lightbox-nav is-next"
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

export default HostelMess;

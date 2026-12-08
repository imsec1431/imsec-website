import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaBook,
  FaBookOpen,
  FaBriefcase,
  FaCheck,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaDatabase,
  FaEnvelope,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaGlobe,
  FaGraduationCap,
  FaImages,
  FaLaptop,
  FaNewspaper,
  FaPhoneAlt,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaUniversity,
  FaUserTie,
} from "react-icons/fa";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { getLibraryStatistics } from "../../services/libraryStatisticPublicService";
import { getLibraryGallery } from "../../services/libraryGalleryPublicService";
import { getLibraryGuidelines } from "../../services/libraryGuidelinePublicService";
import { getLibraryTiming } from "../../services/libraryTimingPublicService";
import { getLibrarianProfile } from "../../services/librarianProfilePublicService";
import "./Library.css";

const LIBRARY_FEATURES = [
  {
    id: 1,
    title: "Extensive Collection",
    desc: "Rich collection of engineering, management, science, and humanities textbooks.",
    icon: FaBook,
  },
  {
    id: 2,
    title: "Reference Section",
    desc: "Dedicated reference books, encyclopedias, handbooks, and standard manuals.",
    icon: FaBookOpen,
  },
  {
    id: 3,
    title: "Reading Hall",
    desc: "Spacious, well-lit, and quiet study space designed for focused learning.",
    icon: FaUniversity,
  },
  {
    id: 4,
    title: "Journals & Magazines",
    desc: "Curated print periodicals, national journals, magazines, and daily newspapers.",
    icon: FaNewspaper,
  },
];

const FACILITY_CATEGORIES = ["All", "Print & Reference", "Digital & Study"];

const LIBRARY_FACILITIES = [
  {
    id: 1,
    category: "Print & Reference",
    icon: FaBook,
    title: "Book Collection",
    desc: "Extensive collection covering engineering, computer applications, management, and core sciences.",
  },
  {
    id: 2,
    category: "Print & Reference",
    icon: FaBookOpen,
    title: "Reference Section",
    desc: "Comprehensive reference volumes, encyclopedias, competitive exam guides, dictionaries, and handbooks.",
  },
  {
    id: 3,
    category: "Print & Reference",
    icon: FaNewspaper,
    title: "Journals & Magazines",
    desc: "National and technical journals, magazines, and newspapers supporting academic enrichment.",
  },
  {
    id: 4,
    category: "Digital & Study",
    icon: FaUniversity,
    title: "Reading Hall",
    desc: "Comfortable and quiet reading spaces with dedicated seating for focused individual study.",
  },
  {
    id: 5,
    category: "Digital & Study",
    icon: FaGraduationCap,
    title: "Book Bank",
    desc: "Semester book bank facility providing core curriculum textbooks to eligible students.",
  },
  {
    id: 6,
    category: "Digital & Study",
    icon: FaLaptop,
    title: "Digital & Internet Access",
    desc: "Internet-enabled workstations supporting online academic resources, research portals, and e-learning.",
  },
];

const DIGITAL_PORTALS = [
  {
    code: "NDLI",
    title: "National Digital Library of India",
    desc: "Ministry of Education virtual repository offering textbooks, theses, articles, and video lectures across disciplines.",
    url: "https://ndl.iitkgp.ac.in/",
    icon: FaGlobe,
  },
  {
    code: "DELNET",
    title: "Developing Library Network",
    desc: "Inter-library resource sharing network providing access to union catalogues, e-journals, and full-text articles.",
    url: "https://delnet.in/",
    icon: FaDatabase,
  },
  {
    code: "NPTEL",
    title: "NPTEL Video Courseware",
    desc: "Peer-reviewed engineering and science lecture series developed by IITs and IISc for conceptual mastery.",
    url: "https://nptel.ac.in/",
    icon: FaLaptop,
  },
  {
    code: "SWAYAM",
    title: "SWAYAM Learning Portal",
    desc: "National MOOC platform enabling interactive online courses, credit-aligned study modules, and certification.",
    url: "https://swayam.gov.in/",
    icon: FaGraduationCap,
  },
];

const getStatIcon = (title = "") => {
  const lower = String(title).toLowerCase();
  if (lower.includes("journal") || lower.includes("magazine")) {
    return FaNewspaper;
  }
  if (lower.includes("digital") || lower.includes("e-")) {
    return FaLaptop;
  }
  if (lower.includes("seat") || lower.includes("hall")) {
    return FaUniversity;
  }
  if (lower.includes("reference") || lower.includes("title")) {
    return FaBookOpen;
  }
  return FaBook;
};

const extractActiveList = (settledResult) => {
  if (settledResult?.status !== "fulfilled") {
    return [];
  }

  const raw = settledResult.value?.data?.data;
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.filter((item) => item && item.active !== false);
};

const Library = () => {
  const [statistics, setStatistics] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [guidelines, setGuidelines] = useState([]);
  const [timings, setTimings] = useState(null);
  const [librarian, setLibrarian] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [facilityFilter, setFacilityFilter] = useState("All");
  const [guidelineSearch, setGuidelineSearch] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const fetchLibraryData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        statisticsRes,
        galleryRes,
        guidelineRes,
        timingRes,
        librarianRes,
      ] = await Promise.allSettled([
        getLibraryStatistics(),
        getLibraryGallery(),
        getLibraryGuidelines(),
        getLibraryTiming(),
        getLibrarianProfile(),
      ]);

      setStatistics(extractActiveList(statisticsRes));
      setGallery(extractActiveList(galleryRes));
      setGuidelines(extractActiveList(guidelineRes));

      if (
        timingRes.status === "fulfilled" &&
        timingRes.value?.data?.success &&
        timingRes.value?.data?.data
      ) {
        setTimings(timingRes.value.data.data);
      } else {
        setTimings(null);
      }

      if (
        librarianRes.status === "fulfilled" &&
        librarianRes.value?.data?.data
      ) {
        setLibrarian(librarianRes.value.data.data);
      } else {
        setLibrarian(null);
      }

      const allFailed = [
        statisticsRes,
        galleryRes,
        guidelineRes,
        timingRes,
        librarianRes,
      ].every((res) => res.status === "rejected");

      if (allFailed) {
        setError(
          "Unable to connect to live library services right now. Showing general library overview."
        );
      }
    } catch (err) {
      setError("Unable to load library information. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLibraryData();
  }, [fetchLibraryData]);

  useEffect(() => {
    if (lightboxIndex === null || gallery.length === 0) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      } else if (event.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev + 1) % gallery.length
        );
      } else if (event.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + gallery.length) % gallery.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, gallery.length]);

  const filteredFacilities = useMemo(() => {
    if (facilityFilter === "All") return LIBRARY_FACILITIES;
    return LIBRARY_FACILITIES.filter(
      (item) => item.category === facilityFilter
    );
  }, [facilityFilter]);

  const filteredGuidelines = useMemo(() => {
    const query = guidelineSearch.trim().toLowerCase();
    if (!query) return guidelines;
    return guidelines.filter((item) =>
      String(item.guideline || "")
        .toLowerCase()
        .includes(query)
    );
  }, [guidelines, guidelineSearch]);

  const activeLightboxItem =
    lightboxIndex !== null && gallery[lightboxIndex]
      ? gallery[lightboxIndex]
      : null;

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="library-hero">
      <div className="library-hero-grid">
        <div className="library-hero-content">
          <span className="library-hero-eyebrow">Academic Knowledge Hub</span>
          <h1>
            Central <span>Library</span>
          </h1>
          <p>
            The Central Library is the academic knowledge hub of IMS Engineering
            College, providing students and faculty with extensive collections
            of books, journals, reference materials, digital portals, and a
            focused learning environment.
          </p>

          <div className="library-hero-meta">
            <span>
              <FaBookOpen />
              <strong>{LIBRARY_FACILITIES.length}</strong> Core Services
            </span>
            <span>
              <FaGlobe />
              <strong>{DIGITAL_PORTALS.length}</strong> E-Portals
            </span>
            <span>
              <FaUniversity /> Reading Hall &amp; Book Bank
            </span>
            {gallery.length > 0 && (
              <span>
                <FaImages />
                <strong>{gallery.length}</strong> Gallery Views
              </span>
            )}
          </div>

          <div className="library-hero-actions">
            <button
              type="button"
              className="library-hero-btn is-primary"
              onClick={() => scrollToSection("library-facilities")}
            >
              Facilities &amp; Services <FaArrowRight />
            </button>
            <button
              type="button"
              className="library-hero-btn is-secondary"
              onClick={() => scrollToSection("library-digital-portals")}
            >
              <FaLaptop /> E-Resources
            </button>
            <button
              type="button"
              className="library-hero-btn is-secondary"
              onClick={() => scrollToSection("library-rules-timings")}
            >
              <FaClock /> Timings &amp; Rules
            </button>
          </div>
        </div>

        <aside className="library-hero-panel">
          <div className="library-hero-panel-head">
            <div className="library-hero-panel-icon">
              <FaBookOpen />
            </div>
            <div>
              <span>AT YOUR SERVICE</span>
              <h3>IMSEC Knowledge Desk</h3>
            </div>
          </div>

          <ul className="library-hero-panel-list">
            <li>
              <FaCheck /> Print Textbooks, Handbooks &amp; Reference Archives
            </li>
            <li>
              <FaCheck /> Semester Book Bank &amp; Quiet Reading Spaces
            </li>
            <li>
              <FaCheck /> NDLI, DELNET &amp; NPTEL Digital Access
            </li>
          </ul>

          {timings && timings.active && timings.mondayFriday && (
            <div className="library-hero-hours-chip">
              <FaClock />
              <div>
                <small>Mon – Fri Working Hours</small>
                <strong>{timings.mondayFriday}</strong>
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <div className="library-page">
        {renderHero()}

        <div className="library-status">
          <Spinner animation="border" className="library-spinner" />
          <h2>Loading Central Library</h2>
          <p>Please wait while we load resources, timings, and gallery.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="library-page">
      {renderHero()}

      <section className="library-content">
        <div className="library-container">
          {error && (
            <div className="library-error-banner" role="alert">
              <div className="library-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="library-retry-btn"
                onClick={fetchLibraryData}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* ================= Quick Pillars Strip ================= */}
          <div className="library-pillars-strip">
            <div className="library-pillar-tile">
              <div className="library-pillar-icon">
                <FaBook />
              </div>
              <div>
                <strong>Print Collection</strong>
                <span>Textbooks, Manuals &amp; Reference</span>
              </div>
            </div>

            <div className="library-pillar-tile">
              <div className="library-pillar-icon">
                <FaGraduationCap />
              </div>
              <div>
                <strong>Semester Book Bank</strong>
                <span>Core Academic Text Access</span>
              </div>
            </div>

            <div className="library-pillar-tile">
              <div className="library-pillar-icon">
                <FaGlobe />
              </div>
              <div>
                <strong>Digital Portals</strong>
                <span>NDLI, DELNET &amp; NPTEL</span>
              </div>
            </div>

            <div className="library-pillar-tile">
              <div className="library-pillar-icon">
                <FaUniversity />
              </div>
              <div>
                <strong>Focused Study Zones</strong>
                <span>Quiet Reading &amp; Journals Hall</span>
              </div>
            </div>
          </div>

          {/* ================= About Library ================= */}
          <div className="library-section-card library-intro-card">
            <Row className="align-items-center g-4">
              <Col lg={5}>
                <div className="library-image-frame">
                  <img
                    src="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1200&q=80"
                    alt="IMSEC Central Library"
                    className="library-image"
                  />
                  <div className="library-image-caption">
                    <span>IMSEC Central Library</span>
                    <small>Academic Knowledge &amp; Research Centre</small>
                  </div>
                </div>
              </Col>

              <Col lg={7}>
                <span className="library-section-eyebrow">About Library</span>
                <h2>A Knowledge Resource Centre</h2>

                <p className="library-section-text">
                  The Central Library of IMS Engineering College serves as the
                  academic knowledge centre of the institution. It provides
                  students and faculty members with a wide range of textbooks,
                  reference books, journals, magazines, and newspapers to
                  support teaching, learning, and research.
                </p>

                <p className="library-section-text">
                  Designed to offer a quiet and comfortable learning atmosphere,
                  the library encourages self-study, innovation, and lifelong
                  learning across all academic disciplines.
                </p>

                <Row className="g-3 mt-1">
                  {LIBRARY_FEATURES.map((item) => {
                    const IconComponent = item.icon;
                    return (
                      <Col md={6} key={item.id}>
                        <div className="library-feature">
                          <div className="library-feature-icon">
                            <IconComponent />
                          </div>
                          <div>
                            <h5>{item.title}</h5>
                            <p>{item.desc}</p>
                          </div>
                        </div>
                      </Col>
                    );
                  })}
                </Row>
              </Col>
            </Row>
          </div>

          {/* ================= Knowledge in Numbers (Dark Showcase Band) ================= */}
          {statistics.length > 0 && (
            <div className="library-showcase-band">
              <div className="library-showcase-head">
                <div>
                  <span className="library-showcase-eyebrow">
                    Library At A Glance
                  </span>
                  <h2>Knowledge in Numbers</h2>
                  <p>
                    Our library maintains an extensive collection of print and
                    reference academic resources to support coursework and
                    research.
                  </p>
                </div>
              </div>

              <Row className="g-3">
                {statistics.map((item) => {
                  const StatIcon = getStatIcon(item.title);
                  return (
                    <Col lg={3} md={6} sm={6} key={item._id}>
                      <div className="library-stat-card">
                        <div className="library-stat-icon">
                          <StatIcon />
                        </div>
                        <h3>{item.value}</h3>
                        <p>{item.title}</p>
                      </div>
                    </Col>
                  );
                })}
              </Row>
            </div>
          )}

          {/* ================= Library Facilities & Services ================= */}
          <div className="library-section-card" id="library-facilities">
            <div className="library-head-bar">
              <div className="library-section-head mb-0">
                <span className="library-section-eyebrow">Our Facilities</span>
                <h2>Library Facilities &amp; Services</h2>
                <p>
                  The Central Library provides a comfortable learning
                  environment with structured facilities that support academic
                  excellence.
                </p>
              </div>

              <div className="library-filter-pills">
                {FACILITY_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={`library-filter-pill ${
                      facilityFilter === category ? "is-active" : ""
                    }`}
                    onClick={() => setFacilityFilter(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <Row className="g-4 mt-1">
              {filteredFacilities.map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <Col lg={4} md={6} key={item.id}>
                    <div className="library-facility-card">
                      <div className="library-facility-top">
                        <div className="library-facility-icon">
                          <IconComponent />
                        </div>
                        <span className="library-facility-num">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h4>{item.title}</h4>
                      <p>{item.desc}</p>
                    </div>
                  </Col>
                );
              })}
            </Row>
          </div>

          {/* ================= Digital Portals & E-Learning ================= */}
          <div className="library-section-card" id="library-digital-portals">
            <div className="library-section-head">
              <span className="library-section-eyebrow">
                Digital Library Access
              </span>
              <h2>National &amp; E-Learning Portals</h2>
              <p>
                Access curated national digital repositories, inter-library
                journal networks, and premier academic courseware from the
                Central Library.
              </p>
            </div>

            <Row className="g-3">
              {DIGITAL_PORTALS.map((portal) => {
                const PortalIcon = portal.icon;
                return (
                  <Col lg={3} md={6} sm={6} key={portal.code}>
                    <a
                      href={portal.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="library-portal-card"
                    >
                      <div className="library-portal-top">
                        <div className="library-portal-icon">
                          <PortalIcon />
                        </div>
                        <span className="library-portal-code">
                          {portal.code}
                        </span>
                      </div>
                      <h4>{portal.title}</h4>
                      <p>{portal.desc}</p>
                      <span className="library-portal-link">
                        Visit Portal <FaExternalLinkAlt />
                      </span>
                    </a>
                  </Col>
                );
              })}
            </Row>
          </div>

          {/* ================= Photo Gallery ================= */}
          {gallery.length > 0 && (
            <div
              className="library-section-card library-section-tint"
              id="library-gallery"
            >
              <div className="library-section-head">
                <span className="library-section-eyebrow">Photo Gallery</span>
                <h2>Explore Our Library</h2>
                <p>
                  Take a glimpse into the Central Library spaces, reading zones,
                  and academic resource sections.
                </p>
              </div>

              <Swiper
                modules={[Navigation, Pagination, Autoplay]}
                navigation
                pagination={{ clickable: true }}
                loop={gallery.length > 4}
                spaceBetween={20}
                autoplay={{
                  delay: 3200,
                  disableOnInteraction: false,
                  pauseOnMouseEnter: true,
                }}
                breakpoints={{
                  320: { slidesPerView: 1 },
                  576: { slidesPerView: 2 },
                  992: { slidesPerView: 3 },
                  1200: { slidesPerView: 4 },
                }}
                className="library-swiper"
              >
                {gallery.map((item, idx) => (
                  <SwiperSlide key={item._id || idx}>
                    <button
                      type="button"
                      className="library-gallery-card"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`View ${item.title || "library image"}`}
                    >
                      <img
                        src={item.image}
                        alt={item.title || "Central Library"}
                        className="library-gallery-image"
                      />
                      <div className="library-gallery-overlay">
                        <h5>{item.title}</h5>
                        <span>
                          <FaImages /> View
                        </span>
                      </div>
                    </button>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          )}

          {/* ================= Rules & Working Hours ================= */}
          <Row className="g-4" id="library-rules-timings">
            <Col lg={7}>
              <div className="library-section-card library-card-full">
                <div className="library-rules-head">
                  <div>
                    <span className="library-section-eyebrow">
                      Library Rules
                    </span>
                    <h2>Library Guidelines</h2>
                  </div>
                  {guidelines.length > 0 && (
                    <span className="library-count-pill">
                      {filteredGuidelines.length} of {guidelines.length} Rules
                    </span>
                  )}
                </div>

                {guidelines.length > 4 && (
                  <div className="library-search-box">
                    <FaSearch className="library-search-icon" />
                    <input
                      type="text"
                      placeholder="Search library rules or policies..."
                      aria-label="Search library guidelines"
                      value={guidelineSearch}
                      onChange={(e) => setGuidelineSearch(e.target.value)}
                    />
                    {guidelineSearch && (
                      <button
                        type="button"
                        className="library-search-clear-btn"
                        onClick={() => setGuidelineSearch("")}
                        aria-label="Clear search"
                      >
                        <FaTimes />
                      </button>
                    )}
                  </div>
                )}

                {filteredGuidelines.length > 0 ? (
                  <div className="library-rules-list">
                    {filteredGuidelines.map((item, index) => (
                      <div key={item._id || index} className="library-rule-item">
                        <div className="library-rule-num">
                          {String(index + 1).padStart(2, "0")}
                        </div>
                        <span>{item.guideline}</span>
                      </div>
                    ))}
                  </div>
                ) : guidelines.length > 0 ? (
                  <p className="library-empty-note">
                    No library guidelines matched your search.
                  </p>
                ) : (
                  <p className="library-empty-note">
                    Library guidelines are currently being updated by the
                    administration.
                  </p>
                )}
              </div>
            </Col>

            <Col lg={5}>
              <div className="library-section-card library-card-full library-timings-card">
                <div className="library-timings-header">
                  <div>
                    <span className="library-section-eyebrow">
                      Working Hours
                    </span>
                    <h2>Library Timings</h2>
                  </div>
                  <div className="library-timings-badge">
                    <FaClock /> Open on Working Days
                  </div>
                </div>

                {timings && timings.active ? (
                  <div className="library-timings-list">
                    <div className="library-timing-row">
                      <span>Monday - Friday</span>
                      <strong>{timings.mondayFriday}</strong>
                    </div>

                    <div className="library-timing-row">
                      <span>Saturday</span>
                      <strong>{timings.saturday}</strong>
                    </div>

                    <div className="library-timing-row">
                      <span>Sunday</span>
                      <strong>{timings.sunday}</strong>
                    </div>

                    {timings.holidayNote && (
                      <div className="library-timing-note">
                        <FaClock />
                        <span>{timings.holidayNote}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="library-empty-note">
                    Working hours information will be published shortly.
                  </p>
                )}

                <div className="library-desk-callout">
                  <FaAward />
                  <div>
                    <strong>Library Membership &amp; Book Bank Desk</strong>
                    <p>
                      Carry your valid IMSEC ID card for book issue, return,
                      reading hall access, and semester Book Bank distribution.
                    </p>
                  </div>
                </div>
              </div>
            </Col>
          </Row>

          {/* ================= Librarian Profile ================= */}
          {librarian && librarian.active && (
            <div className="library-section-card">
              <div className="library-section-head">
                <span className="library-section-eyebrow">
                  Librarian Profile
                </span>
                <h2>Meet Our Librarian</h2>
              </div>

              <Row className="align-items-center g-4">
                <Col lg={4}>
                  <div className="library-librarian-photo">
                    {librarian.image ? (
                      <img src={librarian.image} alt={librarian.name} />
                    ) : (
                      <div className="library-librarian-placeholder">
                        <FaUserTie />
                      </div>
                    )}
                  </div>
                </Col>

                <Col lg={8}>
                  <div className="library-librarian-info">
                    <h3>{librarian.name}</h3>
                    <span className="library-librarian-role">
                      {librarian.designation}
                    </span>

                    <div className="library-librarian-grid">
                      {librarian.qualification && (
                        <div className="library-librarian-meta">
                          <FaAward />
                          <div>
                            <strong>Qualification</strong>
                            <span>{librarian.qualification}</span>
                          </div>
                        </div>
                      )}

                      {librarian.experience && (
                        <div className="library-librarian-meta">
                          <FaBriefcase />
                          <div>
                            <strong>Experience</strong>
                            <span>{librarian.experience}</span>
                          </div>
                        </div>
                      )}

                      {librarian.phone && (
                        <div className="library-librarian-meta">
                          <FaPhoneAlt />
                          <div>
                            <strong>Phone</strong>
                            <a href={`tel:${librarian.phone}`}>
                              {librarian.phone}
                            </a>
                          </div>
                        </div>
                      )}

                      {librarian.email && (
                        <div className="library-librarian-meta">
                          <FaEnvelope />
                          <div>
                            <strong>Email</strong>
                            <a href={`mailto:${librarian.email}`}>
                              {librarian.email}
                            </a>
                          </div>
                        </div>
                      )}
                    </div>

                    {librarian.about && (
                      <div className="library-librarian-about">
                        <h5>About</h5>
                        <p>{librarian.about}</p>
                      </div>
                    )}
                  </div>
                </Col>
              </Row>
            </div>
          )}

          {/* ================= Bottom Institutional Callout ================= */}
          <div className="library-cta-banner">
            <div className="library-cta-copy">
              <span className="library-cta-badge">Academic Excellence</span>
              <h3>Supporting Teaching, Research &amp; Self-Directed Learning</h3>
              <p>
                Students and faculty are encouraged to make full use of the
                Central Library&apos;s print collections, reference archives,
                reading spaces, and Book Bank services throughout the academic
                year.
              </p>
            </div>

            <div className="library-cta-actions">
              <Link
                to="/Academics/learning-development-centre"
                className="library-cta-btn is-gold"
              >
                <span>Learning Centre</span>
                <FaArrowRight />
              </Link>
              <Link
                to="/Academics/student-handbook"
                className="library-cta-btn is-outline"
              >
                <span>Student Handbook</span>
              </Link>
              <Link to="/Research/About" className="library-cta-btn is-outline">
                <span>Research @ IMSEC</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= Gallery Lightbox ================= */}
      {activeLightboxItem && (
        <div
          className="library-lightbox"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            className="library-lightbox-close"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close image preview"
          >
            <FaTimes />
          </button>

          {gallery.length > 1 && (
            <>
              <button
                type="button"
                className="library-lightbox-nav is-prev"
                onClick={(event) => {
                  event.stopPropagation();
                  setLightboxIndex(
                    (prev) => (prev - 1 + gallery.length) % gallery.length
                  );
                }}
                aria-label="Previous image"
              >
                <FaChevronLeft />
              </button>

              <button
                type="button"
                className="library-lightbox-nav is-next"
                onClick={(event) => {
                  event.stopPropagation();
                  setLightboxIndex((prev) => (prev + 1) % gallery.length);
                }}
                aria-label="Next image"
              >
                <FaChevronRight />
              </button>
            </>
          )}

          <div
            className="library-lightbox-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={activeLightboxItem.image}
              alt={activeLightboxItem.title || "Library view"}
            />
            <div className="library-lightbox-caption">
              {activeLightboxItem.title && <p>{activeLightboxItem.title}</p>}
              <span>
                {lightboxIndex + 1} / {gallery.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Library;

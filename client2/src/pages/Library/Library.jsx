import React, { useCallback, useEffect, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaAward,
  FaBook,
  FaBookOpen,
  FaBriefcase,
  FaCheck,
  FaClock,
  FaEnvelope,
  FaExclamationCircle,
  FaGraduationCap,
  FaImages,
  FaLaptop,
  FaNewspaper,
  FaPhoneAlt,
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
    desc: "A rich collection of engineering, management, science and humanities textbooks and reference works.",
    icon: FaBook,
  },
  {
    id: 2,
    title: "Reference Section",
    desc: "Dedicated reference books, encyclopedias, handbooks, and standard manuals for academic support.",
    icon: FaBookOpen,
  },
  {
    id: 3,
    title: "Reading Hall",
    desc: "A spacious, well-lit, and peaceful reading environment designed for students and faculty members.",
    icon: FaUniversity,
  },
  {
    id: 4,
    title: "Journals & Magazines",
    desc: "Curated print periodicals, national journals, magazines, and daily newspapers for continuous learning.",
    icon: FaNewspaper,
  },
];

const LIBRARY_FACILITIES = [
  {
    id: 1,
    icon: FaBook,
    title: "Book Collection",
    desc: "Extensive collection covering engineering, computer applications, management, and core sciences.",
  },
  {
    id: 2,
    icon: FaBookOpen,
    title: "Reference Section",
    desc: "Comprehensive reference volumes, encyclopedias, competitive exam guides, dictionaries, and handbooks.",
  },
  {
    id: 3,
    icon: FaNewspaper,
    title: "Journals & Magazines",
    desc: "National and technical journals, magazines, and newspapers supporting academic enrichment.",
  },
  {
    id: 4,
    icon: FaUniversity,
    title: "Reading Hall",
    desc: "Comfortable and quiet reading spaces with dedicated seating for focused individual study.",
  },
  {
    id: 5,
    icon: FaGraduationCap,
    title: "Book Bank",
    desc: "Semester book bank facility providing core curriculum textbooks to eligible students.",
  },
  {
    id: 6,
    icon: FaLaptop,
    title: "Digital & Internet Access",
    desc: "Internet-enabled workstations supporting online academic resources, research portals, and e-learning.",
  },
];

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
  const [lightboxItem, setLightboxItem] = useState(null);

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

  const renderHero = () => (
    <section className="library-hero">
      <div className="library-hero-content">
        <span className="library-hero-eyebrow">Academic Knowledge Hub</span>
        <h1>
          Central <span>Library</span>
        </h1>
        <p>
          The Central Library is the academic knowledge hub of IMS Engineering
          College, providing students and faculty with extensive collections of
          books, journals, reference materials, newspapers, and a focused learning
          environment.
        </p>

        <div className="library-hero-meta">
          <span>
            <FaBookOpen /> Textbooks &amp; Reference Volumes
          </span>
          <span>
            <FaUniversity /> Dedicated Reading Hall
          </span>
          <span>
            <FaClock /> Structured Working Hours
          </span>
        </div>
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

          {/* About Library */}
          <div className="library-section-card">
            <Row className="align-items-center g-4">
              <Col lg={5}>
                <div className="library-image-frame">
                  <img
                    src="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1200&q=80"
                    alt="IMSEC Central Library"
                    className="library-image"
                  />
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
                  learning.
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

          {/* Library At A Glance */}
          {statistics.length > 0 && (
            <div className="library-section-card library-section-tint">
              <div className="library-section-head">
                <span className="library-section-eyebrow">
                  Library At A Glance
                </span>
                <h2>Knowledge in Numbers</h2>
                <p>
                  Our library maintains an extensive collection of print and
                  reference academic resources to support coursework and
                  research.
                </p>
              </div>

              <Row className="g-4">
                {statistics.map((item) => (
                  <Col lg={3} md={6} key={item._id}>
                    <div className="library-stat-card">
                      <h3>{item.value}</h3>
                      <p>{item.title}</p>
                    </div>
                  </Col>
                ))}
              </Row>
            </div>
          )}

          {/* Library Facilities */}
          <div className="library-section-card">
            <div className="library-section-head">
              <span className="library-section-eyebrow">Our Facilities</span>
              <h2>Library Facilities &amp; Services</h2>
              <p>
                The Central Library provides a comfortable learning environment
                with structured facilities that support academic excellence.
              </p>
            </div>

            <Row className="g-4">
              {LIBRARY_FACILITIES.map((item) => {
                const IconComponent = item.icon;
                return (
                  <Col lg={4} md={6} key={item.id}>
                    <div className="library-facility-card">
                      <div className="library-facility-icon">
                        <IconComponent />
                      </div>
                      <h4>{item.title}</h4>
                      <p>{item.desc}</p>
                    </div>
                  </Col>
                );
              })}
            </Row>
          </div>

          {/* Photo Gallery */}
          {gallery.length > 0 && (
            <div className="library-section-card library-section-tint">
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
                {gallery.map((item) => (
                  <SwiperSlide key={item._id}>
                    <button
                      type="button"
                      className="library-gallery-card"
                      onClick={() => setLightboxItem(item)}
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

          {/* Rules & Working Hours */}
          <Row className="g-4">
            <Col lg={7}>
              <div className="library-section-card library-card-full">
                <span className="library-section-eyebrow">Library Rules</span>
                <h2>Library Guidelines</h2>

                {guidelines.length > 0 ? (
                  <div className="library-rules-list">
                    {guidelines.map((item, index) => (
                      <div key={item._id || index} className="library-rule-item">
                        <div className="library-rule-check">
                          <FaCheck />
                        </div>
                        <span>{item.guideline}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="library-empty-note">
                    Library guidelines are currently being updated by the
                    administration.
                  </p>
                )}
              </div>
            </Col>

            <Col lg={5}>
              <div className="library-section-card library-card-full">
                <span className="library-section-eyebrow">Working Hours</span>
                <h2>Library Timings</h2>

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
              </div>
            </Col>
          </Row>

          {/* Librarian Profile */}
          {librarian && librarian.active && (
            <div className="library-section-card">
              <div className="library-section-head library-section-head-left">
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

          {/* Bottom Institutional Callout */}
          <div className="library-cta-banner">
            <span className="library-cta-badge">Academic Excellence</span>
            <h3>Supporting Teaching, Research &amp; Self-Directed Learning</h3>
            <p>
              Students and faculty are encouraged to make full use of the
              Central Library&apos;s print collections, reference archives,
              reading spaces, and Book Bank services throughout the academic
              year.
            </p>
          </div>
        </div>
      </section>

      {/* Gallery Lightbox */}
      {lightboxItem && (
        <div
          className="library-lightbox"
          onClick={() => setLightboxItem(null)}
        >
          <button
            type="button"
            className="library-lightbox-close"
            onClick={() => setLightboxItem(null)}
            aria-label="Close image preview"
          >
            <FaTimes />
          </button>

          <div
            className="library-lightbox-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={lightboxItem.image}
              alt={lightboxItem.title || "Library view"}
            />
            {lightboxItem.title && <p>{lightboxItem.title}</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default Library;

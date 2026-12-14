import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import axios from "axios";

import HomepagePopup from "../components/HomepagePopup/HomepagePopup";
import NewsTicker from "../components/newsticker";

import { getUniversityRankHolders } from "../services/universityRankHolderService";
import { getAlumni } from "../services/alumniService";
import a1 from "./images/a1.jpg";
import a2 from "./images/a2.jpg";
import a3 from "./images/a3.jpg";
import a4 from "./images/a4.jpg";
import a5 from "./images/a5.jpg";
import a6 from "./images/a6.jpg";
import a7 from "./images/a7.jpg";
import a8 from "./images/a8.jpg";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { getSlides } from "../admin/services/heroSliderService";
import { getCampusHighlights } from "../services/campusHighlightService";
import { getAchievements } from "../services/achievementService";

import { getPlacementStats } from "../services/placementStatService";
import { getPlacements } from "../services/placementService";
import sports from "./images/imsecsports.jpg";
import Hostel from "./images/Hostel.jpg";
import studenclubs from "./images/studentsclubs.png";
import ModernLibrary from "./images/ModernLibrary.jpg";

import collabCdac from "./images/collab-cdac.png";
import collabMongodb from "./images/collab-mongodb.png";
import collabRedhat from "./images/collab-redhat.png";
import collabSmartbridge from "./images/collab-smartbridge.png";

import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Carousel,
  Badge,
  Nav,
} from "react-bootstrap";

import {
  FaGraduationCap,
  FaBriefcase,
  FaBuilding,
  FaMicroscope,
  FaArrowRight,
  FaGear,
  FaShieldHalved,
  FaMicrochip,
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaDatabase,
  FaComputer,
  FaBookOpen,
  FaHandshake,
  FaBuildingColumns,
  FaCalendarDays,
  FaBullhorn,
  FaAward,
  FaUsers,
  FaLaptopCode,
  FaFlask,
  FaTrophy,
  FaGears,
  FaChartColumn,
  FaLaptop,
  FaSeedling,
  FaLightbulb,
  FaPenToSquare,
  FaCompass,
} from "react-icons/fa6";

import "./home.css";
import "./homeLoader.css";
import homeLoaderLogo from "../components/imsec-logo.png";
import Library from "./Library/Library";

// ==========================================
// STATIC DATA CONFIGURATIONS (CMS-Ready Arrays)
// ==========================================

// Static data for Testimonials

const campusLife = [
  {
    id: 1,
    title: "Modern Library",
    image: ModernLibrary,
  },
  {
    id: 2,
    title: "Sports Arena",
    image: sports,
  },
  {
    id: 3,
    title: "Cultural Fest",
    image:
      "https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=1200&q=80",
  },
  {
    id: 4,
    title: "Innovation Labs",
    image:
      "https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=1200&q=80",
  },
  {
    id: 5,
    title: "Student Clubs",
    image: studenclubs,
  },
  {
    id: 6,
    title: "Hostel Life",
    image: Hostel,
  },
];

const INDUSTRY_PARTNERS = [
  {
    id: 1,
    name: "AWS Academy",
    logo: a1,
  },
  {
    id: 2,
    name: "Cisco Networking",
    logo: a2,
  },
  {
    id: 3,
    name: "Oracle Academy",
    logo: a3,
  },
  {
    id: 4,
    name: "IBM SkillsBuild",
    logo: a4,
  },
  {
    id: 5,
    name: "Microsoft",
    logo: a5,
  },
  {
    id: 6,
    name: "IMSEC",
    logo: a6,
  },
  {
    id: 7,
    name: "IMSEC",
    logo: a7,
  },
  {
    id: 8,
    name: "IMSEC",
    logo: a8,
  },
];

const RECENT_COLLABORATIONS = [
  {
    id: 1,
    name: "सी-डैक CDAC",
    logo: collabCdac,
  },
  {
    id: 2,
    name: "MongoDB",
    logo: collabMongodb,
  },
  {
    id: 3,
    name: "Red Hat Academy",
    logo: collabRedhat,
  },
  {
    id: 4,
    name: "SmartBridge",
    logo: collabSmartbridge,
  },
];

// ==========================================
// MAIN HOMEPAGE COMPONENT
// ==========================================

const Home = () => {
  const [academicPrograms, setAcademicPrograms] = useState([]);
  const [welcomeData, setWelcomeData] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ug");
  const [heroSlides, setHeroSlides] = useState([]);
  const [alumni, setAlumni] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [campusHighlights, setCampusHighlights] = useState([]);
  const [placementStats, setPlacementStats] = useState([]);
  const [placements, setPlacements] = useState([]);

  const placementLabels = {
    "highest-package": "Highest Package Offered",
    "average-ctc": "Average CTC",
    recruiters: "Company Visits",
    placements: "Total Selective Placements",
    company: "Company Visits",
  };

  const getPillarIcon = (icon) => {
    switch (icon) {
      case "GraduationCap":
        return <FaGraduationCap />;

      case "Briefcase":
        return <FaBriefcase />;

      case "Building":
        return <FaBuilding />;

      case "Microscope":
        return <FaMicroscope />;

      default:
        return <FaGraduationCap />;
    }
  };

  const fetchApprovals = async () => {
    try {
      const API_BASE_URL =
        process.env.REACT_APP_API_URL || "http://localhost:5000";

      const res = await axios.get(`${API_BASE_URL}/api/approvals`);

      const data = (res.data.data || [])
        .filter((item) => item.isPublished)
        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

      setApprovals(data);
    } catch (error) {
      console.error("Error fetching approvals:", error);
      setApprovals([]);
    }
  };

  const fetchAcademicMatrix = async () => {
    try {
      const API_BASE_URL =
        process.env.REACT_APP_API_URL || "http://localhost:5000";

      const res = await axios.get(`${API_BASE_URL}/api/academic-matrix`);

      const data = (res.data?.data || [])
        .filter((item) => item.isPublished)
        .sort((a, b) => {
          if (a.type !== b.type) {
            return a.type === "ug" ? -1 : 1;
          }

          return (a.displayOrder || 0) - (b.displayOrder || 0);
        });

      setAcademicPrograms(data);
    } catch (error) {
      console.error("Error fetching Academic Matrix:", error);
      setAcademicPrograms([]);
    }
  };

  const fetchWelcomeData = async () => {
    try {
      const API_BASE_URL =
        process.env.REACT_APP_API_URL || "http://localhost:5000";

      const res = await axios.get(`${API_BASE_URL}/api/welcome-to-imsec`);

      const data = (res.data?.data || [])
        .filter((item) => item.isPublished)
        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

      setWelcomeData(data);
    } catch (error) {
      console.error("Error fetching Welcome to IMSEC:", error);
      setWelcomeData([]);
    }
  };

  const fetchPlacementStats = async () => {
    try {
      const res = await getPlacementStats();

      const data = res.data.data
        .filter((item) => item.isActive)
        .sort((a, b) => a.order - b.order);

      setPlacementStats(data);
    } catch (error) {
      console.error("Error fetching placement stats:", error);
    }
  };

  const fetchAchievements = async () => {
    try {
      const res = await getAchievements();

      const data = res.data.data
        .filter((item) => item.isActive)
        .sort((a, b) => a.order - b.order);

      setAchievements(data);
    } catch (error) {
      console.error("Error fetching achievements:", error);
    }
  };

  const [sortedRankers, setSortedRankers] = useState([]);

  const fetchRankHolders = async () => {
    try {
      const res = await getUniversityRankHolders();

      const data = res.data.data
        .filter((item) => item.isActive)
        .sort((a, b) => a.order - b.order);

      setSortedRankers(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAlumni = async () => {
    try {
      const res = await getAlumni();

      const data = res.data.data
        .filter((item) => item.isActive)
        .sort((a, b) => a.order - b.order);

      setAlumni(data);
    } catch (error) {
      console.error("Error fetching alumni:", error);
    }
  };

  const fetchCampusHighlights = async () => {
    try {
      const res = await getCampusHighlights();

      const data = res.data.data
        .filter((item) => item.isActive)
        .sort((a, b) => a.order - b.order);

      setCampusHighlights(data);
    } catch (err) {
      console.error("Error fetching campus highlights:", err);
    }
  };

  useEffect(() => {
    const fetchHeroSlides = async () => {
      try {
        setLoading(true);

        const res = await getSlides();

        const slides = res.data.data
          .filter((slide) => slide.isActive)
          .sort((a, b) => a.order - b.order);

        setHeroSlides(slides);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHeroSlides();
  }, []);

  useEffect(() => {
    fetchRankHolders();
    fetchAlumni();
    fetchAchievements();
    fetchCampusHighlights();
    fetchPlacementStats();
    fetchPlacements();
    fetchApprovals();
    fetchWelcomeData();
    fetchAcademicMatrix();
  }, []);

  const getAcademicIcon = (icon) => {
    switch (icon) {
      case "Microchip":
        return <FaMicrochip />;

      case "Gear":
        return <FaGear />;

      case "Briefcase":
        return <FaBriefcase />;

      case "GraduationCap":
        return <FaGraduationCap />;

      case "Building":
        return <FaBuilding />;

      case "Computer":
        return <FaComputer />;

      case "Database":
        return <FaDatabase />;

      default:
        return <FaMicrochip />;
    }
  };

  const fetchPlacements = async () => {
    try {
      const res = await getPlacements();

      const data = res.data.data
        .filter((item) => item.isActive)
        .sort((a, b) => a.order - b.order);

      setPlacements(data);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <HomepagePopup />

      {/* HERO SECTION WITH HEADLINE & CTAS */}
      {loading ? (
        <div className="homeLoader" role="status" aria-live="polite">
          <div className="homeLoaderShimmer" aria-hidden="true" />
          <div className="homeLoaderInner">
            <div className="homeLoaderLogoWrap" aria-hidden="true">
              <span className="homeLoaderRing" />
              <span className="homeLoaderRing is-inner" />
              <img src={homeLoaderLogo} alt="" className="homeLoaderLogo" />
            </div>
            <h2 className="homeLoaderTitle">IMS Engineering College</h2>
            <p className="homeLoaderSub">Excellence in Education Since 2002</p>
            <div className="homeLoaderBar" aria-hidden="true">
              <span />
            </div>
            <span className="homeLoaderText">
              Loading<span className="homeLoaderDots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span>
            </span>
          </div>
        </div>
      ) : (
        <div className="hero-banner-container position-relative">
          <Carousel controls={false} indicators={false} fade interval={5000} className="w-100 hero-carousel">
            {(heroSlides && heroSlides.length > 0 ? heroSlides : [
              {
                _id: 'default-hero-1',
                image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1920'
              }
            ]).map((slide, index) => (
              <Carousel.Item key={slide._id || index}>
                <div
                  className="hero-slide"
                  style={{
                    backgroundImage: `linear-gradient(90deg, rgba(0, 18, 45, 0) 0%, rgba(0, 24, 55,0) 45%, rgba(0, 24, 55, 0) 100%), url(${slide.image})`,
                  }}
                >

                </div>
              </Carousel.Item>
            ))}
          </Carousel>
        </div>
      )}

      {/* NEWS TICKER (DISPLAYED AFTER HERO SLIDER ON HOMEPAGE) */}
      <div className="homepage-ticker-wrapper">
        <Container fluid className="px-lg-5">
          <NewsTicker />
        </Container>
      </div>

      {/* QUICK ACCESS BAR (8 ACTION CARDS - DISPLAYED AFTER NEWS TICKER) */}
      <div className="quick-access-wrapper">
        <Container fluid className="px-lg-5">
          <div className="quick-access-bar">
            <Link to="/Admissions/ApplyforAdmission" className="quick-access-item">
              <div className="quick-access-icon-wrap">
                <FaGraduationCap />
              </div>
              <span className="quick-access-label">Admission<br />Enquiry</span>
            </Link>

            <div className="quick-access-divider" />

            <Link to="/Academics/courses" className="quick-access-item">
              <div className="quick-access-icon-wrap">
                <FaBookOpen />
              </div>
              <span className="quick-access-label">Explore<br />Programmes</span>
            </Link>

            <div className="quick-access-divider" />

            <Link to="/Placements/PlacementsRecords" className="quick-access-item">
              <div className="quick-access-icon-wrap">
                <FaBriefcase />
              </div>
              <span className="quick-access-label">Placement<br />Highlights</span>
            </Link>

            <div className="quick-access-divider" />

            <Link to="/coe/industry-academics-collaboration" className="quick-access-item">
              <div className="quick-access-icon-wrap">
                <FaHandshake />
              </div>
              <span className="quick-access-label">Industry<br />Collaborations</span>
            </Link>

            <div className="quick-access-divider" />

            <Link to="/coe/MOUs" className="quick-access-item">
              <div className="quick-access-icon-wrap">
                <FaBuildingColumns />
              </div>
              <span className="quick-access-label">Centres of<br />Excellence</span>
            </Link>

            <div className="quick-access-divider" />

            <Link to="/Academics/AcademicCalendar" className="quick-access-item">
              <div className="quick-access-icon-wrap">
                <FaCalendarDays />
              </div>
              <span className="quick-access-label">Academic<br />Calendar</span>
            </Link>

            <div className="quick-access-divider" />

            <Link to="/Announcements" className="quick-access-item">
              <div className="quick-access-icon-wrap">
                <FaBullhorn />
              </div>
              <span className="quick-access-label">Notices &amp;<br />Announcements</span>
            </Link>

            <div className="quick-access-divider" />

            <Link to="/iqac/naac" className="quick-access-item">
              <div className="quick-access-icon-wrap">
                <FaAward />
              </div>
              <span className="quick-access-label">NBA / NAAC<br />Accreditation</span>
            </Link>
          </div>
        </Container>
      </div>

      {/* TWO-COLUMN SECTION: OUR PROGRAMMES & WHY IMSEC? */}
      <section className="programmes-why-section py-4">
        <Container fluid className="px-lg-5">
          <Row className="g-4 align-items-stretch">
            {/* Left 50%: Our Programmes */}
            <Col lg={6} md={12}>
              <div className="programmes-box-container h-100">
                <div className="section-title-wrap mb-3">
                  <h3 className="section-headline">Our Programmes</h3>
                  <div className="section-title-gold-bar" />
                </div>

                <Row className="g-2 g-md-3">
                  <Col sm={6} xs={12}>
                    <div className="programme-mini-card">
                      <div className="prog-icon-wrap">
                        <FaMicrochip className="prog-icon" />
                      </div>
                      <div className="prog-info">
                        <h5 className="prog-title">B.Tech</h5>
                        <p className="prog-sub">CSE, CS, IT, AIML, CSD, ECE, EEE, ME, CE, BT</p>
                      </div>
                    </div>
                  </Col>

                  <Col sm={6} xs={12}>
                    <div className="programme-mini-card">
                      <div className="prog-icon-wrap">
                        <FaGears className="prog-icon" />
                      </div>
                      <div className="prog-info">
                        <h5 className="prog-title">M.Tech</h5>
                        <p className="prog-sub">CSE, ECE, Mechanical</p>
                      </div>
                    </div>
                  </Col>

                  <Col sm={6} xs={12}>
                    <div className="programme-mini-card">
                      <div className="prog-icon-wrap">
                        <FaChartColumn className="prog-icon" />
                      </div>
                      <div className="prog-info">
                        <h5 className="prog-title">MBA</h5>
                        <p className="prog-sub">180 Intake (AICTE Approved)</p>
                      </div>
                    </div>
                  </Col>

                  <Col sm={6} xs={12}>
                    <div className="programme-mini-card">
                      <div className="prog-icon-wrap">
                        <FaLaptop className="prog-icon" />
                      </div>
                      <div className="prog-info">
                        <h5 className="prog-title">MCA</h5>
                        <p className="prog-sub">(AICTE Approved)</p>
                      </div>
                    </div>
                  </Col>
                </Row>
              </div>
            </Col>

            {/* Right 50%: Why IMSEC? */}
            <Col lg={6} md={12}>
              <div className="why-imsec-container h-100">
                <div className="section-title-wrap mb-3">
                  <h3 className="section-headline">Why IMSEC?</h3>
                  <div className="section-title-gold-bar" />
                </div>

                <Row className="g-2">
                  <Col sm={6} xs={12}>
                    <div className="why-feature-list">
                      <div className="why-feature-item">
                        <div className="why-badge-icon">
                          <FaGear />
                        </div>
                        <span className="why-feature-text">Outcome-Based Education (OBE)</span>
                      </div>

                      <div className="why-feature-item">
                        <div className="why-badge-icon">
                          <FaGraduationCap />
                        </div>
                        <span className="why-feature-text">Industry Integrated Curriculum</span>
                      </div>

                      <div className="why-feature-item">
                        <div className="why-badge-icon">
                          <FaFlask />
                        </div>
                        <span className="why-feature-text">Modern Labs &amp; Innovation Ecosystem</span>
                      </div>

                      <div className="why-feature-item">
                        <div className="why-badge-icon">
                          <FaBriefcase />
                        </div>
                        <span className="why-feature-text">Strong Placement &amp; Internship Support</span>
                      </div>
                    </div>
                  </Col>

                  <Col sm={6} xs={12}>
                    <div className="why-feature-list">
                      <div className="why-feature-item">
                        <div className="why-badge-icon">
                          <FaTrophy />
                        </div>
                        <span className="why-feature-text">Centres of Excellence with Leading Industry Partners</span>
                      </div>

                      <div className="why-feature-item">
                        <div className="why-badge-icon">
                          <FaSeedling />
                        </div>
                        <span className="why-feature-text">Holistic Student Development (Technical, Cultural &amp; Sports)</span>
                      </div>

                      <div className="why-feature-item">
                        <div className="why-badge-icon">
                          <FaLightbulb />
                        </div>
                        <span className="why-feature-text">Focus on Research, Innovation &amp; Entrepreneurship</span>
                      </div>

                      <div className="why-feature-item">
                        <div className="why-badge-icon">
                          <FaAward />
                        </div>
                        <span className="why-feature-text">NBA / NAAC / NIRF Readiness</span>
                      </div>
                    </div>
                  </Col>
                </Row>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* RECENT COLLABORATIONS HIGHLIGHT STRIP */}
      <div className="placement-collab-strip py-3">
        <Container fluid className="px-lg-5">
          <div className="recent-collab-strip">
            <div className="collab-title-tag">
              <FaHandshake className="collab-gold-icon" />
              <span>Recent Collaborations</span>
            </div>

            <div className="collab-marquee-wrapper">
              <div className="collab-marquee-track">
                {[
                  ...RECENT_COLLABORATIONS,
                  ...RECENT_COLLABORATIONS,
                  ...RECENT_COLLABORATIONS,
                  ...RECENT_COLLABORATIONS,
                ].map((item, index) => (
                  <div
                    className="collab-logo-card"
                    key={`collab-${item.id}-${index}`}
                  >
                    <img
                      src={item.logo}
                      alt={item.name}
                      title={item.name}
                      className="collab-logo-img"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* GLOBAL INDUSTRY PARTNERS SECTION */}
      <div
        className="partner-section py-4"
        style={{ backgroundColor: "#002147", background: "#002147" }}
      >
        <Container>
          <div className="text-center mb-4">
            <h2
              className="fw-extrabold brand-dark m-0"
              style={{
                fontWeight: "800",
                fontSize: "clamp(1.85rem, 3.6vw, 2.65rem)",
                lineHeight: "1.2",
                color: "white",
              }}
            >
              Major Recruiters & Industry Partners
            </h2>
          </div>

          <div className="partner-slider-wrapper">
            <div className="partner-slider">
              {[...INDUSTRY_PARTNERS, ...INDUSTRY_PARTNERS].map(
                (partner, index) => (
                  <div
                    key={`${partner.id}-${index}`}
                    className="partner-logo-box"
                  >
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      title={partner.name}
                      loading="lazy"
                    />
                  </div>
                ),
              )}
            </div>
          </div>
        </Container>
      </div>

      {/* PLACEMENT PERFORMANCE DASHBOARD */}
      <div style={{ background: "#ffffff", padding: "45px 0 35px" }}>
        <Container className="mt-2">
          <Row className="justify-content-center mb-4 text-center">
            <Col md={12}>
              <h2
                className="fw-extrabold m-0"
                style={{
                  fontWeight: "800",
                  fontSize: "clamp(1.85rem, 3.6vw, 2.65rem)",
                  lineHeight: "1.2",
                  color: "#002147",
                }}
              >
                Placement Achievements
              </h2>
            </Col>
          </Row>

          <Row className="g-4">
            {placementStats.map((stat) => (
              <Col key={stat._id} lg={3} md={6} xs={12}>
                <Card className="placement-card text-white p-4">
                  <Card.Body className="p-0">
                    <div
                      className="display-6 fw-bold mb-2"
                      style={{ color: "#002147" }}
                    >
                      {stat.figure}
                    </div>

                    <div className="small opacity-75" style={{ color: "black" }}>
                      <strong>{placementLabels[stat.type]}</strong>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          {/* ==============================
            PLACEMENT SWIPER - FIXED
            ============================== */}
          {placements.length > 0 && (
            <Swiper
              key={`placement-swiper-${placements.length}`}
              style={{
                paddingTop: "25px",
                width: "87%",
              }}
              modules={[Navigation, Pagination, Autoplay]}
              navigation={placements.length > 1}
              pagination={placements.length > 1 ? { clickable: true } : false}
              loop={placements.length > 4}
              spaceBetween={1}
              autoplay={
                placements.length > 1
                  ? {
                    delay: 2500,
                    disableOnInteraction: false,
                  }
                  : false
              }
              breakpoints={{
                320: {
                  slidesPerView: 1.1,
                  spaceBetween: 10,
                },
                576: {
                  slidesPerView: 1.5,
                  spaceBetween: 12,
                },
                768: {
                  slidesPerView: 2.2,
                  spaceBetween: 15,
                },
                992: {
                  slidesPerView: 3,
                  spaceBetween: 18,
                },
                1200: {
                  slidesPerView: 4,
                  spaceBetween: 20,
                },
              }}
            >
              {placements.map((student) => (
                <SwiperSlide key={student._id}>
                  <div className="placement-card">
                    <img
                      src={student.image}
                      alt={student.studentName}
                      className="placement-img"
                    />

                    <div className="placement-body">
                      <h5 style={{ color: "black" }}>{student.studentName}</h5>

                      <p style={{ color: "black" }}>
                        <strong>{student.course}</strong>
                      </p>

                      <p style={{ color: "black" }}>
                        <strong>Batch : {student.batch}</strong>
                      </p>

                      <div className="company-box">💼 {student.company}</div>

                      <div className="package-box">{student.package} LPA</div>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          )}
        </Container>
      </div>

      {/* UNIVERSITY RANK HOLDERS */}
      <div
        style={{
          backgroundColor: "#002147",
          background: "#002147",
          padding: "24px 0 28px",
        }}
      >
        <Container>
          <div className="text-center mb-3">
            <h2
              style={{
                color: "#ffffff",
                fontWeight: "800",
                fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
                lineHeight: "1.2",
                margin: 0,
              }}
            >
              University Rank Holders
            </h2>

            <p
              style={{
                color: "#cbd5e1",
                maxWidth: "700px",
                margin: "6px auto 0",
                fontWeight: "500",
                fontSize: "14px",
              }}
            >
              Celebrating students who secured top ranks in AKTU University.
            </p>
          </div>

          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            navigation
            pagination={{ clickable: true }}
            loop
            autoplay={{
              delay: 2500,
              pauseOnMouseEnter: true,
            }}
            spaceBetween={20}
            breakpoints={{
              320: { slidesPerView: 1 },
              576: { slidesPerView: 2 },
              992: { slidesPerView: 3 },
              1200: { slidesPerView: 4 },
            }}
            className="rank-swiper"
          >
            {sortedRankers.map((student) => (
              <SwiperSlide key={student._id} className="h-auto">
                <div className="rank-card">
                  <div className="rank-card-top-accent"></div>
                  <div className="rank-card-body">
                    <div className="rank-photo-wrapper">
                      <img
                        src={student.image}
                        alt={student.studentName}
                        className="rank-photo"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(student.studentName || "Ranker")}&background=002147&color=ffffff&size=200&bold=true`;
                        }}
                      />
                      <span className="rank-medal-badge" title="Rank Holder">🎖️</span>
                    </div>

                    <div className="rank-badge">🏆 Rank #{student.rank}</div>

                    <h5 className="rank-name">{student.studentName}</h5>

                    <div className="rank-course">{student.course}</div>

                    <div className="rank-batch">Batch {student.batch}</div>

                    <div className="rank-cgpa">
                      <span>⭐</span> CGPA <strong>{student.cgpa}</strong>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </Container>
      </div>

      {/* CAMPUS HIGHLIGHTS */}
      <div style={{ background: "#ffffff", padding: "20px 0 45px" }}>
        <Container>
          <div className="text-center mb-4">
            <h2
              style={{
                color: "#002147",
                fontWeight: "800",
                fontSize: "clamp(1.85rem, 3.6vw, 2.65rem)",
                lineHeight: "1.2",
                margin: 0,
              }}
            >
              Campus Highlights
            </h2>
          </div>

          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            spaceBetween={20}
            navigation
            pagination={{ clickable: true }}
            autoplay={{
              delay: 3000,
              disableOnInteraction: false,
            }}
            loop={true}
            breakpoints={{
              320: { slidesPerView: 1 },
              576: { slidesPerView: 1.2 },
              768: { slidesPerView: 2 },
              992: { slidesPerView: 3 },
              1200: { slidesPerView: 4 },
            }}
            className="highlight-swiper"
          >
            {campusHighlights.map((item) => (
              <SwiperSlide key={item._id} className="h-auto">
                <div className="highlight-premium-card">
                  <div className="highlight-img-wrapper">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="highlight-img"
                    />
                    <span
                      className={`highlight-badge ${item.eventType === "News" ? "badge-news" : "badge-event"}`}
                    >
                      {item.eventType === "News" ? "📰 News" : "🎉 Event"}
                    </span>
                  </div>

                  <div className="highlight-content">
                    <div className="highlight-date">
                      <span>📅</span>
                      {new Date(item.date).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>

                    <h5 className="highlight-title" title={item.title}>
                      {item.title}
                    </h5>

                    <p className="highlight-desc">
                      {item.description}
                    </p>

                    <div className="highlight-footer">
                      {item.readMore ? (
                        <a
                          href={item.readMore}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="highlight-btn"
                        >
                          Read More →
                        </a>
                      ) : (
                        <span className="highlight-btn disabled">
                          Read More →
                        </span>
                      )}

                      <div className="highlight-socials">
                        {item.facebook && (
                          <a
                            href={item.facebook}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="highlight-social-icon"
                            title="Facebook"
                          >
                            <FaFacebookF />
                          </a>
                        )}

                        {item.instagram && (
                          <a
                            href={item.instagram}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="highlight-social-icon"
                            title="Instagram"
                          >
                            <FaInstagram />
                          </a>
                        )}

                        {item.linkedin && (
                          <a
                            href={item.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="highlight-social-icon"
                            title="LinkedIn"
                          >
                            <FaLinkedinIn />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </Container>
      </div>

      {/* LIFE @ IMSEC */}
      <div
        style={{
          backgroundColor: "#002147",
          background: "#002147",
          padding: "55px 0",
        }}
      >
        <Container>
          <Row className="mb-4">
            <Col lg={12} className="text-center">
              <h6
                style={{
                  color: "#FDB913",
                  fontWeight: "700",
                  letterSpacing: "2px",
                }}
              >
                {/* CAMPUS EXPERIENCE */}
              </h6>

              <h2
                style={{
                  fontSize: "clamp(1.85rem, 3.6vw, 2.65rem)",
                  fontWeight: "800",
                  lineHeight: "1.2",
                  color: "#ffffff",
                }}
              >
                Life @ IMSEC<span style={{ color: "#FDB913" }}></span>
              </h2>

              <p
                style={{
                  maxWidth: "700px",
                  margin: "12px auto 0",
                  color: "#cbd5e1",
                  fontWeight: "500",
                }}
              >
                Discover innovation, sports, culture and unforgettable student
                experiences.
              </p>
            </Col>
          </Row>

          <Row className="g-4">
            {campusLife.map((item) => (
              <Col xl={4} lg={4} md={6} sm={6} xs={12} key={item.id}>
                <div className="life-card">
                  <img src={item.image} alt={item.title} className="life-img" />

                  <div className="life-overlay">
                    <h5>{item.title}</h5>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </div>

      {/* ACHIEVEMENTS & RECOGNITION */}
      <div style={{ background: "#ffffff", padding: "36px 0 45px" }}>
        <Container>
          <div className="text-center mb-4">
            <h2
              style={{
                color: "#002147",
                fontWeight: "800",
                fontSize: "clamp(1.85rem, 3.2vw, 2.4rem)",
                lineHeight: "1.2",
                margin: 0,
              }}
            >
              Achievements & Recognition
            </h2>
            <div
              style={{
                width: "48px",
                height: "3px",
                background: "#fdb913",
                borderRadius: "2px",
                margin: "8px auto 12px",
              }}
            />
            <p
              className="text-muted"
              style={{
                maxWidth: "650px",
                margin: "0 auto",
                fontWeight: "500",
                fontSize: "14px",
              }}
            >
              Celebrating excellence through awards, rankings, accreditations,
              research and student success.
            </p>
          </div>

          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            navigation
            pagination={{ clickable: true }}
            autoplay={{
              delay: 3000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            loop
            spaceBetween={20}
            breakpoints={{
              320: { slidesPerView: 1 },
              576: { slidesPerView: 2 },
              768: { slidesPerView: 3 },
              992: { slidesPerView: 4 },
              1200: { slidesPerView: 4 },
            }}
            className="achievements-swiper"
          >
            {achievements.map((item) => (
              <SwiperSlide key={item._id} className="h-auto">
                <Card className="achievement-card">
                  <div className="achievement-card-top-bar" />
                  <div className="achievement-img-wrapper">
                    <span className="achievement-pill-badge">
                      <FaAward /> Award
                    </span>
                    <Card.Img
                      variant="top"
                      src={item.image}
                      alt={item.title}
                      className="achievement-img"
                    />
                  </div>

                  <Card.Body className="achievement-body">
                    <Card.Title className="achievement-title" title={item.title}>
                      {item.title}
                    </Card.Title>
                  </Card.Body>
                </Card>
              </SwiperSlide>
            ))}
          </Swiper>
        </Container>
      </div>

      {/* TESTIMONIALS / ALUMNI SPOTLIGHT */}
      <div
        style={{
          backgroundColor: "#002147",
          background: "#002147",
          padding: "55px 0 65px",
          marginBottom: "35px",
        }}
      >
        <Container>
          <div className="text-center mb-4">
            <h6
              className="text-uppercase fw-bold"
              style={{
                color: "#FDB913",
                letterSpacing: "2px",
              }}
            >
              {/* ALUMNI SPOTLIGHT */}
            </h6>

            <h2
              style={{
                fontWeight: "800",
                fontSize: "clamp(1.85rem, 3.6vw, 2.65rem)",
                lineHeight: "1.2",
                color: "#ffffff",
              }}
            >
              Our Proud Alumni
            </h2>

            <p
              style={{
                color: "#cbd5e1",
                maxWidth: "700px",
                margin: "12px auto 0",
                fontWeight: "500",
              }}
            >
              Our alumni are the driving force behind innovation and excellence.
            </p>
          </div>

          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            spaceBetween={25}
            loop={true}
            navigation={true}
            pagination={{ clickable: true }}
            autoplay={{
              delay: 2500,
              disableOnInteraction: false,
            }}
            breakpoints={{
              320: { slidesPerView: 1 },
              576: { slidesPerView: 2 },
              992: { slidesPerView: 3 },
              1200: { slidesPerView: 4 },
            }}
            className="alumni-swiper"
          >
            {alumni.map((student) => (
              <SwiperSlide key={student._id}>
                <div className="alumni-card">
                  <div className="alumni-card-top-accent"></div>
                  <div className="alumni-card-body">
                    <div className="alumni-avatar-wrapper">
                      <img
                        src={student.image}
                        alt={student.name}
                        className="alumni-avatar"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name || "Alumni")}&background=002147&color=ffffff&size=200&bold=true`;
                        }}
                      />
                      <span className="alumni-grad-cap" title="Graduate">🎓</span>
                    </div>

                    <div className="alumni-info">
                      <h5 className="alumni-name">{student.name}</h5>
                      <p className="alumni-course">{student.course}</p>
                    </div>

                    <div className="alumni-badge">
                      <span className="alumni-badge-text">💼 Placed at <strong>{student.company}</strong></span>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </Container>
      </div>
    </>
  );
};

export default Home;

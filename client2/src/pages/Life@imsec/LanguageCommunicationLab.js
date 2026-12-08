import React, { useCallback, useEffect, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBookOpen,
  FaBookReader,
  FaChalkboardTeacher,
  FaCheckCircle,
  FaComments,
  FaExclamationCircle,
  FaHeadphones,
  FaLanguage,
  FaMicrophone,
  FaPenNib,
  FaSyncAlt,
  FaUserCheck,
  FaUsers,
} from "react-icons/fa";

import { getLanguageCommunicationLab } from "../../services/languageCommunicationLabService";
import "./LanguageCommunicationLab.css";

const DEFAULT_DATA = {
  hero: {
    title: "Language & Communication Lab",
    subtitle:
      "Developing effective communication, spoken fluency, presentation confidence, and workplace language skills for academic and career growth.",
    breadcrumb: "Home / Life @ IMSEC / Language & Communication Lab",
  },

  about: {
    title: "Language & Communication Lab",
    description:
      "The Language & Communication Lab at IMSEC provides students with a supportive environment to improve their communication, language, and presentation skills. The lab helps students develop confidence and effective communication abilities required for academic and professional success.",
    image: { url: "" },
  },

  features: [
    {
      title: "Communication Skills",
      description:
        "Students develop effective verbal and written communication skills through guided learning activities.",
    },
    {
      title: "Language Development",
      description:
        "The lab supports improvement in language proficiency, vocabulary, grammar, and overall usage.",
    },
    {
      title: "Presentation Skills",
      description:
        "Students get structured opportunities to refine speaking clarity, body language, and stage confidence.",
    },
    {
      title: "Confidence Building",
      description:
        "Regular interactive communication activities prepare students for interviews and professional interactions.",
    },
  ],

  cta: {
    title: "Enhancing Communication Skills",
    description:
      "The lab supports students in developing language proficiency, communication fluency, confidence, and professional presentation abilities.",
  },
};

const PRACTICE_PILLARS = [
  {
    icon: FaHeadphones,
    tag: "Audio & Speech",
    title: "Listening & Phonetics",
    desc: "Audio-assisted pronunciation drills, accent neutralization, and comprehension exercises.",
  },
  {
    icon: FaUsers,
    tag: "Peer Collaboration",
    title: "Group Discussions",
    desc: "Moderated peer discussions focusing on structured thinking, articulation, and active listening.",
  },
  {
    icon: FaChalkboardTeacher,
    tag: "Stage Delivery",
    title: "Presentations & Public Speaking",
    desc: "Stage delivery practice, slide storytelling, and constructive faculty feedback.",
  },
  {
    icon: FaBookReader,
    tag: "Corporate Writing",
    title: "Technical & Business Writing",
    desc: "Email etiquette, executive summaries, resume phrasing, and professional documentation.",
  },
];

const LSRW_MODULES = [
  {
    code: "01",
    icon: FaHeadphones,
    label: "Listening Precision",
    desc: "Focused audio comprehension, workplace tone awareness, and active response drills.",
  },
  {
    code: "02",
    icon: FaMicrophone,
    label: "Speaking Fluency",
    desc: "Phonetic clarity, group discussion articulation, and confident interview delivery.",
  },
  {
    code: "03",
    icon: FaBookOpen,
    label: "Analytical Reading",
    desc: "Critical passage interpretation, technical comprehension, and structured vocabulary.",
  },
  {
    code: "04",
    icon: FaPenNib,
    label: "Professional Writing",
    desc: "Formal business correspondence, project briefs, and crisp technical reporting.",
  },
];

const FEATURE_ICONS = [
  FaComments,
  FaLanguage,
  FaMicrophone,
  FaUserCheck,
  FaHeadphones,
  FaBookReader,
];

const getImageUrl = (image) => {
  if (typeof image === "string") {
    return image.trim();
  }

  return (image?.url || "").trim();
};

const normalizeData = (apiData = {}) => ({
  hero: {
    ...DEFAULT_DATA.hero,
    ...(apiData?.hero || {}),
  },
  about: {
    ...DEFAULT_DATA.about,
    ...(apiData?.about || {}),
  },
  features:
    Array.isArray(apiData?.features) && apiData.features.length
      ? apiData.features
      : DEFAULT_DATA.features,
  cta: {
    ...DEFAULT_DATA.cta,
    ...(apiData?.cta || {}),
  },
});

const LanguageCommunicationLab = () => {
  const [data, setData] = useState(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getLanguageCommunicationLab();
      const labData = response?.data || response;
      setData(normalizeData(labData));
    } catch (err) {
      console.error("Language & Communication Lab load error:", err);
      setData(DEFAULT_DATA);
      setError(
        "Unable to sync live Language Lab updates. Showing standard lab overview."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="lcl-public-hero">
      <div className="lcl-hero-grid">
        <div className="lcl-hero-content">
          <span className="lcl-hero-eyebrow">Life @ IMSEC</span>
          <h1>{data.hero?.title || DEFAULT_DATA.hero.title}</h1>
          <p>{data.hero?.subtitle || DEFAULT_DATA.hero.subtitle}</p>

          <div className="lcl-hero-actions">
            <button
              type="button"
              className="lcl-hero-btn lcl-hero-btn-primary"
              onClick={() => scrollToSection("lcl-features")}
            >
              <FaComments /> Key Modules
            </button>
            <button
              type="button"
              className="lcl-hero-btn lcl-hero-btn-outline"
              onClick={() => scrollToSection("lcl-practice")}
            >
              <FaMicrophone /> Practice Activities
            </button>
            <Link
              to="/Placements/CDCTeam"
              className="lcl-hero-btn lcl-hero-btn-outline"
            >
              Career Development <FaArrowRight />
            </Link>
          </div>
        </div>

        <aside
          className="lcl-hero-panel"
          aria-label="Language Lab Snapshot"
        >
          <div className="lcl-hero-panel-head">
            <span>Communication Hub</span>
            <span className="lcl-hero-panel-pill">LSRW Lab</span>
          </div>

          <div className="lcl-hero-panel-stats">
            <div className="lcl-panel-stat">
              <strong>{data.features.length}</strong>
              <span>Core Modules</span>
            </div>
            <div className="lcl-panel-stat">
              <strong>{PRACTICE_PILLARS.length}</strong>
              <span>Practice Tracks</span>
            </div>
            <div className="lcl-panel-stat">
              <strong>4</strong>
              <span>LSRW Pillars</span>
            </div>
          </div>

          <p className="lcl-hero-panel-note">
            Interactive audio-visual workstations designed for spoken fluency,
            pronunciation refinement, group discussions, and corporate readiness.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <div className="lcl-public-page">
        {renderHero()}

        <div className="lcl-status">
          <Spinner animation="border" className="lcl-spinner" />
          <h2>Loading Language &amp; Communication Lab</h2>
          <p>Please wait while we load lab details and key modules.</p>
        </div>
      </div>
    );
  }

  const aboutImageUrl = getImageUrl(data.about?.image);

  return (
    <main className="lcl-public-page">
      {renderHero()}

      <div className="lcl-content">
        <div className="lcl-container">
          {error && (
            <div className="lcl-error-banner" role="alert">
              <div className="lcl-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="lcl-retry-btn"
                onClick={loadData}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* About Card */}
          <section className="lcl-section-card">
            <Row className="align-items-center g-4">
              <Col lg={7}>
                <span className="lcl-section-eyebrow">About The Lab</span>
                <h2>{data.about?.title || DEFAULT_DATA.about.title}</h2>
                <p className="lcl-text">
                  {data.about?.description || DEFAULT_DATA.about.description}
                </p>

                <div className="lcl-about-points">
                  <div className="lcl-point-card">
                    <FaComments />
                    <span>Effective Communication</span>
                  </div>

                  <div className="lcl-point-card">
                    <FaLanguage />
                    <span>Language Development</span>
                  </div>

                  <div className="lcl-point-card">
                    <FaMicrophone />
                    <span>Presentation Skills</span>
                  </div>
                </div>
              </Col>

              <Col lg={5}>
                <div className="lcl-about-media">
                  {aboutImageUrl ? (
                    <img
                      src={aboutImageUrl}
                      alt={data.about?.title || "Language & Communication Lab"}
                    />
                  ) : (
                    <div className="lcl-about-placeholder">
                      <FaMicrophone />
                      <strong>Interactive Communication Studio</strong>
                      <span>
                        Guided listening, speaking, and workplace articulation
                        sessions
                      </span>
                    </div>
                  )}
                </div>
              </Col>
            </Row>
          </section>

          {/* LSRW Competency Framework Band */}
          <section
            className="lcl-lsrw-band"
            aria-label="LSRW Communication Competency Framework"
          >
            <div className="lcl-lsrw-head">
              <div>
                <span className="lcl-lsrw-eyebrow">Competency Framework</span>
                <h2>Four Pillars of Professional Language Training</h2>
              </div>
              <p>
                Structured practice across Listening, Speaking, Reading, and
                Writing helps students communicate with clarity and confidence.
              </p>
            </div>

            <div className="lcl-lsrw-grid">
              {LSRW_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <article className="lcl-lsrw-card" key={mod.code}>
                    <div className="lcl-lsrw-card-top">
                      <span className="lcl-lsrw-code">{mod.code}</span>
                      <span className="lcl-lsrw-icon">
                        <Icon />
                      </span>
                    </div>
                    <h3>{mod.label}</h3>
                    <p>{mod.desc}</p>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Key Features Card */}
          <section id="lcl-features" className="lcl-section-card">
            <div className="lcl-section-head">
              <span className="lcl-section-eyebrow">Key Features</span>
              <h2>Building Better Communication</h2>
              <p>
                Structured modules focused on fluency, clarity, listening
                precision, and confident professional expression.
              </p>
            </div>

            <Row className="g-4">
              {data.features.map((feature, index) => {
                const Icon = FEATURE_ICONS[index % FEATURE_ICONS.length];
                return (
                  <Col
                    lg={3}
                    md={6}
                    key={`${feature.title || "feature"}-${index}`}
                  >
                    <article className="lcl-feature-card">
                      <div className="lcl-feature-top">
                        <div className="lcl-feature-icon">
                          <Icon />
                        </div>
                        <span className="lcl-feature-index">
                          #{String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h3>{feature.title}</h3>
                      <p>{feature.description}</p>
                    </article>
                  </Col>
                );
              })}
            </Row>
          </section>

          {/* Practical Learning Pillars */}
          <section
            id="lcl-practice"
            className="lcl-section-card lcl-section-tint"
          >
            <div className="lcl-section-head">
              <span className="lcl-section-eyebrow">Training Focus</span>
              <h2>Practical Communication Activities</h2>
              <p>
                Hands-on lab sessions prepare students for campus placements,
                team collaboration, and leadership communication.
              </p>
            </div>

            <Row className="g-4">
              {PRACTICE_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <Col lg={3} md={6} key={item.title}>
                    <div className="lcl-pillar-card">
                      <div className="lcl-pillar-top">
                        <span className="lcl-pillar-icon">
                          <Icon />
                        </span>
                        <span className="lcl-pillar-tag">
                          <FaCheckCircle /> {item.tag}
                        </span>
                      </div>
                      <h4>{item.title}</h4>
                      <p>{item.desc}</p>
                    </div>
                  </Col>
                );
              })}
            </Row>
          </section>

          {/* Bottom Callout + Cross-Links */}
          <section className="lcl-cta-banner">
            <div className="lcl-cta-content">
              <span className="lcl-cta-badge">
                Language &amp; Communication
              </span>
              <h3>{data.cta?.title || DEFAULT_DATA.cta.title}</h3>
              <p>{data.cta?.description || DEFAULT_DATA.cta.description}</p>
            </div>

            <div className="lcl-cta-links">
              <Link to="/Life@IMSEC/students-clubs" className="lcl-cta-btn">
                Student Clubs <FaArrowRight />
              </Link>
              <Link
                to="/Life@IMSEC/Auditorium"
                className="lcl-cta-btn lcl-cta-btn-ghost"
              >
                Auditorium <FaArrowRight />
              </Link>
              <Link
                to="/Placements/CDCTeam"
                className="lcl-cta-btn lcl-cta-btn-ghost"
              >
                CDC Placement Team <FaArrowRight />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default LanguageCommunicationLab;

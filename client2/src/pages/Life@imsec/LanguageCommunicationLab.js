import React, { useCallback, useEffect, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaBookReader,
  FaChalkboardTeacher,
  FaCheckCircle,
  FaComments,
  FaExclamationCircle,
  FaHeadphones,
  FaLanguage,
  FaMicrophone,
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
    title: "Listening & Phonetics",
    desc: "Audio-assisted pronunciation drills, accent neutralization, and comprehension exercises.",
  },
  {
    icon: FaUsers,
    title: "Group Discussions",
    desc: "Moderated peer discussions focusing on structured thinking, articulation, and active listening.",
  },
  {
    icon: FaChalkboardTeacher,
    title: "Presentations & Public Speaking",
    desc: "Stage delivery practice, slide storytelling, and constructive faculty feedback.",
  },
  {
    icon: FaBookReader,
    title: "Technical & Business Writing",
    desc: "Email etiquette, executive summaries, resume phrasing, and professional documentation.",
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

  const renderHero = () => (
    <section className="lcl-public-hero">
      <div className="lcl-hero-content">
        <span className="lcl-hero-eyebrow">Life @ IMSEC</span>
        <h1>{data.hero?.title || DEFAULT_DATA.hero.title}</h1>
        <p>{data.hero?.subtitle || DEFAULT_DATA.hero.subtitle}</p>

        <div className="lcl-hero-meta">
          <span>
            <FaComments /> Verbal &amp; Written Fluency
          </span>
          <span>
            <FaMicrophone /> Presentation &amp; GD Practice
          </span>
          <span>
            <FaHeadphones /> Interactive Audio-Visual Lab
          </span>
        </div>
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

          {/* Key Features Card */}
          <section className="lcl-section-card">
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
                      <div className="lcl-feature-icon">
                        <Icon />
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
          <section className="lcl-section-card lcl-section-tint">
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
                        <FaCheckCircle className="lcl-pillar-check" />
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
          <section className="lcl-cta-banner">
            <span className="lcl-cta-badge">
              Language &amp; Communication
            </span>
            <h3>{data.cta?.title || DEFAULT_DATA.cta.title}</h3>
            <p>{data.cta?.description || DEFAULT_DATA.cta.description}</p>
          </section>
        </div>
      </div>
    </main>
  );
};

export default LanguageCommunicationLab;

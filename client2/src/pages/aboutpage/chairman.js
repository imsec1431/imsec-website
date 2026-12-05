import React, { useCallback, useEffect, useState } from "react";
import { Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaExclamationCircle,
  FaGlobe,
  FaGraduationCap,
  FaHandshake,
  FaLandmark,
  FaLightbulb,
  FaQuoteLeft,
  FaSyncAlt,
  FaUsers,
} from "react-icons/fa";

import { getChairman } from "../../services/chairmanService";
import "./chairmanPage.css";

const GUIDING_PRINCIPLES = [
  {
    icon: <FaGraduationCap />,
    title: "Quality Education",
    description:
      "Academic rigor paired with hands-on technical learning and outcome-driven mentoring.",
  },
  {
    icon: <FaLightbulb />,
    title: "Innovation",
    description:
      "Cultivating curiosity, research mindset, and creative problem-solving for emerging challenges.",
  },
  {
    icon: <FaHandshake />,
    title: "Integrity",
    description:
      "Upholding ethical conduct, transparency, and accountability in every institutional endeavor.",
  },
  {
    icon: <FaGlobe />,
    title: "Global Vision",
    description:
      "Preparing graduates with industry readiness and perspectives suited for global careers.",
  },
  {
    icon: <FaUsers />,
    title: "Student Success",
    description:
      "Holistic development through dedicated mentorship, career guidance, and campus support.",
  },
  {
    icon: <FaAward />,
    title: "Leadership",
    description:
      "Inspiring confident, socially responsible engineers and leaders of tomorrow.",
  },
];

const ChairmanMessage = () => {
  const [chairman, setChairman] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageFailed, setImageFailed] = useState(false);

  const fetchChairman = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setImageFailed(false);

      const res = await getChairman();
      setChairman(res?.data?.data || null);
    } catch (err) {
      console.error("Unable to load Chairman's message:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load Chairman's message right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChairman();
  }, [fetchChairman]);

  const renderMessage = (text) => {
    if (!text) {
      return (
        <p className="cm-empty-msg">
          Chairman&apos;s message will be published here soon.
        </p>
      );
    }

    const normalized = String(text).replace(/\r\n/g, "\n");
    const hasDoubleNewline = /\n\s*\n/.test(normalized);

    const paragraphs = (
      hasDoubleNewline ? normalized.split(/\n\s*\n/) : normalized.split("\n")
    )
      .map((p) => (hasDoubleNewline ? p.replace(/\n/g, " ") : p).trim())
      .filter(Boolean);

    return paragraphs.map((para, index) => (
      <p key={index} className="cm-message-para">
        {para}
      </p>
    ));
  };

  const chairmanName = chairman?.chairmanName || "Hon'ble Chairman";
  const showPhoto = Boolean(chairman?.imageUrl && !imageFailed);

  if (loading) {
    return (
      <div className="chairman-page">
        <section className="cm-hero">
          <div className="cm-hero-content">
            <span className="cm-hero-eyebrow">About IMSEC • Leadership</span>
            <h1>Chairman&apos;s Message</h1>
            <p>
              Guiding vision, institutional values, and commitment to academic
              excellence at IMS Engineering College.
            </p>
          </div>
        </section>

        <div className="cm-status">
          <Spinner animation="border" role="status" className="cm-spinner" />
          <h2>Loading Chairman&apos;s Message</h2>
          <p>Please wait while we fetch leadership details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chairman-page">
      {/* Hero Banner */}
      <section className="cm-hero">
        <div className="cm-hero-content">
          <span className="cm-hero-eyebrow">About IMSEC • Leadership</span>
          <h1>Chairman&apos;s Message</h1>
          <p>
            Guiding vision, institutional values, and commitment to academic
            excellence at IMS Engineering College.
          </p>

          <div className="cm-hero-meta">
            <span>
              <FaLandmark /> IMS Society
            </span>
            <span>
              <FaAward /> Academic Governance
            </span>
            <span>
              <FaGraduationCap /> Student-Centric Excellence
            </span>
          </div>
        </div>
      </section>

      <main className="cm-content">
        <div className="cm-container">
          {error && (
            <div className="cm-error-banner" role="alert">
              <div className="cm-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="cm-retry-btn"
                onClick={fetchChairman}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* Profile & Message Section */}
          <section className="cm-section-card cm-profile-card">
            <div className="cm-profile-grid">
              {/* Left Portrait Card */}
              <aside className="cm-portrait-card">
                <div className="cm-portrait-media">
                  {showPhoto ? (
                    <img
                      src={chairman.imageUrl}
                      alt={chairmanName}
                      onError={() => setImageFailed(true)}
                    />
                  ) : (
                    <div className="cm-portrait-fallback">
                      <FaLandmark />
                      <span>IMS SOCIETY</span>
                    </div>
                  )}
                </div>

                <div className="cm-portrait-info">
                  <h3>{chairmanName}</h3>
                  <p className="cm-portrait-role">Chairman</p>
                  <p className="cm-portrait-org">IMS Society</p>
                </div>

                <div className="cm-badge-strip">
                  <FaAward />
                  <span>Leadership &amp; Vision • IMS Society</span>
                </div>
              </aside>

              {/* Right Message Content */}
              <div className="cm-message-body">
                <div className="cm-quote-callout">
                  <FaQuoteLeft className="cm-callout-icon" />
                  <div>
                    <h2>
                      &ldquo;Develop a passion for learning. If you do, you will
                      never cease to grow.&rdquo;
                    </h2>
                    <span>— Anthony D&apos;Angelo</span>
                  </div>
                </div>

                <span className="cm-section-eyebrow">
                  From the Chairman&apos;s Desk
                </span>

                <div className="cm-message-paragraphs">
                  {renderMessage(chairman?.message)}
                </div>

                <div className="cm-signature">
                  <strong>{chairmanName}</strong>
                  <span>Chairman, IMS Society</span>
                </div>
              </div>
            </div>
          </section>

          {/* Guiding Principles */}
          <section className="cm-section-card">
            <div className="cm-section-head">
              <span className="cm-section-eyebrow">Core Values</span>
              <h2>Our Guiding Principles</h2>
              <p>
                Foundational pillars that shape teaching, innovation, and
                character building across IMS Engineering College.
              </p>
            </div>

            <div className="cm-principles-grid">
              {GUIDING_PRINCIPLES.map((item) => (
                <article className="cm-principle-card" key={item.title}>
                  <div className="cm-principle-icon">{item.icon}</div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Leadership Quote Banner */}
          <section className="cm-quote-banner">
            <FaQuoteLeft className="cm-quote-banner-icon" />
            <blockquote>
              Education is the foundation of a better tomorrow. Our
              responsibility is to inspire students to become lifelong learners,
              ethical leaders and innovators who contribute positively to
              society.
            </blockquote>
            <cite>— {chairmanName}</cite>
          </section>

          {/* Bottom CTA Banner */}
          <section className="cm-cta-banner">
            <div className="cm-cta-copy">
              <span className="cm-cta-badge">Shaping Future Leaders</span>
              <h2>Become a Part of IMSEC</h2>
              <p>
                Join one of India&apos;s leading engineering institutions and
                start your journey toward academic excellence, innovation, and
                rewarding careers.
              </p>
            </div>

            <div className="cm-cta-actions">
              <Link
                to="/Admissions/ApplyforAdmission"
                className="cm-cta-btn"
              >
                <span>Apply for Admission</span>
                <FaArrowRight />
              </Link>
              <Link to="/about/vision-mission" className="cm-cta-btn-outline">
                <span>Vision &amp; Mission</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default ChairmanMessage;

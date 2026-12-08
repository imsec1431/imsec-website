import React, { useCallback, useEffect, useState } from "react";
import { Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaBookOpen,
  FaBriefcase,
  FaCheckCircle,
  FaExclamationCircle,
  FaFlask,
  FaGlobe,
  FaGraduationCap,
  FaHandshake,
  FaLandmark,
  FaLightbulb,
  FaLinkedinIn,
  FaQuoteLeft,
  FaSyncAlt,
  FaUsers,
} from "react-icons/fa";

import { getDirector } from "../../services/directorService";
import "./directorPage.css";

const DIRECTOR_FOCUS_PILLARS = [
  {
    icon: <FaBookOpen />,
    label: "Outcome-Based Education",
    sub: "Structured technical curriculum",
  },
  {
    icon: <FaFlask />,
    label: "Research & Innovation",
    sub: "Interdisciplinary labs & patents",
  },
  {
    icon: <FaBriefcase />,
    label: "Industry Readiness",
    sub: "Corporate mentorship & placements",
  },
  {
    icon: <FaUsers />,
    label: "Holistic Growth",
    sub: "Ethics, leadership & campus life",
  },
];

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

const MESSAGE_FOCUS_TAGS = [
  "Outcome-Based Education",
  "Industry Partnerships",
  "Research & Patents",
  "Holistic Mentorship",
];

const safeHref = (url) => {
  if (!url || typeof url !== "string") {
    return "";
  }

  const trimmed = url.trim();
  if (!trimmed) {
    return "";
  }

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }

  return `https://${trimmed}`;
};

const DirectorMessage = () => {
  const [director, setDirector] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageFailed, setImageFailed] = useState(false);

  const fetchDirector = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setImageFailed(false);

      const res = await getDirector();
      setDirector(res?.data?.data || null);
    } catch (err) {
      console.error("Unable to load Director's message:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load Director's message right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDirector();
  }, [fetchDirector]);

  const renderMessage = (text) => {
    if (!text) {
      return (
        <p className="dm-empty-msg">
          Director&apos;s message will be published here soon.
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
      <p key={index} className="dm-message-para">
        {para}
      </p>
    ));
  };

  const directorName = director?.directorName || "Director, IMSEC";
  const showPhoto = Boolean(director?.imageUrl && !imageFailed);
  const linkedinUrl = safeHref(director?.linkedin);

  if (loading) {
    return (
      <div className="director-page">
        <section className="dm-hero">
          <div className="dm-hero-content">
            <span className="dm-hero-eyebrow">
              About IMSEC • Academic Leadership
            </span>
            <h1>Director&apos;s Message</h1>
            <p>
              Fostering academic excellence, innovation, and industry readiness
              at IMS Engineering College.
            </p>
          </div>
        </section>

        <div className="dm-status">
          <Spinner animation="border" role="status" className="dm-spinner" />
          <h2>Loading Director&apos;s Message</h2>
          <p>Please wait while we fetch leadership details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="director-page">
      {/* Hero Banner */}
      <section className="dm-hero">
        <div className="dm-hero-content">
          <span className="dm-hero-eyebrow">
            About IMSEC • Academic Leadership
          </span>
          <h1>Director&apos;s Message</h1>
          <p>
            Fostering academic excellence, innovation, and industry readiness at
            IMS Engineering College.
          </p>

          <div className="dm-hero-meta">
            <span>
              <FaLandmark /> IMS Engineering College
            </span>
            <span>
              <FaAward /> Academic &amp; Research Leadership
            </span>
            <span>
              <FaGraduationCap /> Future-Ready Education
            </span>
          </div>
        </div>
      </section>

      <main className="dm-content">
        <div className="dm-container">
          {error && (
            <div className="dm-error-banner" role="alert">
              <div className="dm-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="dm-retry-btn"
                onClick={fetchDirector}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* Academic Focus Strip */}
          <section
            className="dm-focus-strip"
            aria-label="Academic leadership priorities"
          >
            {DIRECTOR_FOCUS_PILLARS.map((pillar) => (
              <div className="dm-focus-card" key={pillar.label}>
                <div className="dm-focus-icon">{pillar.icon}</div>
                <div>
                  <span className="dm-focus-title">{pillar.label}</span>
                  <span className="dm-focus-sub">{pillar.sub}</span>
                </div>
              </div>
            ))}
          </section>

          {/* Profile & Message Section */}
          <section className="dm-section-card">
            <div className="dm-profile-grid">
              {/* Left Portrait Card */}
              <aside className="dm-portrait-card">
                <div className="dm-portrait-media">
                  {showPhoto ? (
                    <img
                      src={director.imageUrl}
                      alt={directorName}
                      onError={() => setImageFailed(true)}
                    />
                  ) : (
                    <div className="dm-portrait-fallback">
                      <FaLandmark />
                      <span>IMSEC DIRECTOR</span>
                    </div>
                  )}
                </div>

                <div className="dm-portrait-info">
                  <h3>{directorName}</h3>
                  <p className="dm-portrait-role">Director</p>
                  <p className="dm-portrait-org">IMS Engineering College</p>
                </div>

                <div className="dm-badge-strip">
                  <FaAward />
                  <span>Academic Leadership • IMS Engineering College</span>
                </div>

                {linkedinUrl && (
                  <div className="dm-social-bar">
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dm-linkedin-btn"
                    >
                      <FaLinkedinIn />
                      <span>Connect on LinkedIn</span>
                    </a>
                  </div>
                )}
              </aside>

              {/* Right Message Body */}
              <div className="dm-message-body">
                <div className="dm-callout-header">
                  <FaQuoteLeft className="dm-callout-icon" />
                  <div>
                    <h2>Building Future Engineers &amp; Leaders</h2>
                    <span>
                      Empowering students with technical mastery, research
                      curiosity, and strong ethical values.
                    </span>
                  </div>
                </div>

                <span className="dm-section-eyebrow">
                  From the Director&apos;s Desk
                </span>

                <div className="dm-message-paragraphs">
                  {renderMessage(director?.message)}
                </div>

                <div className="dm-focus-tags">
                  {MESSAGE_FOCUS_TAGS.map((tag) => (
                    <span key={tag} className="dm-focus-tag">
                      <FaCheckCircle /> {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Guiding Principles */}
          <section className="dm-section-card">
            <div className="dm-section-head">
              <span className="dm-section-eyebrow">Core Values</span>
              <h2>Our Guiding Principles</h2>
              <p>
                Foundational pillars that shape teaching, innovation, and
                character building across IMS Engineering College.
              </p>
            </div>

            <div className="dm-principles-grid">
              {GUIDING_PRINCIPLES.map((item, index) => (
                <article className="dm-principle-card" key={item.title}>
                  <div className="dm-principle-top">
                    <div className="dm-principle-icon">{item.icon}</div>
                    <span className="dm-principle-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Leadership Quote Banner */}
          <section className="dm-quote-banner">
            <FaQuoteLeft className="dm-quote-banner-icon" />
            <blockquote>
              At our institution, education goes beyond classrooms—it fosters
              innovation, critical thinking, ethical leadership, and a lifelong
              passion for learning.
            </blockquote>
            <cite>— {directorName}</cite>
          </section>

          {/* Bottom CTA Banner */}
          <section className="dm-cta-banner">
            <div className="dm-cta-copy">
              <span className="dm-cta-badge">Shaping Future Innovators</span>
              <h2>Begin Your Journey at IMSEC</h2>
              <p>
                Join IMS Engineering College to experience outcome-driven
                engineering and management education backed by strong placement
                mentorship.
              </p>
            </div>

            <div className="dm-cta-actions">
              <Link to="/Admissions/ApplyforAdmission" className="dm-cta-btn">
                <span>Apply for Admission</span>
                <FaArrowRight />
              </Link>
              <Link to="/about/vision-mission" className="dm-cta-btn-outline">
                <span>Vision &amp; Mission</span>
              </Link>
              <Link to="/about/aboutimsec" className="dm-cta-btn-outline">
                <span>About IMSEC</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default DirectorMessage;

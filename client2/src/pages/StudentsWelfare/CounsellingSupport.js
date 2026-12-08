import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Accordion, Col, Row, Spinner } from "react-bootstrap";
import {
  FaArrowRight,
  FaBookOpen,
  FaCheckCircle,
  FaCompass,
  FaEnvelope,
  FaExclamationCircle,
  FaHandsHelping,
  FaHeart,
  FaLock,
  FaPhone,
  FaSyncAlt,
  FaUserGraduate,
} from "react-icons/fa";

import counsellingSupportService from "../../services/counsellingSupportService";
import "./counsellingSupport.css";

const DEFAULT_DATA = {
  title: "Counselling Support",
  heading: "Student Counselling Support",
  description:
    "The institute provides dedicated, confidential counselling support to help students address academic pressure, personal well-being, campus adjustment, and career-related concerns.",
  counsellorName: "Student Counsellor",
  designation: "Student Counsellor",
  email: "",
  phone: "",
  published: true,
};

const SUPPORT_AREAS = [
  {
    icon: FaBookOpen,
    title: "Academic Guidance",
    desc: "Support for study habits, exam stress management, time planning, and academic focus.",
  },
  {
    icon: FaHeart,
    title: "Personal & Emotional Well-Being",
    desc: "A compassionate, non-judgmental space to navigate stress, anxiety, or personal concerns.",
  },
  {
    icon: FaCompass,
    title: "Career & Goal Clarity",
    desc: "Constructive conversations around career choices, higher studies, and confidence building.",
  },
  {
    icon: FaHandsHelping,
    title: "Campus Adjustment",
    desc: "Helping first-year and residential students adapt smoothly to college routines and peer life.",
  },
];

const COUNSELLING_FAQS = [
  {
    question: "Are student counselling sessions kept confidential?",
    answer:
      "Yes. All counselling conversations are treated with strict privacy and respect to ensure students feel safe and supported.",
  },
  {
    question: "What concerns can students discuss with the counsellor?",
    answer:
      "Students can seek guidance for academic stress, exam anxiety, homesickness, interpersonal challenges, career dilemmas, or personal well-being.",
  },
  {
    question: "How can I schedule a session or reach out?",
    answer:
      "You can connect directly using the contact details listed on this page or approach the Student Welfare / Counsellor desk during working hours.",
  },
];

const CounsellingSupport = () => {
  const [data, setData] = useState(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await counsellingSupportService.getCounsellingSupport();
      const pageData = response?.data?.data || response?.data || response;

      setData({
        ...DEFAULT_DATA,
        ...(pageData || {}),
      });
    } catch (err) {
      console.error("Counselling Support load error:", err);
      setData(DEFAULT_DATA);
      setError(
        err?.message ||
          "Unable to sync live counselling support details right now. Showing standard overview."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="cs-hero">
      <div className="cs-hero-grid">
        <div className="cs-hero-content">
          <span className="cs-hero-eyebrow">Student Welfare</span>
          <h1>{data.title || DEFAULT_DATA.title}</h1>
          <p>
            Dedicated, empathetic guidance helping IMSEC students navigate
            academic demands, personal well-being, campus transition, and career
            growth with confidence.
          </p>

          <div className="cs-hero-actions">
            <button
              type="button"
              className="cs-hero-btn is-primary"
              onClick={() => scrollToSection("cs-counsellor-desk")}
            >
              Connect with Counsellor <FaArrowRight />
            </button>
            <button
              type="button"
              className="cs-hero-btn is-secondary"
              onClick={() => scrollToSection("cs-areas-of-care")}
            >
              Areas of Care
            </button>
            <Link
              to="/student-welfare/medical-support"
              className="cs-hero-btn is-secondary"
            >
              Medical Support
            </Link>
          </div>
        </div>

        <aside
          className="cs-hero-panel"
          aria-label="Counselling Support Highlights"
        >
          <div className="cs-hero-panel-head">
            <span>Student Wellness</span>
            <span className="cs-hero-panel-pill">Confidential Desk</span>
          </div>

          <div className="cs-hero-panel-stats">
            <div className="cs-panel-stat">
              <strong>{SUPPORT_AREAS.length}</strong>
              <span>Care Areas</span>
            </div>
            <div className="cs-panel-stat">
              <strong>{COUNSELLING_FAQS.length}</strong>
              <span>Key FAQs</span>
            </div>
            <div className="cs-panel-stat">
              <strong>Private</strong>
              <span>Sessions</span>
            </div>
          </div>

          <p className="cs-hero-panel-note">
            Safe, non-judgmental campus counselling desk dedicated to emotional
            resilience, academic clarity, and holistic student care.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <main className="counselling-public-page">
        {renderHero()}

        <div className="cs-status">
          <Spinner animation="border" className="cs-spinner" />
          <h2>Loading Counselling Support</h2>
          <p>
            Please wait while we load student counselling support details.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="counselling-public-page">
      {renderHero()}

      <div className="cs-content">
        <div className="cs-container">
          {error && (
            <div className="cs-error-banner" role="alert">
              <div className="cs-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="cs-retry-btn"
                onClick={loadData}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* Overview Card */}
          <section className="cs-section-card">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="cs-section-eyebrow">Student Welfare</span>
                <h2>{data.heading || DEFAULT_DATA.heading}</h2>

                <div className="cs-overview-box">
                  <div className="cs-overview-icon">
                    <FaHeart />
                  </div>
                  <p>{data.description || DEFAULT_DATA.description}</p>
                </div>

                <div className="cs-intro-chips">
                  <span>
                    <FaCheckCircle /> Safe &amp; Confidential Space
                  </span>
                  <span>
                    <FaCheckCircle /> Stress &amp; Time Management
                  </span>
                  <span>
                    <FaCheckCircle /> Personal &amp; Academic Guidance
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="cs-highlight-box">
                  <div className="cs-highlight-icon">
                    <FaLock />
                  </div>
                  <h3>Confidential Care Promise</h3>
                  <p>
                    Every student interaction is handled with empathy, strict
                    privacy, and constructive support—encouraging early and
                    open conversations.
                  </p>
                </div>
              </Col>
            </Row>
          </section>

          {/* Counsellor Profile Card */}
          {data.published !== false && (
            <section className="cs-counsellor-card" id="cs-counsellor-desk">
              <div className="cs-person-icon">
                <FaUserGraduate />
              </div>

              <div className="cs-person-content">
                <span className="cs-section-eyebrow">Counselling Desk</span>
                <h3>{data.counsellorName || DEFAULT_DATA.counsellorName}</h3>

                {data.designation && (
                  <p className="cs-designation">{data.designation}</p>
                )}

                {data.email || data.phone ? (
                  <div className="cs-contact-list">
                    {data.email && (
                      <a
                        href={`mailto:${data.email}`}
                        className="cs-contact-item"
                      >
                        <FaEnvelope />
                        <span>{data.email}</span>
                      </a>
                    )}

                    {data.phone && (
                      <a href={`tel:${data.phone}`} className="cs-contact-item">
                        <FaPhone />
                        <span>{data.phone}</span>
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="cs-contact-note">
                    Students may reach out directly through the Student Welfare
                    office during campus hours for confidential appointments.
                  </p>
                )}
              </div>
            </section>
          )}

          {/* Key Support Areas */}
          <section
            className="cs-section-card cs-section-tint"
            id="cs-areas-of-care"
          >
            <div className="cs-section-head">
              <span className="cs-section-eyebrow">Areas of Care</span>
              <h2>How Counselling Support Helps</h2>
              <p>
                Structured support designed to empower students academically,
                emotionally, and personally throughout their degree journey.
              </p>
            </div>

            <Row className="g-4">
              {SUPPORT_AREAS.map((area) => {
                const Icon = area.icon;
                return (
                  <Col lg={3} md={6} key={area.title}>
                    <div className="cs-area-card">
                      <div className="cs-area-icon">
                        <Icon />
                      </div>
                      <h4>{area.title}</h4>
                      <p>{area.desc}</p>
                    </div>
                  </Col>
                );
              })}
            </Row>
          </section>

          {/* FAQ Section */}
          <section className="cs-section-card">
            <div className="cs-section-head">
              <span className="cs-section-eyebrow">Helpful Information</span>
              <h2>Frequently Asked Questions</h2>
              <p>
                Common questions about confidentiality, scope of support, and
                connecting with the student counsellor.
              </p>
            </div>

            <div className="cs-faq-wrapper">
              <Accordion flush>
                {COUNSELLING_FAQS.map((faq, index) => (
                  <Accordion.Item
                    eventKey={String(index)}
                    key={`cs-faq-${index}`}
                  >
                    <Accordion.Header>{faq.question}</Accordion.Header>
                    <Accordion.Body>{faq.answer}</Accordion.Body>
                  </Accordion.Item>
                ))}
              </Accordion>
            </div>
          </section>

          {/* Bottom Support Callout */}
          <section className="cs-cta-banner">
            <div className="cs-cta-copy">
              <span className="cs-cta-badge">Student Support</span>
              <h3>We Are Here to Support You</h3>
              <p>
                Students are encouraged to seek counselling support early for
                academic concerns, personal challenges, career guidance, or any
                issue affecting their well-being and overall campus experience.
              </p>
            </div>

            <div className="cs-cta-actions">
              <Link
                to="/student-welfare/medical-support"
                className="cs-cta-btn is-gold"
              >
                Medical Support <FaArrowRight />
              </Link>
              <Link
                to="/student-welfare/sports"
                className="cs-cta-btn is-outline"
              >
                Sports Facilities
              </Link>
              <Link to="/student-welfare/gym" className="cs-cta-btn is-outline">
                Campus Gym
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default CounsellingSupport;

import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaAmbulance,
  FaArrowRight,
  FaCheckCircle,
  FaEnvelope,
  FaExclamationCircle,
  FaFirstAid,
  FaHeartbeat,
  FaHospital,
  FaPhone,
  FaShieldAlt,
  FaSyncAlt,
  FaUserMd,
} from "react-icons/fa";

import medicalSupportService from "../../../services/medicalSupportService";
import "./medicalSupport.css";

const DEFAULT_DATA = {
  title: "Medical Support",
  heading: "Student Medical Support",
  description:
    "The institute provides medical support and basic healthcare facilities to students and staff to promote their health, safety, and overall well-being.",
  supportPersonName: "Campus Health Support Team",
  designation: "Medical Support Services",
  email: "medicalsupport@imsec.ac.in",
  phone: "+91-120-4081999",
  medicalFacility:
    "The institute provides basic medical assistance, first-aid facilities, and necessary health support on campus. Students and staff can contact the designated support team whenever medical assistance is required.",
  published: true,
};

const CARE_PILLARS = [
  {
    icon: FaFirstAid,
    title: "First-Aid Readiness",
    desc: "Essential first-aid supplies and immediate primary attention for minor injuries or sudden discomfort.",
  },
  {
    icon: FaHeartbeat,
    title: "Health Support",
    desc: "Responsive campus health monitoring and timely assistance for students and faculty members.",
  },
  {
    icon: FaAmbulance,
    title: "Prompt Medical Coordination",
    desc: "Coordinated assistance and referral support to nearby hospitals when advanced clinical care is needed.",
  },
  {
    icon: FaShieldAlt,
    title: "Safe Campus Environment",
    desc: "Proactive health awareness, sanitation standards, and student safety protocols across campus.",
  },
];

const MedicalSupport = () => {
  const [data, setData] = useState(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMedicalSupport = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await medicalSupportService.getMedicalSupport();
      const pageData = response?.data?.data || response?.data || response;

      if (pageData) {
        setData({
          ...DEFAULT_DATA,
          ...pageData,
        });
      } else {
        setData(DEFAULT_DATA);
      }
    } catch (err) {
      console.error("Medical Support Page Error:", err);
      setData(DEFAULT_DATA);
      setError(
        "Unable to sync live medical support details right now. Showing standard healthcare overview."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMedicalSupport();
  }, [fetchMedicalSupport]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="ms-hero">
      <div className="ms-hero-grid">
        <div className="ms-hero-content">
          <span className="ms-hero-eyebrow">Student Welfare</span>
          <h1>{data.title || DEFAULT_DATA.title}</h1>
          <p>
            Dedicated on-campus healthcare support, first-aid readiness, and
            student health assistance ensuring a safe and caring environment at
            IMSEC.
          </p>

          <div className="ms-hero-actions">
            <button
              type="button"
              className="ms-hero-btn is-primary"
              onClick={() => scrollToSection("ms-support-desk")}
            >
              Contact Health Desk <FaArrowRight />
            </button>
            <button
              type="button"
              className="ms-hero-btn is-secondary"
              onClick={() => scrollToSection("ms-campus-facilities")}
            >
              Campus Facilities
            </button>
            <Link
              to="/student-welfare/counselling-support"
              className="ms-hero-btn is-secondary"
            >
              Counselling Support
            </Link>
          </div>
        </div>

        <aside className="ms-hero-panel" aria-label="Medical Support Snapshot">
          <div className="ms-hero-panel-head">
            <span>Campus Healthcare</span>
            <span className="ms-hero-panel-pill">Health &amp; Safety</span>
          </div>

          <div className="ms-hero-panel-stats">
            <div className="ms-panel-stat">
              <strong>{CARE_PILLARS.length}</strong>
              <span>Care Pillars</span>
            </div>
            <div className="ms-panel-stat">
              <strong>First-Aid</strong>
              <span>Primary Care</span>
            </div>
            <div className="ms-panel-stat">
              <strong>On-Campus</strong>
              <span>Support Desk</span>
            </div>
          </div>

          <p className="ms-hero-panel-note">
            Immediate first-aid care, campus health assistance, and prompt
            referral coordination prioritizing student and staff well-being.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <main className="medical-support-page">
        {renderHero()}

        <div className="ms-status">
          <Spinner animation="border" className="ms-spinner" />
          <h2>Loading Medical Support</h2>
          <p>
            Please wait while we load campus healthcare facilities and support
            details.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="medical-support-page">
      {renderHero()}

      <div className="ms-content">
        <div className="ms-container">
          {error && (
            <div className="ms-error-banner" role="alert">
              <div className="ms-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="ms-retry-btn"
                onClick={fetchMedicalSupport}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* Overview Card */}
          <section className="ms-section-card">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="ms-section-eyebrow">
                  Health &amp; Well-Being
                </span>
                <h2>{data.heading || DEFAULT_DATA.heading}</h2>

                <div className="ms-overview-box">
                  <div className="ms-overview-icon">
                    <FaHeartbeat />
                  </div>
                  <p>{data.description || DEFAULT_DATA.description}</p>
                </div>

                <div className="ms-intro-chips">
                  <span>
                    <FaCheckCircle /> On-Campus Primary Assistance
                  </span>
                  <span>
                    <FaCheckCircle /> Responsive Support Desk
                  </span>
                  <span>
                    <FaCheckCircle /> Health &amp; Safety Priority
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="ms-highlight-box">
                  <div className="ms-highlight-icon">
                    <FaFirstAid />
                  </div>
                  <h3>Prompt Care Readiness</h3>
                  <p>
                    Primary first-aid facilities and rapid campus response
                    protocols ensure timely medical support whenever required.
                  </p>
                </div>
              </Col>
            </Row>
          </section>

          {/* Medical Support Contact Card */}
          {data.published !== false && (
            <section className="ms-contact-card" id="ms-support-desk">
              <div className="ms-contact-icon">
                <FaUserMd />
              </div>

              <div className="ms-contact-content">
                <span className="ms-section-eyebrow">
                  Medical Support Contact
                </span>
                <h3>
                  {data.supportPersonName || DEFAULT_DATA.supportPersonName}
                </h3>

                {data.designation && (
                  <p className="ms-designation">{data.designation}</p>
                )}

                {data.email || data.phone ? (
                  <div className="ms-contact-details">
                    {data.email && (
                      <a
                        href={`mailto:${data.email}`}
                        className="ms-contact-item"
                      >
                        <FaEnvelope />
                        <span>{data.email}</span>
                      </a>
                    )}

                    {data.phone && (
                      <a href={`tel:${data.phone}`} className="ms-contact-item">
                        <FaPhone />
                        <span>{data.phone}</span>
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="ms-contact-note">
                    Students and staff can contact the campus health desk
                    directly during working hours for medical support.
                  </p>
                )}
              </div>
            </section>
          )}

          {/* Facility Highlight & Pillars */}
          <section
            className="ms-section-card ms-section-tint"
            id="ms-campus-facilities"
          >
            <div className="ms-facility-banner">
              <div className="ms-facility-icon">
                <FaHospital />
              </div>
              <div>
                <h3>Medical Facilities &amp; Campus Care</h3>
                <p>{data.medicalFacility || DEFAULT_DATA.medicalFacility}</p>
              </div>
            </div>

            <Row className="g-4">
              {CARE_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <Col lg={3} md={6} key={item.title}>
                    <div className="ms-info-card">
                      <div className="ms-info-icon">
                        <Icon />
                      </div>
                      <h4>{item.title}</h4>
                      <p>{item.desc}</p>
                    </div>
                  </Col>
                );
              })}
            </Row>
          </section>

          {/* Bottom Institutional Callout */}
          <section className="ms-cta-banner">
            <div className="ms-cta-copy">
              <span className="ms-cta-badge">Campus Health Commitment</span>
              <h3>Supporting a Safe &amp; Healthy Campus Community</h3>
              <p>
                In case of sudden illness or medical assistance on campus,
                students and faculty members are encouraged to notify the Campus
                Health Support desk immediately for prompt care.
              </p>
            </div>

            <div className="ms-cta-actions">
              <Link
                to="/student-welfare/counselling-support"
                className="ms-cta-btn is-gold"
              >
                Counselling Support <FaArrowRight />
              </Link>
              <Link
                to="/student-welfare/sports"
                className="ms-cta-btn is-outline"
              >
                Sports Facilities
              </Link>
              <Link to="/student-welfare/gym" className="ms-cta-btn is-outline">
                Campus Gym
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default MedicalSupport;

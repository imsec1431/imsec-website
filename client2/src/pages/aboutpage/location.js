import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import {
  FaLocationDot,
  FaPhone,
  FaEnvelope,
  FaClock,
  FaTrain,
  FaPlane,
  FaRoad,
  FaLocationCrosshairs,
  FaCopy,
  FaCheck,
  FaArrowRight,
  FaCompass,
} from "react-icons/fa6";
import { FaExternalLinkAlt, FaUniversity } from "react-icons/fa";

import "./location.css";

/* ===========================================
   Static Data
=========================================== */

const locationData = {
  address: "NH-09, Adhyatmik Nagar, Ghaziabad, Uttar Pradesh - 201015",
  phone: "0120-4940000",
  phoneHref: "tel:01204940000",
  email: "imsec@imsec.ac.in",
  officeHours: "Monday - Saturday : 08:40 AM - 04:40 PM",
  directionsUrl:
    "https://maps.google.com/?q=IMS+Engineering+College+Ghaziabad",
  map: "https://www.google.com/maps?q=IMS+Engineering+College+Ghaziabad&output=embed",
};

const travelInfo = [
  {
    icon: <FaRoad />,
    badge: "NH-09 EXPRESSWAY",
    title: "By Road",
    description:
      "Located right on NH-09 (Delhi-Meerut Expressway), IMSEC is smoothly accessible from Delhi, Noida, and Ghaziabad.",
  },
  {
    icon: <FaTrain />,
    badge: "APPROX. 12 KM",
    title: "By Railway",
    description:
      "Ghaziabad Junction is the nearest major railway station (~12 km), with direct cabs and auto connectivity to campus.",
  },
  {
    icon: <FaLocationCrosshairs />,
    badge: "RED LINE METRO",
    title: "Nearby Metro",
    description:
      "Shaheed Sthal (New Bus Adda) Metro Station offers convenient rapid metro access connecting Delhi NCR.",
  },
  {
    icon: <FaPlane />,
    badge: "AIR CONNECTIVITY",
    title: "By Air",
    description:
      "Accessible from Hindon Airport (Ghaziabad) and Indira Gandhi International Airport (IGI), New Delhi via expressway.",
  },
];

const Location = () => {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(locationData.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored silently if clipboard API is unavailable
    }
  };

  return (
    <main className="location-page">
      {/* ================= Hero ================= */}
      <section className="location-hero">
        <div className="location-hero-container">
          <div className="hero-content">
            <span className="location-hero-eyebrow">
              CAMPUS LOCATION &amp; DIRECTIONS
            </span>
            <h1>Location &amp; How to Reach</h1>
            <p>
              Located on NH-09, Adhyatmik Nagar, Ghaziabad — well connected to
              Delhi NCR via expressway, rail, and metro corridors.
            </p>
            {/* Home / Contact / Location */}
          </div>

          <div className="location-hero-icon">
            <FaLocationDot />
          </div>
        </div>
      </section>

      {/* ================= Campus Info & Map ================= */}
      <section className="location-details">
        <Container>
          <div className="location-details-shell">
            <Row className="g-4 align-items-stretch">
              <Col lg={5}>
                <div className="location-card">
                  <span className="location-section-badge">CAMPUS ADDRESS</span>
                  <h2>IMS Engineering College</h2>

                  <div className="info-list">
                    <div className="info-item">
                      <div className="info-icon-box">
                        <FaLocationDot />
                      </div>
                      <div>
                        <small>ADDRESS</small>
                        <span>{locationData.address}</span>
                      </div>
                    </div>

                    <div className="info-item">
                      <div className="info-icon-box">
                        <FaPhone />
                      </div>
                      <div>
                        <small>PHONE</small>
                        <a href={locationData.phoneHref}>
                          {locationData.phone}
                        </a>
                      </div>
                    </div>

                    <div className="info-item">
                      <div className="info-icon-box">
                        <FaEnvelope />
                      </div>
                      <div>
                        <small>EMAIL</small>
                        <a href={`mailto:${locationData.email}`}>
                          {locationData.email}
                        </a>
                      </div>
                    </div>

                    <div className="info-item">
                      <div className="info-icon-box">
                        <FaClock />
                      </div>
                      <div>
                        <small>OFFICE HOURS</small>
                        <span>{locationData.officeHours}</span>
                      </div>
                    </div>
                  </div>

                  <div className="location-card-actions">
                    <button
                      type="button"
                      className="location-btn primary"
                      onClick={() =>
                        window.open(locationData.directionsUrl, "_blank")
                      }
                    >
                      Get Directions <FaExternalLinkAlt />
                    </button>

                    <button
                      type="button"
                      className="location-btn secondary"
                      onClick={handleCopyAddress}
                    >
                      {copied ? (
                        <>
                          <FaCheck /> Copied
                        </>
                      ) : (
                        <>
                          <FaCopy /> Copy Address
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </Col>

              <Col lg={7}>
                <div className="map-wrapper">
                  <iframe
                    title="IMSEC Campus Map"
                    src={locationData.map}
                    loading="lazy"
                    allowFullScreen
                  />
                </div>
              </Col>
            </Row>
          </div>
        </Container>
      </section>

      {/* ================= How To Reach (Navy Showcase) ================= */}
      <section className="travel-section">
        <Container>
          <div className="location-section-header text-center">
            <span className="location-hero-eyebrow">CONNECTIVITY</span>
            <h2 className="section-title light centered">How to Reach IMSEC</h2>
            <p className="location-section-subtitle light">
              Seamless multi-modal connectivity from across Delhi NCR and major
              transit hubs.
            </p>
          </div>

          <Row className="g-4">
            {travelInfo.map((item, index) => (
              <Col lg={3} md={6} key={index}>
                <div className="travel-card">
                  <div className="travel-card-top">
                    <div className="travel-icon">{item.icon}</div>
                    <span className="travel-badge">{item.badge}</span>
                  </div>

                  <h4>{item.title}</h4>

                  <p>{item.description}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* ================= Contact Assistance ================= */}
      <section className="contact-section">
        <Container>
          <div className="contact-section-shell">
            <div className="location-section-header text-center">
              <span className="location-section-badge">SUPPORT DESK</span>
              <h2 className="section-title centered">Need Assistance?</h2>
              <p className="location-section-subtitle">
                Reach out to our campus helpdesk for admission visits, route
                guidance, or administrative inquiries.
              </p>
            </div>

            <Row className="g-4">
              <Col lg={4} md={6}>
                <a href={locationData.phoneHref} className="contact-card">
                  <div className="contact-icon">
                    <FaPhone />
                  </div>

                  <h4>Call Us</h4>

                  <p>{locationData.phone}</p>
                </a>
              </Col>

              <Col lg={4} md={6}>
                <a
                  href={`mailto:${locationData.email}`}
                  className="contact-card"
                >
                  <div className="contact-icon">
                    <FaEnvelope />
                  </div>

                  <h4>Email Us</h4>

                  <p>{locationData.email}</p>
                </a>
              </Col>

              <Col lg={4} md={12}>
                <a
                  href={locationData.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-card"
                >
                  <div className="contact-icon">
                    <FaLocationDot />
                  </div>

                  <h4>Campus Address</h4>

                  <p>NH-09, Adhyatmik Nagar, Ghaziabad, Uttar Pradesh</p>
                </a>
              </Col>
            </Row>
          </div>
        </Container>
      </section>

      {/* ================= CTA ================= */}
      <section className="cta-section location-cta-section">
        <Container>
          <div className="location-cta-inner">
            <div className="location-cta-icon">
              <FaUniversity />
            </div>

            <span className="location-cta-badge">CAMPUS VISIT</span>

            <h2>Visit Our Campus</h2>

            <p>
              Experience world-class infrastructure, vibrant campus life, modern
              laboratories, and an inspiring learning environment at IMSEC.
            </p>

            <div className="location-cta-actions">
              <button
                type="button"
                className="location-cta-btn primary"
                onClick={() =>
                  window.open(locationData.directionsUrl, "_blank")
                }
              >
                <FaCompass /> Get Directions
              </button>

              <Link to="/about/ContactUs" className="location-cta-btn secondary">
                Contact Us <FaArrowRight />
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
};

export default Location;

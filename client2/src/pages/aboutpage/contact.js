import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col, Form } from "react-bootstrap";
import {
  FaLocationDot,
  FaPhone,
  FaEnvelope,
  FaClock,
  FaPaperPlane,
  FaArrowRight,
  FaCircleCheck,
  FaCircleExclamation,
} from "react-icons/fa6";
import { FaUniversity, FaCompass } from "react-icons/fa";

import "./contact.css";
import { sendMessage } from "../../services/contactService";

const ContactUs = () => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const handleChange = (e) => {
    if (status.text) {
      setStatus({ type: "", text: "" });
    }
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      return setStatus({ type: "error", text: "Please enter your full name." });
    }

    if (!formData.email.trim()) {
      return setStatus({
        type: "error",
        text: "Please enter a valid email address.",
      });
    }

    if (!formData.phone.trim()) {
      return setStatus({
        type: "error",
        text: "Please enter your phone number.",
      });
    }

    if (!formData.subject.trim()) {
      return setStatus({ type: "error", text: "Please enter a subject." });
    }

    if (!formData.message.trim()) {
      return setStatus({ type: "error", text: "Please write your message." });
    }

    try {
      setLoading(true);
      setStatus({ type: "", text: "" });

      await sendMessage(formData);

      setStatus({
        type: "success",
        text: "Thank you! Your message has been sent successfully. Our team will reach out shortly.",
      });

      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      console.error("Contact form error:", error);

      setStatus({
        type: "error",
        text:
          error?.response?.data?.message ||
          "Something went wrong while sending your message. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const scrollToForm = () => {
    const target = document.getElementById("contact-form-section");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main className="contact-page">
      {/* ================= HERO ================= */}
      <section className="contact-hero" aria-labelledby="contact-hero-title">
        <div className="contact-hero-grid">
          <div className="contact-hero-content">
            <span className="contact-hero-eyebrow">
              About IMSEC • Helpdesk
            </span>
            <h1 id="contact-hero-title">Contact Us</h1>
            <p>
              Have questions about admissions, academic programmes, placements,
              or campus visits? Reach out directly to our admissions and
              administrative team at IMS Engineering College, Ghaziabad.
            </p>

            <div className="contact-hero-actions">
              <button
                type="button"
                className="contact-hero-btn is-primary"
                onClick={scrollToForm}
              >
                <span>Send a Message</span>
                <FaArrowRight aria-hidden="true" />
              </button>

              <a
                href="tel:01204940000"
                className="contact-hero-btn is-secondary"
              >
                Call 0120-4940000
              </a>

              <a
                href="mailto:imsec@imsec.ac.in"
                className="contact-hero-btn is-secondary"
              >
                Email Desk
              </a>

              <Link
                to="/about/Location"
                className="contact-hero-btn is-secondary"
              >
                Location Map
              </Link>
            </div>
          </div>

          <aside
            className="contact-hero-panel"
            aria-label="Campus Contact Snapshot"
          >
            <div className="contact-hero-panel-head">
              <span>Campus Helpdesk</span>
              <span className="contact-hero-panel-pill">Mon–Sat</span>
            </div>

            <div className="contact-hero-panel-stats">
              <div className="contact-hero-stat">
                <strong>4</strong>
                <span>Channels</span>
              </div>
              <div className="contact-hero-stat">
                <strong>Mon–Sat</strong>
                <span>Days</span>
              </div>
              <div className="contact-hero-stat">
                <strong>NH-09</strong>
                <span>Campus</span>
              </div>
            </div>

            <p className="contact-hero-panel-note">
              Office hours: Monday – Saturday, 08:40 AM – 04:40 PM. Call
              0120-4940000 or email imsec@imsec.ac.in for inquiry support.
            </p>
          </aside>
        </div>
      </section>

      {/* ================= CONTACT INFO CARDS ================= */}
      <section className="contact-info">
        <Container>
          <Row className="g-4">
            <Col lg={3} md={6}>
              <a
                href="https://maps.google.com/?q=IMS+Engineering+College+Ghaziabad"
                target="_blank"
                rel="noopener noreferrer"
                className="info-card"
              >
                <div className="info-icon">
                  <FaLocationDot />
                </div>

                <h4>Campus Address</h4>

                <p>NH-09, Adhyatmik Nagar, Ghaziabad, Uttar Pradesh - 201015</p>
              </a>
            </Col>

            <Col lg={3} md={6}>
              <a href="tel:01204940000" className="info-card">
                <div className="info-icon">
                  <FaPhone />
                </div>

                <h4>Phone</h4>

                <p>0120-4940000</p>
              </a>
            </Col>

            <Col lg={3} md={6}>
              <a href="mailto:imsec@imsec.ac.in" className="info-card">
                <div className="info-icon">
                  <FaEnvelope />
                </div>

                <h4>Email</h4>

                <p>imsec@imsec.ac.in</p>
              </a>
            </Col>

            <Col lg={3} md={6}>
              <div className="info-card">
                <div className="info-icon">
                  <FaClock />
                </div>

                <h4>Office Hours</h4>

                <p>
                  Monday - Saturday
                  <br />
                  08:40 AM - 04:40 PM
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* ================= CONTACT FORM & MAP ================= */}
      <section id="contact-form-section" className="contact-form-section">
        <Container>
          <div className="contact-form-shell">
            <Row className="g-4 align-items-stretch">
              <Col lg={6}>
                <div className="contact-form-panel">
                  <span className="contact-section-badge">GET IN TOUCH</span>

                  <h2 className="section-title">Send Us a Message</h2>

                  <p className="contact-form-lead">
                    Fill out the inquiry form below and our campus desk will get
                    back to you promptly.
                  </p>

                  {status.text && (
                    <div
                      className={`contact-status-banner ${status.type}`}
                      role="alert"
                    >
                      {status.type === "success" ? (
                        <FaCircleCheck />
                      ) : (
                        <FaCircleExclamation />
                      )}
                      <span>{status.text}</span>
                    </div>
                  )}

                  <Form onSubmit={handleSubmit}>
                    <Row className="g-3">
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label className="contact-input-label">
                            Full Name
                          </Form.Label>
                          <Form.Control
                            type="text"
                            name="name"
                            placeholder="Enter your name"
                            value={formData.name}
                            onChange={handleChange}
                          />
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group>
                          <Form.Label className="contact-input-label">
                            Email Address
                          </Form.Label>
                          <Form.Control
                            type="email"
                            name="email"
                            placeholder="Enter email address"
                            value={formData.email}
                            onChange={handleChange}
                          />
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group>
                          <Form.Label className="contact-input-label">
                            Phone Number
                          </Form.Label>
                          <Form.Control
                            type="text"
                            name="phone"
                            placeholder="Enter phone number"
                            value={formData.phone}
                            onChange={handleChange}
                          />
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group>
                          <Form.Label className="contact-input-label">
                            Subject
                          </Form.Label>
                          <Form.Control
                            type="text"
                            name="subject"
                            placeholder="Inquiry subject"
                            value={formData.subject}
                            onChange={handleChange}
                          />
                        </Form.Group>
                      </Col>

                      <Col xs={12}>
                        <Form.Group>
                          <Form.Label className="contact-input-label">
                            Message
                          </Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={4}
                            name="message"
                            placeholder="Write your message here..."
                            value={formData.message}
                            onChange={handleChange}
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <button
                      type="submit"
                      className="contact-submit-btn"
                      disabled={loading}
                    >
                      <FaPaperPlane />
                      {loading ? "Sending Message..." : "Send Message"}
                    </button>
                  </Form>
                </div>
              </Col>

              <Col lg={6}>
                <div className="map-box">
                  <iframe
                    title="IMSEC Location Map"
                    src="https://www.google.com/maps?q=IMS+Engineering+College+Ghaziabad&output=embed"
                    loading="lazy"
                    allowFullScreen
                  />
                </div>
              </Col>
            </Row>
          </div>
        </Container>
      </section>

      {/* ================= CTA ================= */}
      <section className="contact-cta">
        <Container>
          <div className="contact-cta-inner">
            <div className="contact-cta-icon">
              <FaUniversity />
            </div>

            <span className="contact-cta-badge">CAMPUS VISIT</span>

            <h2>Visit Our Campus Today</h2>

            <p>
              We&apos;d love to welcome you to IMSEC. Schedule a campus visit and
              experience our world-class infrastructure, faculty, and vibrant
              student life.
            </p>

            <div className="contact-cta-actions">
              <Link to="/about/Location" className="contact-cta-btn primary">
                <FaCompass /> Location &amp; Directions
              </Link>
              <Link to="/about/Campus" className="contact-cta-btn secondary">
                Explore Campus <FaArrowRight />
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
};

export default ContactUs;

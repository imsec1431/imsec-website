import React, { useCallback, useEffect, useState } from "react";
import { Modal, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaExclamationCircle,
  FaExpand,
  FaExternalLinkAlt,
  FaLandmark,
  FaSearchMinus,
  FaSearchPlus,
  FaSitemap,
  FaSyncAlt,
  FaUndo,
  FaUniversity,
  FaUsersCog,
} from "react-icons/fa";

import "./IMSGroupImage.css";
import { fetchIMSGroupImage } from "../../services/imsGroupImageService";

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 2.25;
const ZOOM_STEP = 0.25;

const GOVERNANCE_LINKS = [
  {
    icon: <FaLandmark />,
    title: "IMS Society",
    description:
      "Learn about the founding society guiding IMS institutions toward academic excellence.",
    to: "/about/IMSSociety",
    cta: "View IMS Society",
  },
  {
    icon: <FaUsersCog />,
    title: "Governing Body",
    description:
      "Meet the statutory board overseeing strategic direction, policies, and standards.",
    to: "/about/GoverningBody",
    cta: "View Governing Body",
  },
  {
    icon: <FaUniversity />,
    title: "Executive Council",
    description:
      "Explore the academic and administrative leadership driving institutional operations.",
    to: "/about/ExecutiveCouncil",
    cta: "View Executive Council",
  },
];

const IMSGroupImage = () => {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [zoom, setZoom] = useState(1);
  const [showFullModal, setShowFullModal] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const loadPage = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setImageFailed(false);

      const result = await fetchIMSGroupImage();
      setPage(result?.data || null);
    } catch (err) {
      console.error("IMS Group Image error:", err);
      setError(err?.message || "Unable to load organizational chart details.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(MAX_ZOOM, Number((prev + ZOOM_STEP).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(MIN_ZOOM, Number((prev - ZOOM_STEP).toFixed(2))));
  };

  const handleZoomReset = () => {
    setZoom(1);
  };

  const pageTitle = page?.title || "Organizational Chart";
  const paragraphs = String(page?.description || "")
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (loading) {
    return (
      <main className="ims-group-image-page">
        <section className="oc-hero">
          <div className="oc-hero-content">
            <span className="oc-hero-eyebrow">
              About IMSEC • Governance Structure
            </span>
            <h1>Organizational Chart</h1>
            <p>
              Institutional hierarchy, leadership structure, and academic
              governance framework of IMS Engineering College.
            </p>
          </div>
        </section>

        <div className="oc-status">
          <Spinner animation="border" role="status" className="oc-spinner" />
          <h2>Loading Organizational Chart</h2>
          <p>Please wait while we fetch the governance structure...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="ims-group-image-page">
      {/* Hero Banner */}
      <section className="oc-hero">
        <div className="oc-hero-content">
          <span className="oc-hero-eyebrow">
            About IMSEC • Governance Structure
          </span>
          <h1>{pageTitle}</h1>
          <p>
            Institutional hierarchy, administrative leadership, and academic
            governance framework of IMS Engineering College.
          </p>

          <div className="oc-hero-meta">
            <span>
              <FaSitemap /> Institutional Organogram
            </span>
            <span>
              <FaLandmark /> IMS Society
            </span>
            <span>
              <FaUsersCog /> Transparent Governance
            </span>
          </div>
        </div>
      </section>

      <div className="oc-content">
        <div className="oc-container">
          {error && (
            <div className="oc-error-banner" role="alert">
              <div className="oc-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button type="button" className="oc-retry-btn" onClick={loadPage}>
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {!error && !page && (
            <section className="oc-section-card oc-empty-card">
              <FaUniversity />
              <h2>Information Unavailable</h2>
              <p>
                Organizational chart details are currently unavailable and will
                be updated soon.
              </p>
            </section>
          )}

          {page && (
            <>
              {/* Overview Description */}
              {paragraphs.length > 0 && (
                <section className="oc-section-card">
                  <span className="oc-section-eyebrow">
                    Institutional Framework
                  </span>
                  <h2>About the Organizational Structure</h2>
                  <div className="oc-desc-paragraphs">
                    {paragraphs.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                </section>
              )}

              {/* Interactive Chart Viewer */}
              <section className="oc-section-card oc-chart-card">
                <div className="oc-chart-head">
                  <div>
                    <span className="oc-section-eyebrow">Official Organogram</span>
                    <h2>{pageTitle}</h2>
                  </div>

                  {page.image && !imageFailed && (
                    <div className="oc-chart-controls">
                      <div className="oc-zoom-group" role="group" aria-label="Chart zoom controls">
                        <button
                          type="button"
                          onClick={handleZoomOut}
                          disabled={zoom <= MIN_ZOOM}
                          aria-label="Zoom out"
                          title="Zoom out"
                        >
                          <FaSearchMinus />
                        </button>
                        <span className="oc-zoom-label">
                          {Math.round(zoom * 100)}%
                        </span>
                        <button
                          type="button"
                          onClick={handleZoomIn}
                          disabled={zoom >= MAX_ZOOM}
                          aria-label="Zoom in"
                          title="Zoom in"
                        >
                          <FaSearchPlus />
                        </button>
                        {zoom !== 1 && (
                          <button
                            type="button"
                            onClick={handleZoomReset}
                            aria-label="Reset zoom"
                            title="Reset zoom"
                          >
                            <FaUndo />
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        className="oc-action-btn"
                        onClick={() => setShowFullModal(true)}
                      >
                        <FaExpand />
                        <span>Full View</span>
                      </button>

                      <a
                        href={page.image}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="oc-action-btn is-gold"
                      >
                        <span>Open Image</span>
                        <FaExternalLinkAlt />
                      </a>
                    </div>
                  )}
                </div>

                {page.image && !imageFailed ? (
                  <div className="oc-chart-viewport">
                    <div
                      className="oc-chart-canvas"
                      style={{ width: `${Math.round(zoom * 100)}%` }}
                    >
                      <img
                        src={page.image}
                        alt={page.imageAlt || pageTitle}
                        onError={() => setImageFailed(true)}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="oc-chart-placeholder">
                    <FaSitemap />
                    <h3>Organizational Chart Image Unavailable</h3>
                    <p>
                      The chart image could not be displayed right now. Please try
                      reloading or check back shortly.
                    </p>
                  </div>
                )}
              </section>
            </>
          )}

          {/* Related Governance Bodies */}
          <section className="oc-section-card">
            <div className="oc-section-head">
              <span className="oc-section-eyebrow">Leadership &amp; Councils</span>
              <h2>Related Governance Bodies</h2>
              <p>
                Explore the statutory bodies and leadership councils guiding
                academics, administration, and institutional growth.
              </p>
            </div>

            <div className="oc-pillars-grid">
              {GOVERNANCE_LINKS.map((item) => (
                <article className="oc-pillar-card" key={item.title}>
                  <div className="oc-pillar-icon">{item.icon}</div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <Link to={item.to} className="oc-pillar-link">
                    <span>{item.cta}</span>
                    <FaArrowRight />
                  </Link>
                </article>
              ))}
            </div>
          </section>

          {/* Bottom CTA */}
          <section className="oc-cta-banner">
            <div className="oc-cta-copy">
              <span className="oc-cta-badge">IMS Engineering College</span>
              <h2>Discover Our Institutional Heritage</h2>
              <p>
                Learn more about IMSEC&apos;s vision, accreditation milestones,
                and campus ecosystem in Ghaziabad.
              </p>
            </div>

            <div className="oc-cta-actions">
              <Link to="/about/aboutimsec" className="oc-cta-btn">
                <span>About IMSEC</span>
                <FaArrowRight />
              </Link>
              <Link to="/about/ContactUs" className="oc-cta-btn-outline">
                <span>Contact Us</span>
              </Link>
            </div>
          </section>
        </div>
      </div>

      {/* Full Screen Chart Modal */}
      <Modal
        show={showFullModal}
        onHide={() => setShowFullModal(false)}
        size="xl"
        centered
        dialogClassName="oc-full-modal"
      >
        <Modal.Header closeButton className="oc-modal-header">
          <div>
            <span className="oc-modal-eyebrow">Official Organogram</span>
            <Modal.Title className="oc-modal-title">{pageTitle}</Modal.Title>
          </div>
        </Modal.Header>

        <Modal.Body className="oc-modal-body">
          {page?.image && (
            <div className="oc-modal-image">
              <img src={page.image} alt={page.imageAlt || pageTitle} />
            </div>
          )}

          {paragraphs.length > 0 && (
            <div className="oc-modal-desc">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          )}
        </Modal.Body>
      </Modal>
    </main>
  );
};

export default IMSGroupImage;

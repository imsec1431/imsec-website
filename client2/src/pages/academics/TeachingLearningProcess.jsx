import React, { useCallback, useEffect, useState } from "react";
import { Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBookOpen,
  FaChevronLeft,
  FaChevronRight,
  FaExpand,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";

import { getTeachingLearningProcesses } from "../../services/teachingLearningProcessService";

import "./TeachingLearningProcess.css";

const TeachingLearningProcess = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(null);

  /* =========================================================
     LOAD PUBLIC DATA
  ========================================================= */

  const loadTeachingLearningProcesses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getTeachingLearningProcesses();
      const data = Array.isArray(response?.data) ? response.data : [];

      const sortedData = [...data].sort(
        (a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0),
      );

      setItems(sortedData);
    } catch (err) {
      console.error("Teaching Learning Process public loading error:", err);
      setError(
        err?.response?.data?.message ||
          "Unable to load teaching learning process.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeachingLearningProcesses();
  }, [loadTeachingLearningProcesses]);

  /* =========================================================
     MODAL CONTROLS
  ========================================================= */

  const closePreview = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  const showPrevImage = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev - 1 + items.length) % items.length;
    });
  }, [items.length]);

  const showNextImage = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev + 1) % items.length;
    });
  }, [items.length]);

  /* =========================================================
     KEYBOARD NAVIGATION
  ========================================================= */

  useEffect(() => {
    if (selectedIndex === null) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closePreview();
      } else if (event.key === "ArrowLeft") {
        showPrevImage();
      } else if (event.key === "ArrowRight") {
        showNextImage();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex, closePreview, showPrevImage, showNextImage]);

  /* =========================================================
     BODY SCROLL LOCK
  ========================================================= */

  useEffect(() => {
    if (selectedIndex !== null) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedIndex]);

  const selectedItem =
    selectedIndex !== null ? items[selectedIndex] || null : null;

  const scrollToGallery = () => {
    const el = document.getElementById("tlp-gallery-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main className="publicTeachingLearningPage">
      {/* =====================================================
          HERO (Solid #002147 + 2-Col Pedagogy Snapshot, 90% Width)
      ===================================================== */}

      <section className="publicTeachingLearningHero">
        <div className="tlp-hero-grid">
          <div className="publicTeachingLearningHeroContainer">
            <span className="publicTeachingLearningEyebrow">
              ACADEMICS • PEDAGOGY &amp; INNOVATION
            </span>

            <h1>Teaching Learning Process</h1>

            <p className="tlp-hero-subtitle">
              Outcome-Based Education, Experiential Labs &amp; Active Learning
            </p>

            <p className="tlp-hero-lead">
              Explore the structured teaching and learning practices, hands-on
              laboratory pedagogy, continuous mentoring, and outcome-based
              academic frameworks that support student excellence and innovation
              at IMS Engineering College.
            </p>

            <div className="tlp-hero-actions">
              <button
                type="button"
                className="tlp-hero-btn is-primary"
                onClick={scrollToGallery}
              >
                <span>Explore Highlights</span>
                <FaArrowRight />
              </button>
              <Link to="/Academics/courses" className="tlp-hero-btn is-secondary">
                <span>Offered Courses</span>
              </Link>
              <Link
                to="/Academics/AcademicCoordinators"
                className="tlp-hero-btn is-secondary"
              >
                <span>Academic Coordinators</span>
              </Link>
              <Link
                to="/Academics/AcademicCalendar"
                className="tlp-hero-btn is-secondary"
              >
                <span>Academic Calendar</span>
              </Link>
            </div>
          </div>

          <aside
            className="tlp-hero-panel"
            aria-label="Teaching Learning Process Overview"
          >
            <div className="tlp-hero-panel-head">
              <span>PEDAGOGY SNAPSHOT</span>
              <span className="tlp-hero-panel-pill">OBE FRAMEWORK</span>
            </div>

            <div className="tlp-hero-panel-stats">
              <div className="tlp-panel-stat">
                <strong>{items.length}</strong>
                <span>Highlights</span>
              </div>
              <div className="tlp-panel-stat">
                <strong>OBE</strong>
                <span>Methodology</span>
              </div>
              <div className="tlp-panel-stat">
                <strong>HD</strong>
                <span>Gallery View</span>
              </div>
            </div>

            <p className="tlp-hero-panel-note">
              Click any visual showcase card below to inspect process diagrams
              in full-screen lightbox view with keyboard navigation.
            </p>
          </aside>
        </div>
      </section>

      <div className="publicTeachingLearningContainer" id="tlp-gallery-section">
        {/* =====================================================
            CONTENT
        ===================================================== */}

        <section className="publicTeachingLearningSection">
          {loading && (
            <div className="publicTeachingLearningLoading">
              <Spinner animation="border" />
              <p>Loading teaching learning activities...</p>
            </div>
          )}

          {!loading && error && (
            <div className="publicTeachingLearningError">
              <FaBookOpen />
              <p>{error}</p>
              <button
                type="button"
                className="publicTeachingLearningRetryBtn"
                onClick={loadTeachingLearningProcesses}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {!loading && !error && items.length === 0 && (
            <div className="publicTeachingLearningEmpty">
              <div className="publicTeachingLearningEmptyIcon">
                <FaBookOpen />
              </div>

              <h3>No Activities Available</h3>

              <p>Teaching learning process activities will be displayed here.</p>
            </div>
          )}

          {!loading && !error && items.length > 0 && (
            <div className="publicTeachingLearningGrid">
              {items.map((item, index) => (
                <article
                  className="publicTeachingLearningCard"
                  key={item._id || index}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedIndex(index)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedIndex(index);
                    }
                  }}
                >
                  <div className="publicTeachingLearningImage">
                    <img
                      src={item.image}
                      alt={`Teaching Learning Process ${index + 1}`}
                      loading="lazy"
                    />

                    <div className="publicTeachingLearningImageOverlay">
                      <div className="publicTeachingLearningExpand">
                        <FaExpand />
                      </div>

                      <span>View Full Image</span>
                    </div>
                  </div>

                  <div className="publicTeachingLearningCardBottom">
                    <div className="publicTeachingLearningCardTitle">
                      <span>Academic Activity</span>
                      <h3>Teaching Learning Process</h3>
                    </div>

                    <span className="publicTeachingLearningCardIndex">
                      #{String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* =====================================================
          FULL IMAGE LIGHTBOX MODAL
      ===================================================== */}

      {selectedItem && (
        <div
          className="publicTeachingLearningModal"
          role="dialog"
          aria-modal="true"
          aria-label="Teaching Learning Process image preview"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closePreview();
            }
          }}
        >
          <button
            type="button"
            className="publicTeachingLearningModalClose"
            onClick={closePreview}
            aria-label="Close image"
          >
            <FaTimes />
          </button>

          {items.length > 1 && (
            <button
              type="button"
              className="publicTeachingLearningModalNav prev"
              onClick={showPrevImage}
              aria-label="Previous image"
            >
              <FaChevronLeft />
            </button>
          )}

          <div className="publicTeachingLearningModalImage">
            <img
              src={selectedItem.image}
              alt={`Teaching Learning Process ${selectedIndex + 1}`}
            />
          </div>

          {items.length > 1 && (
            <button
              type="button"
              className="publicTeachingLearningModalNav next"
              onClick={showNextImage}
              aria-label="Next image"
            >
              <FaChevronRight />
            </button>
          )}

          <div className="publicTeachingLearningModalCounter">
            Image {selectedIndex + 1} of {items.length}
          </div>
        </div>
      )}
    </main>
  );
};

export default TeachingLearningProcess;

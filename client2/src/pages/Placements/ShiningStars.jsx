import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaBuilding,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaExclamationCircle,
  FaExpand,
  FaExternalLinkAlt,
  FaSyncAlt,
  FaTimes,
  FaTrophy,
} from "react-icons/fa";
import { getPublishedShiningStars } from "../../services/shiningStarService";
import "./ShiningStars.css";

const ShiningStars = () => {
  const [stars, setStars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [batchFilter, setBatchFilter] = useState("All");
  const [sortBy, setSortBy] = useState("order");
  const [selectedIndex, setSelectedIndex] = useState(null);

  const loadStars = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublishedShiningStars();
      const data = Array.isArray(response?.data) ? response.data : [];

      const cleaned = [...data]
        .filter((item) => item?.isPublished !== false && item?.image)
        .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));

      setStars(cleaned);
    } catch (err) {
      console.error("Load public shining stars error:", err);
      setError(
        err?.response?.data?.message ||
          "Unable to load Shining Stars right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStars();
  }, [loadStars]);

  const batchOptions = useMemo(() => {
    const counts = {};
    for (const s of stars) {
      const b = s.batch?.trim();
      if (b) {
        counts[b] = (counts[b] || 0) + 1;
      }
    }
    const sortedKeys = Object.keys(counts).sort((a, b) =>
      b.localeCompare(a, undefined, { numeric: true })
    );
    return [
      { label: "All", count: stars.length },
      ...sortedKeys.map((label) => ({ label, count: counts[label] })),
    ];
  }, [stars]);

  const filteredStars = useMemo(() => {
    const base =
      batchFilter === "All"
        ? stars
        : stars.filter((s) => s.batch?.trim() === batchFilter);

    if (sortBy === "newest-batch") {
      return [...base].sort((a, b) =>
        String(b.batch || "").localeCompare(String(a.batch || ""), undefined, {
          numeric: true,
        })
      );
    }

    if (sortBy === "oldest-batch") {
      return [...base].sort((a, b) =>
        String(a.batch || "").localeCompare(String(b.batch || ""), undefined, {
          numeric: true,
        })
      );
    }

    return base;
  }, [stars, batchFilter, sortBy]);

  const selectedStar =
    selectedIndex !== null && filteredStars[selectedIndex]
      ? filteredStars[selectedIndex]
      : null;

  const handleNext = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || filteredStars.length === 0) return null;
      return (prev + 1) % filteredStars.length;
    });
  }, [filteredStars.length]);

  const handlePrev = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || filteredStars.length === 0) return null;
      return (prev - 1 + filteredStars.length) % filteredStars.length;
    });
  }, [filteredStars.length]);

  useEffect(() => {
    if (selectedIndex === null) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedIndex(null);
      } else if (event.key === "ArrowRight") {
        handleNext();
      } else if (event.key === "ArrowLeft") {
        handlePrev();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex, handleNext, handlePrev]);

  const scrollToGallery = () => {
    const el = document.getElementById("shining-stars-gallery");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="shining-stars-hero">
      <div className="shining-hero-grid">
        <div className="shining-stars-heading">
          <span className="shining-hero-eyebrow">
            Student Achievements &amp; Hall of Fame
          </span>
          <h1>Shining Stars</h1>
          <p>
            Celebrating the outstanding placements, corporate offers, and
            distinguished achievements of IMS Engineering College students.
          </p>

          <div className="shining-hero-actions">
            <button
              type="button"
              className="shining-hero-btn is-primary"
              onClick={scrollToGallery}
            >
              <FaTrophy /> Explore Achievers
            </button>
            <Link
              to="/Placements/PlacementsRecords"
              className="shining-hero-btn is-secondary"
            >
              Placement Records <FaArrowRight />
            </Link>
            <Link
              to="/Placements/OurRecruiters"
              className="shining-hero-btn is-secondary"
            >
              <FaBuilding /> Our Recruiters
            </Link>
          </div>
        </div>

        <aside
          className="shining-hero-panel"
          aria-label="Shining Stars Snapshot"
        >
          <div className="shining-hero-panel-head">
            <span>Hall of Fame</span>
            <span className="shining-hero-panel-pill">Achievers</span>
          </div>

          <div className="shining-hero-panel-stats">
            <div className="shining-panel-stat">
              <strong>{stars.length}</strong>
              <span>Posters</span>
            </div>
            <div className="shining-panel-stat">
              <strong>{Math.max(batchOptions.length - 1, 0)}</strong>
              <span>Batches</span>
            </div>
            <div className="shining-panel-stat">
              <strong>{batchOptions[1]?.label || "Live"}</strong>
              <span>Latest Batch</span>
            </div>
          </div>

          <p className="shining-hero-panel-note">
            High-resolution placement recognition posters spotlighting milestone
            corporate selections and top career breakthroughs at IMSEC.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <main className="shining-stars-page">
        {renderHero()}

        <div className="shining-stars-loading">
          <Spinner animation="border" role="status" />
          <h3>Loading Shining Stars...</h3>
          <p>Fetching featured student achievement posters.</p>
        </div>
      </main>
    );
  }

  return (
    <>
      <main className="shining-stars-page">
        {/* ================= Hero Banner (Solid #002147 Navy + 2-Col Snapshot Panel) ================= */}
        {renderHero()}

        {/* ================= Main Content Area (90% Width) ================= */}
        <div className="shining-stars-content">
          <div className="shining-stars-container">
            {error && (
              <div className="shining-error-banner" role="alert">
                <div className="shining-error-text">
                  <FaExclamationCircle />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  className="shining-retry-btn"
                  onClick={loadStars}
                >
                  <FaSyncAlt /> Retry
                </button>
              </div>
            )}

            {/* ================= Gallery Section ================= */}
            <section id="shining-stars-gallery" className="shining-section">
              <div className="shining-section-head-row">
                <div className="shining-section-intro">
                  <span className="shining-section-eyebrow">
                    Placement Roll of Honour
                  </span>
                  <h2>Featured Student Achievers</h2>
                  <p>
                    Click any card to view the full-resolution achievement
                    poster and batch details.
                  </p>
                </div>

                <div className="shining-head-controls">
                  <div className="shining-count-chip">
                    <FaAward />
                    <span>
                      Showing <strong>{filteredStars.length}</strong> of{" "}
                      {stars.length}
                    </span>
                  </div>

                  {stars.length > 1 && (
                    <select
                      className="shining-sort-select"
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value);
                        setSelectedIndex(null);
                      }}
                      aria-label="Sort shining stars"
                    >
                      <option value="order">Featured Order</option>
                      <option value="newest-batch">Newest Batch</option>
                      <option value="oldest-batch">Oldest Batch</option>
                    </select>
                  )}
                </div>
              </div>

              {batchOptions.length > 2 && (
                <div className="shining-batch-pills">
                  {batchOptions.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      className={`shining-batch-pill ${
                        batchFilter === opt.label ? "is-active" : ""
                      }`}
                      onClick={() => {
                        setBatchFilter(opt.label);
                        setSelectedIndex(null);
                      }}
                    >
                      {opt.label === "All"
                        ? "All Batches"
                        : `Batch ${opt.label}`}
                      <span>{opt.count}</span>
                    </button>
                  ))}

                  {(batchFilter !== "All" || sortBy !== "order") && (
                    <button
                      type="button"
                      className="shining-reset-btn"
                      onClick={() => {
                        setBatchFilter("All");
                        setSortBy("order");
                        setSelectedIndex(null);
                      }}
                    >
                      <FaTimes /> Reset
                    </button>
                  )}
                </div>
              )}

              {filteredStars.length === 0 ? (
                <div className="shining-stars-empty">
                  <FaTrophy />
                  <h3>
                    {stars.length === 0
                      ? "No Shining Stars Available Yet"
                      : "No Matching Records Found"}
                  </h3>
                  <p>
                    {stars.length === 0
                      ? "Featured student achievements will appear here once published."
                      : "Try switching back to All Batches to view every achiever."}
                  </p>
                  {batchFilter !== "All" && (
                    <button
                      type="button"
                      className="shining-retry-btn mt-2"
                      onClick={() => setBatchFilter("All")}
                    >
                      Show All Batches
                    </button>
                  )}
                </div>
              ) : (
                <div className="shining-stars-grid">
                  {filteredStars.map((star, index) => (
                    <article
                      key={star._id || `star-${index}`}
                      className="shining-star-card"
                      onClick={() => setSelectedIndex(index)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedIndex(index);
                        }
                      }}
                      aria-label={`View ${star.imageAlt || "Shining Star"}`}
                    >
                      {/* Uncropped Poster Image (object-fit: contain) */}
                      <div className="shining-star-image-wrapper">
                        <img
                          src={star.image}
                          alt={star.imageAlt || "IMSEC Shining Star"}
                          loading="lazy"
                        />

                        <div className="shining-star-overlay">
                          <div className="shining-star-view-icon">
                            <FaExpand />
                          </div>
                          <span>View Poster</span>
                        </div>
                      </div>

                      <div className="shining-star-footer">
                        <span className="shining-star-index">
                          #{String(index + 1).padStart(2, "0")}
                        </span>
                        {star.batch ? (
                          <span className="shining-star-batch">
                            {star.batch}
                          </span>
                        ) : (
                          <span className="shining-star-batch">
                            IMSEC Achiever
                          </span>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* ================= Bottom CTA Banner + Cross-Links ================= */}
            <section className="shining-cta-banner">
              <div className="shining-cta-copy">
                <span className="shining-cta-badge">
                  Excellence in Placements
                </span>
                <h3>Inspiring the Next Generation of Engineers</h3>
                <p>
                  IMSEC nurtures technical mastery, competitive readiness, and
                  industry partnerships that help students secure landmark
                  career launches year after year.
                </p>
              </div>

              <div className="shining-cta-actions">
                <Link
                  to="/Placements/PlacementsRecords"
                  className="shining-cta-btn is-gold"
                >
                  <span>Placement Records</span>
                  <FaArrowRight />
                </Link>
                <Link
                  to="/Placements/OurRecruiters"
                  className="shining-cta-btn is-outline"
                >
                  <span>Our Recruiters</span>
                </Link>
                <Link
                  to="/Placements/CDCTeam"
                  className="shining-cta-btn is-outline"
                >
                  <span>CDC Team</span>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* ================= Lightbox Modal with Navigation ================= */}
      {selectedStar && (
        <div
          className="shining-star-modal"
          onClick={() => setSelectedIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Shining Star Poster View"
        >
          <div
            className="shining-star-modal-content"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="shining-modal-topbar">
              <div className="shining-modal-meta">
                <span className="shining-modal-counter">
                  {selectedIndex + 1} / {filteredStars.length}
                </span>
                {selectedStar.batch && (
                  <span className="shining-star-modal-batch">
                    {selectedStar.batch}
                  </span>
                )}
              </div>

              <div className="shining-modal-actions">
                <a
                  href={selectedStar.image}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shining-modal-open-btn"
                  aria-label="Download achievement poster"
                >
                  <FaDownload />
                  <span>Download</span>
                </a>
                <a
                  href={selectedStar.image}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shining-modal-open-btn"
                  aria-label="Open original image in new tab"
                >
                  <FaExternalLinkAlt />
                  <span>Open</span>
                </a>
                <button
                  type="button"
                  className="shining-star-modal-close"
                  onClick={() => setSelectedIndex(null)}
                  aria-label="Close image"
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            <div className="shining-modal-stage">
              {filteredStars.length > 1 && (
                <button
                  type="button"
                  className="shining-modal-nav prev"
                  onClick={handlePrev}
                  aria-label="Previous achiever"
                >
                  <FaChevronLeft />
                </button>
              )}

              <img
                src={selectedStar.image}
                alt={selectedStar.imageAlt || "IMSEC Shining Star"}
                className="shining-star-modal-image"
              />

              {filteredStars.length > 1 && (
                <button
                  type="button"
                  className="shining-modal-nav next"
                  onClick={handleNext}
                  aria-label="Next achiever"
                >
                  <FaChevronRight />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ShiningStars;

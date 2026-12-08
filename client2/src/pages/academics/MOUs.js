import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Form, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaBuilding,
  FaCalendarAlt,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaFilePdf,
  FaGlobe,
  FaHandshake,
  FaImages,
  FaMapMarkerAlt,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaUserTie,
} from "react-icons/fa";

import { getMOUs } from "../../services/mouService";
import "./MOUs.css";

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

const formatDate = (dateValue) => {
  if (!dateValue) {
    return "Date available in record";
  }

  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    return "Date available in record";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const MOUs = () => {
  const [mous, setMous] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [sortBy, setSortBy] = useState("order");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const fetchMOUs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getMOUs();
      const rawList = Array.isArray(res?.data?.data) ? res.data.data : [];

      const activeMOUs = rawList
        .filter((item) => item && item.active !== false)
        .sort(
          (a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0)
        );

      setMous(activeMOUs);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load Memorandums of Understanding right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMOUs();
  }, [fetchMOUs]);

  const counts = useMemo(() => {
    let withWebsite = 0;
    let withPdf = 0;

    mous.forEach((item) => {
      if (safeHref(item.website)) {
        withWebsite += 1;
      }
      if (safeHref(item.pdfLink)) {
        withPdf += 1;
      }
    });

    return {
      all: mous.length,
      websites: withWebsite,
      pdfs: withPdf,
    };
  }, [mous]);

  const filteredMOUs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filtered = mous.filter((item) => {
      if (filterType === "websites" && !safeHref(item.website)) {
        return false;
      }
      if (filterType === "pdfs" && !safeHref(item.pdfLink)) {
        return false;
      }

      if (!query) {
        return true;
      }

      const haystack = [
        item.organization,
        item.director,
        item.representative,
        item.venue,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });

    if (sortBy === "newest") {
      return [...filtered].sort((a, b) => {
        const timeB = b.signedDate ? new Date(b.signedDate).getTime() || 0 : 0;
        const timeA = a.signedDate ? new Date(a.signedDate).getTime() || 0 : 0;
        return timeB - timeA;
      });
    }
    if (sortBy === "org-asc") {
      return [...filtered].sort((a, b) =>
        String(a.organization || "").localeCompare(String(b.organization || ""))
      );
    }

    return filtered;
  }, [mous, searchTerm, filterType, sortBy]);

  const galleryItems = useMemo(
    () => mous.filter((item) => Boolean(item.signingPhoto)),
    [mous]
  );

  const documentItems = useMemo(
    () => mous.filter((item) => Boolean(safeHref(item.pdfLink))),
    [mous]
  );

  useEffect(() => {
    if (lightboxIndex === null || galleryItems.length === 0) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      } else if (event.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev + 1) % galleryItems.length
        );
      } else if (event.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? 0
            : (prev - 1 + galleryItems.length) % galleryItems.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, galleryItems.length]);

  const activeLightboxItem =
    lightboxIndex !== null && galleryItems[lightboxIndex]
      ? galleryItems[lightboxIndex]
      : null;

  const handleResetFilters = () => {
    setSearchTerm("");
    setFilterType("all");
    setSortBy("order");
  };

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="mou-hero">
      <div className="mou-hero-grid">
        <div className="mou-hero-content">
          <span className="mou-hero-eyebrow">Centre of Excellence</span>
          <h1>
            Memorandums of <span>Understanding</span>
          </h1>
          <p>
            Strategic academic and industry partnerships enabling joint
            research, skill certification, faculty exchange, internships, and
            career readiness at IMS Engineering College.
          </p>

          <div className="mou-hero-meta">
            <span>
              <FaHandshake />
              <strong>{mous.length}</strong> Active MOU
              {mous.length === 1 ? "" : "s"}
            </span>
            <span>
              <FaBuilding /> Industry &amp; Academic Partners
            </span>
            <span>
              <FaFilePdf /> Verified Agreements
            </span>
          </div>

          <div className="mou-hero-actions">
            <button
              type="button"
              className="mou-hero-btn is-primary"
              onClick={() => scrollToSection("mou-directory")}
            >
              Browse Agreements <FaArrowRight />
            </button>
            {galleryItems.length > 0 && (
              <button
                type="button"
                className="mou-hero-btn is-secondary"
                onClick={() => scrollToSection("mou-gallery")}
              >
                <FaImages /> Signing Moments
              </button>
            )}
            <Link
              to="/coe/industry-academics-collaboration"
              className="mou-hero-btn is-secondary"
            >
              <FaBuilding /> Industry Collaboration
            </Link>
          </div>
        </div>

        <aside className="mou-hero-panel">
          <div className="mou-hero-panel-head">
            <div className="mou-hero-panel-icon">
              <FaHandshake />
            </div>
            <div>
              <span>STRATEGIC ALLIANCES</span>
              <h3>MoU Network Snapshot</h3>
            </div>
          </div>

          <div className="mou-hero-stats-grid">
            <div className="mou-hero-stat">
              <strong>{counts.all}</strong>
              <span>Active MoUs</span>
            </div>
            <div className="mou-hero-stat">
              <strong>{counts.websites}</strong>
              <span>Partner Sites</span>
            </div>
            <div className="mou-hero-stat">
              <strong>{counts.pdfs}</strong>
              <span>Signed PDFs</span>
            </div>
          </div>

          <ul className="mou-hero-panel-list">
            <li>
              <FaCheckCircle /> Technical Training &amp; Joint CoE Labs
            </li>
            <li>
              <FaCheckCircle /> Student Internships &amp; Live Projects
            </li>
            <li>
              <FaCheckCircle /> Research, FDPs &amp; Certification Pathways
            </li>
          </ul>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <div className="mou-page">
        {renderHero()}

        <div className="mou-status">
          <Spinner animation="border" className="mou-spinner" />
          <h2>Loading Memorandums of Understanding</h2>
          <p>
            Please wait while we fetch partner organizations and agreements.
          </p>
        </div>
      </div>
    );
  }

  const hasActiveFilters =
    Boolean(searchTerm.trim()) || filterType !== "all" || sortBy !== "order";

  return (
    <div className="mou-page">
      {renderHero()}

      <section className="mou-content">
        <div className="mou-container">
          {error && (
            <div className="mou-error-banner" role="alert">
              <div className="mou-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="mou-retry-btn"
                onClick={fetchMOUs}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* Quick Pillars Strip */}
          <div className="mou-pillars-strip">
            <div className="mou-pillar-tile">
              <div className="mou-pillar-icon">
                <FaHandshake />
              </div>
              <div>
                <strong>{counts.all} Signed MoUs</strong>
                <span>Formal Institutional Ties</span>
              </div>
            </div>

            <div className="mou-pillar-tile">
              <div className="mou-pillar-icon">
                <FaBuilding />
              </div>
              <div>
                <strong>Corporate &amp; Academic</strong>
                <span>Cross-Sector Alliances</span>
              </div>
            </div>

            <div className="mou-pillar-tile">
              <div className="mou-pillar-icon">
                <FaFilePdf />
              </div>
              <div>
                <strong>Verified Agreements</strong>
                <span>{counts.pdfs} Accessible Records</span>
              </div>
            </div>

            <div className="mou-pillar-tile">
              <div className="mou-pillar-icon">
                <FaGlobe />
              </div>
              <div>
                <strong>Global Exposure</strong>
                <span>Joint Workshops &amp; Research</span>
              </div>
            </div>
          </div>

          {/* Overview Card */}
          <div className="mou-section-card mou-intro-card">
            <Row className="align-items-center g-4">
              <Col lg={7}>
                <span className="mou-section-eyebrow">
                  Strategic Partnerships
                </span>
                <h2>Collaborative Network Across Academia &amp; Industry</h2>
                <p className="mou-intro-text">
                  IMS Engineering College establishes formal Memorandums of
                  Understanding (MOUs) with technology leaders, training
                  institutes, and academic bodies to expand hands-on exposure,
                  applied research, and placement opportunities for students.
                </p>

                <div className="mou-intro-chips">
                  <span>
                    <FaCheckCircle /> Joint Workshops &amp; Labs
                  </span>
                  <span>
                    <FaCheckCircle /> Internship &amp; Project Pathways
                  </span>
                  <span>
                    <FaCheckCircle /> Faculty &amp; Student Exchange
                  </span>
                  <span>
                    <FaCheckCircle /> Signed Official Agreements
                  </span>
                </div>
              </Col>

              <Col lg={5}>
                <div className="mou-scope-panel">
                  <div className="mou-scope-head">
                    <div className="mou-scope-icon">
                      <FaAward />
                    </div>
                    <div>
                      <span>PARTNERSHIP OUTCOMES</span>
                      <h3>Scope of Collaboration</h3>
                    </div>
                  </div>
                  <p>
                    Each institutional MoU creates structured avenues for
                    skill-building, applied R&amp;D, and campus-to-corporate
                    readiness.
                  </p>
                  <ul className="mou-scope-list">
                    <li>
                      <FaCheckCircle /> Skill Certification &amp; Bootcamps
                    </li>
                    <li>
                      <FaCheckCircle /> Industrial Visits &amp; Internships
                    </li>
                    <li>
                      <FaCheckCircle /> Collaborative Seminars &amp; Grants
                    </li>
                  </ul>
                </div>
              </Col>
            </Row>
          </div>

          {/* Signing Ceremonies Directory */}
          <div className="mou-section-card" id="mou-directory">
            <div className="mou-board-head">
              <div className="mou-board-intro">
                <span className="mou-section-eyebrow">All Ceremonies</span>
                <h2>MOU Signing Ceremonies</h2>
                <p>
                  Explore partner organizations, signatories, signing dates,
                  venues, and official partner websites.
                </p>
              </div>

              <div className="mou-count-chip">
                <FaHandshake />
                <span>Showing</span>
                <strong>
                  {filteredMOUs.length} of {mous.length}
                </strong>
              </div>
            </div>

            {mous.length > 0 && (
              <div className="mou-filter-bar">
                <Row className="g-3 align-items-center">
                  <Col lg={5} md={12}>
                    <div className="mou-search-box">
                      <FaSearch className="mou-search-icon" />
                      <input
                        type="text"
                        placeholder="Search by partner organization, director, representative, or venue..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        aria-label="Search MOUs"
                      />
                      {searchTerm && (
                        <button
                          type="button"
                          className="mou-search-clear-btn"
                          onClick={() => setSearchTerm("")}
                          aria-label="Clear search"
                        >
                          <FaTimes />
                        </button>
                      )}
                    </div>
                  </Col>

                  <Col lg={3} md={5}>
                    <Form.Select
                      aria-label="Sort MOUs"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="mou-sort-select"
                    >
                      <option value="order">Featured Order</option>
                      <option value="newest">Newest Signed</option>
                      <option value="org-asc">Organization (A–Z)</option>
                    </Form.Select>
                  </Col>

                  <Col lg={4} md={7}>
                    <div className="mou-filter-pills">
                      <button
                        type="button"
                        className={`mou-filter-pill ${
                          filterType === "all" ? "is-active" : ""
                        }`}
                        onClick={() => setFilterType("all")}
                      >
                        All <span>{counts.all}</span>
                      </button>

                      {counts.websites > 0 && (
                        <button
                          type="button"
                          className={`mou-filter-pill ${
                            filterType === "websites" ? "is-active" : ""
                          }`}
                          onClick={() => setFilterType("websites")}
                        >
                          Website <span>{counts.websites}</span>
                        </button>
                      )}

                      {counts.pdfs > 0 && (
                        <button
                          type="button"
                          className={`mou-filter-pill ${
                            filterType === "pdfs" ? "is-active" : ""
                          }`}
                          onClick={() => setFilterType("pdfs")}
                        >
                          MOU PDF <span>{counts.pdfs}</span>
                        </button>
                      )}

                      {hasActiveFilters && (
                        <button
                          type="button"
                          className="mou-reset-btn"
                          onClick={handleResetFilters}
                        >
                          <FaTimes /> Clear
                        </button>
                      )}
                    </div>
                  </Col>
                </Row>
              </div>
            )}

            {filteredMOUs.length === 0 ? (
              <div className="mou-empty">
                <FaHandshake />
                <h3>
                  {mous.length === 0
                    ? "No MOUs Published Yet"
                    : "No Matching MOUs Found"}
                </h3>
                <p>
                  {mous.length === 0
                    ? "Memorandums of Understanding will appear here as soon as they are published."
                    : "Try adjusting your search query or resetting active filters."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="mou-reset-btn"
                    onClick={handleResetFilters}
                  >
                    <FaTimes /> Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <Row className="g-4">
                {filteredMOUs.map((item, idx) => {
                  const websiteHref = safeHref(item.website);
                  const pdfHref = safeHref(item.pdfLink);

                  return (
                    <Col lg={4} md={6} key={item._id || idx}>
                      <article className="mou-card">
                        <div className="mou-card-media">
                          {item.signingPhoto ? (
                            <img
                              src={item.signingPhoto}
                              alt={item.organization}
                              className="mou-card-photo"
                            />
                          ) : (
                            <div className="mou-card-placeholder">
                              <FaHandshake />
                            </div>
                          )}

                          <span className="mou-card-index">
                            #{String(idx + 1).padStart(2, "0")}
                          </span>

                          {item.signedDate && (
                            <span className="mou-date-pill">
                              <FaCalendarAlt /> {formatDate(item.signedDate)}
                            </span>
                          )}
                        </div>

                        <div className="mou-card-body">
                          <h4>{item.organization}</h4>

                          <div className="mou-meta-list">
                            {item.director && (
                              <p>
                                <FaUserTie />
                                <span>
                                  <strong>Director:</strong> {item.director}
                                </span>
                              </p>
                            )}

                            {item.representative && (
                              <p>
                                <FaBuilding />
                                <span>
                                  <strong>Representative:</strong>{" "}
                                  {item.representative}
                                </span>
                              </p>
                            )}

                            {item.venue && (
                              <p>
                                <FaMapMarkerAlt />
                                <span>{item.venue}</span>
                              </p>
                            )}
                          </div>

                          {(websiteHref || pdfHref) && (
                            <div className="mou-card-actions">
                              {websiteHref && (
                                <a
                                  href={websiteHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mou-btn-primary"
                                >
                                  <FaExternalLinkAlt /> Visit Website
                                </a>
                              )}

                              {pdfHref && (
                                <a
                                  href={pdfHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mou-btn-secondary"
                                >
                                  <FaDownload /> PDF
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </article>
                    </Col>
                  );
                })}
              </Row>
            )}
          </div>

          {/* Photo Gallery */}
          {galleryItems.length > 0 && (
            <div className="mou-section-card mou-section-tint" id="mou-gallery">
              <div className="mou-section-head mou-section-head-left">
                <span className="mou-section-eyebrow">Photo Gallery</span>
                <h2>MOU Signing Moments</h2>
                <p>
                  Click any photograph to inspect full-size signing ceremony
                  moments with keyboard navigation.
                </p>
              </div>

              <Row className="g-4">
                {galleryItems.map((item, idx) => (
                  <Col lg={4} md={6} key={item._id || idx}>
                    <button
                      type="button"
                      className="mou-gallery-card"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`Preview signing photo with ${item.organization}`}
                    >
                      <img src={item.signingPhoto} alt={item.organization} />
                      <div className="mou-gallery-overlay">
                        <h5>{item.organization}</h5>
                        <span>
                          <FaImages /> View
                        </span>
                      </div>
                    </button>
                  </Col>
                ))}
              </Row>
            </div>
          )}

          {/* Official MOU Documents */}
          {documentItems.length > 0 && (
            <div className="mou-section-card">
              <div className="mou-section-head mou-section-head-left">
                <span className="mou-section-eyebrow">Downloads</span>
                <h2>Official MOU Documents</h2>
                <p>
                  Download or review executed Memorandum of Understanding
                  documents across partner institutions.
                </p>
              </div>

              <Row className="g-3">
                {documentItems.map((item, idx) => (
                  <Col lg={6} key={item._id || idx}>
                    <div className="mou-download-card">
                      <div className="mou-download-info">
                        <div className="mou-download-icon">
                          <FaFilePdf />
                        </div>
                        <div>
                          <h5>{item.organization}</h5>
                          <span>
                            Official MOU Agreement
                            {item.signedDate
                              ? ` • ${formatDate(item.signedDate)}`
                              : ""}
                          </span>
                        </div>
                      </div>

                      <a
                        href={safeHref(item.pdfLink)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mou-download-btn"
                      >
                        <FaDownload /> Download
                      </a>
                    </div>
                  </Col>
                ))}
              </Row>
            </div>
          )}

          {/* Bottom Institutional Callout */}
          <div className="mou-cta-banner">
            <div className="mou-cta-copy">
              <span className="mou-cta-badge">
                Academic &amp; Industry Alliance
              </span>
              <h3>Become Our Collaboration Partner</h3>
              <p>
                Join hands with IMS Engineering College to build meaningful
                initiatives in technical education, applied research,
                innovation, internships, and campus industry engagement.
              </p>
            </div>

            <div className="mou-cta-actions">
              <Link
                to="/coe/industry-academics-collaboration"
                className="mou-cta-btn is-gold"
              >
                <span>Centres of Excellence</span>
                <FaArrowRight />
              </Link>
              <Link
                to="/Placements/OurRecruiters"
                className="mou-cta-btn is-outline"
              >
                <span>Our Recruiters</span>
              </Link>
              <Link to="/Research/About" className="mou-cta-btn is-outline">
                <span>Research @ IMSEC</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Lightbox */}
      {activeLightboxItem && (
        <div
          className="mou-lightbox"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            className="mou-lightbox-close"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close image preview"
          >
            <FaTimes />
          </button>

          {galleryItems.length > 1 && (
            <>
              <button
                type="button"
                className="mou-lightbox-nav is-prev"
                onClick={(event) => {
                  event.stopPropagation();
                  setLightboxIndex(
                    (prev) =>
                      (prev - 1 + galleryItems.length) % galleryItems.length
                  );
                }}
                aria-label="Previous image"
              >
                <FaChevronLeft />
              </button>

              <button
                type="button"
                className="mou-lightbox-nav is-next"
                onClick={(event) => {
                  event.stopPropagation();
                  setLightboxIndex((prev) => (prev + 1) % galleryItems.length);
                }}
                aria-label="Next image"
              >
                <FaChevronRight />
              </button>
            </>
          )}

          <div
            className="mou-lightbox-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={activeLightboxItem.signingPhoto}
              alt={activeLightboxItem.organization}
            />
            <div className="mou-lightbox-caption">
              {activeLightboxItem.organization && (
                <p>{activeLightboxItem.organization}</p>
              )}
              <span>
                {lightboxIndex + 1} / {galleryItems.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MOUs;

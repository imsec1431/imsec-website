import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Col, Row, Spinner } from "react-bootstrap";
import {
  FaBuilding,
  FaCalendarAlt,
  FaCheckCircle,
  FaDownload,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaFilePdf,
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
  const [lightboxItem, setLightboxItem] = useState(null);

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

    return mous.filter((item) => {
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
  }, [mous, searchTerm, filterType]);

  const galleryItems = useMemo(
    () => mous.filter((item) => Boolean(item.signingPhoto)),
    [mous]
  );

  const documentItems = useMemo(
    () => mous.filter((item) => Boolean(safeHref(item.pdfLink))),
    [mous]
  );

  const handleResetFilters = () => {
    setSearchTerm("");
    setFilterType("all");
  };

  const renderHero = () => (
    <section className="mou-hero">
      <div className="mou-hero-content">
        <span className="mou-hero-eyebrow">Centre of Excellence</span>
        <h1>
          Memorandums of <span>Understanding</span>
        </h1>
        <p>
          Strategic academic and industry partnerships enabling joint research,
          skill certification, faculty exchange, internships, and career
          readiness at IMS Engineering College.
        </p>

        <div className="mou-hero-meta">
          <span>
            <FaHandshake /> {mous.length} Active MOU
            {mous.length === 1 ? "" : "s"}
          </span>
          <span>
            <FaBuilding /> Industry &amp; Academic Partners
          </span>
          <span>
            <FaFilePdf /> Verified Agreements
          </span>
        </div>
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

  const hasActiveFilters = Boolean(searchTerm.trim()) || filterType !== "all";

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

          {/* Overview Card */}
          <div className="mou-section-card">
            <span className="mou-section-eyebrow">
              Strategic Partnerships
            </span>
            <h2>Collaborative Network Across Academia &amp; Industry</h2>
            <p className="mou-intro-text">
              IMS Engineering College establishes formal Memorandums of
              Understanding (MOUs) with technology leaders, training institutes,
              and academic bodies to expand hands-on exposure, applied research,
              and placement opportunities for students.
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
          </div>

          {/* Signing Ceremonies Directory */}
          <div className="mou-section-card">
            <div className="mou-board-head">
              <div>
                <span className="mou-section-eyebrow">All Ceremonies</span>
                <h2>MOU Signing Ceremonies</h2>
                <p>
                  Explore partner organizations, signatories, signing dates,
                  venues, and official partner websites.
                </p>
              </div>

              <div className="mou-count-chip">
                <span>Showing</span>
                <strong>
                  {filteredMOUs.length} of {mous.length}
                </strong>
              </div>
            </div>

            {mous.length > 0 && (
              <Row className="g-3 mou-filter-bar align-items-center">
                <Col lg={7} md={12}>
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

                <Col lg={5} md={12}>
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
                {filteredMOUs.map((item) => {
                  const websiteHref = safeHref(item.website);
                  const pdfHref = safeHref(item.pdfLink);

                  return (
                    <Col lg={4} md={6} key={item._id}>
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
            <div className="mou-section-card mou-section-tint">
              <div className="mou-section-head">
                <span className="mou-section-eyebrow">Photo Gallery</span>
                <h2>MOU Signing Moments</h2>
                <p>
                  Click any photograph to view a larger glimpse of our formal
                  MOU signing ceremonies.
                </p>
              </div>

              <Row className="g-4">
                {galleryItems.map((item) => (
                  <Col lg={4} md={6} key={item._id}>
                    <button
                      type="button"
                      className="mou-gallery-card"
                      onClick={() => setLightboxItem(item)}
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
                  documents.
                </p>
              </div>

              <Row className="g-3">
                {documentItems.map((item) => (
                  <Col lg={6} key={item._id}>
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
            <span className="mou-cta-badge">Academic &amp; Industry Alliance</span>
            <h3>Become Our Collaboration Partner</h3>
            <p>
              Join hands with IMS Engineering College to build meaningful
              initiatives in technical education, applied research, innovation,
              internships, and campus industry engagement.
            </p>
          </div>
        </div>
      </section>

      {/* Gallery Lightbox */}
      {lightboxItem && (
        <div
          className="mou-lightbox"
          onClick={() => setLightboxItem(null)}
        >
          <button
            type="button"
            className="mou-lightbox-close"
            onClick={() => setLightboxItem(null)}
            aria-label="Close image preview"
          >
            <FaTimes />
          </button>

          <div
            className="mou-lightbox-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={lightboxItem.signingPhoto}
              alt={lightboxItem.organization}
            />
            {lightboxItem.organization && <p>{lightboxItem.organization}</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default MOUs;

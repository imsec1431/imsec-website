import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Col, Modal, Row, Spinner } from "react-bootstrap";
import {
  FaAward,
  FaBuilding,
  FaCertificate,
  FaCheckCircle,
  FaCogs,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaIndustry,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";

import industryAcademicsService from "../../services/industryAcademicsService";
import "./industryAcademics.css";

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

const IndustryAcademicsCollaboration = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");

  const [selectedItem, setSelectedItem] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await industryAcademicsService.getIndustryAcademicsCollaboration();
      const pageData = response?.data?.data || response?.data || response;
      setData(pageData || null);
    } catch (err) {
      console.error("Industry Academics Collaboration Error:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load Industry Academics Collaboration right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const items = useMemo(() => {
    if (!data || data.published === false || !Array.isArray(data.items)) {
      return [];
    }

    return data.items
      .filter((item) => item && item.isActive !== false)
      .sort((a, b) => (Number(a.order) || 1) - (Number(b.order) || 1));
  }, [data]);

  const counts = useMemo(() => {
    let withLink = 0;
    let withCertificate = 0;

    items.forEach((item) => {
      if (safeHref(item.linkUrl)) {
        withLink += 1;
      }
      if (safeHref(item.certificateUrl)) {
        withCertificate += 1;
      }
    });

    return {
      all: items.length,
      links: withLink,
      certificates: withCertificate,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return items.filter((item) => {
      if (filterType === "links" && !safeHref(item.linkUrl)) {
        return false;
      }
      if (filterType === "certificates" && !safeHref(item.certificateUrl)) {
        return false;
      }

      if (!query) {
        return true;
      }

      const haystack = [item.title, item.description]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [items, searchTerm, filterType]);

  const handleResetFilters = () => {
    setSearchTerm("");
    setFilterType("all");
  };

  const handleViewMore = (item) => {
    setSelectedItem(item);
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
    setSelectedItem(null);
  };

  const pageTitle = data?.title || "Industry Academics Collaboration";

  const renderHero = () => (
    <section className="iac-hero">
      <div className="iac-hero-content">
        <span className="iac-hero-eyebrow">Centre of Excellence</span>
        <h1>{pageTitle}</h1>
        <p>
          Promoting innovation, hands-on technical training, and collaborative
          excellence between leading industry partners and IMSEC academia.
        </p>

        <div className="iac-hero-meta">
          <span>
            <FaIndustry /> {items.length} Active Collaboration
            {items.length === 1 ? "" : "s"}
          </span>
          <span>
            <FaCogs /> Industry-Aligned CoE Labs
          </span>
          <span>
            <FaAward /> Skill &amp; Certification Programs
          </span>
        </div>
      </div>
    </section>
  );

  if (loading) {
    return (
      <div className="iac-page">
        {renderHero()}

        <div className="iac-status">
          <Spinner animation="border" className="iac-spinner" />
          <h2>Loading Collaborations</h2>
          <p>
            Please wait while we fetch Industry Academics Collaboration details.
          </p>
        </div>
      </div>
    );
  }

  const hasActiveFilters = Boolean(searchTerm.trim()) || filterType !== "all";

  return (
    <div className="iac-page">
      {renderHero()}

      <section className="iac-content">
        <div className="iac-container">
          {error && (
            <div className="iac-error-banner" role="alert">
              <div className="iac-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="iac-retry-btn"
                onClick={loadData}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* Overview Card */}
          <div className="iac-section-card">
            <span className="iac-section-eyebrow">
              Industry &bull; Academia &bull; Excellence
            </span>
            <h2>{pageTitle}</h2>
            <p className="iac-intro-text">
              {data?.description ||
                "IMSEC Centres of Excellence connect academic foundations with contemporary industry practices through specialized laboratories, joint certification tracks, faculty-industry workshops, and real-world project mentoring."}
            </p>

            <div className="iac-intro-chips">
              <span>
                <FaCheckCircle /> Specialized CoE Laboratories
              </span>
              <span>
                <FaCheckCircle /> Joint Certification Tracks
              </span>
              <span>
                <FaCheckCircle /> Industry Project Mentorship
              </span>
              <span>
                <FaCheckCircle /> Applied Technical Training
              </span>
            </div>
          </div>

          {/* Collaborations Directory Card */}
          <div className="iac-section-card">
            <div className="iac-board-head">
              <div>
                <span className="iac-section-eyebrow">
                  Collaborative Programs
                </span>
                <h2>Centres of Excellence &amp; Partnerships</h2>
                <p>
                  Explore active industry-academic initiatives, inspect program
                  highlights, or view associated credentials and links.
                </p>
              </div>

              <div className="iac-count-chip">
                <span>Showing</span>
                <strong>
                  {filteredItems.length} of {items.length}
                </strong>
              </div>
            </div>

            {items.length > 0 && (
              <>
                <Row className="g-3 iac-filter-bar align-items-center">
                  <Col lg={7} md={12}>
                    <div className="iac-search-box">
                      <FaSearch className="iac-search-icon" />
                      <input
                        type="text"
                        placeholder="Search by Centre of Excellence, partner, or keyword..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        aria-label="Search industry collaborations"
                      />
                      {searchTerm && (
                        <button
                          type="button"
                          className="iac-search-clear-btn"
                          onClick={() => setSearchTerm("")}
                          aria-label="Clear search"
                        >
                          <FaTimes />
                        </button>
                      )}
                    </div>
                  </Col>

                  <Col lg={5} md={12}>
                    <div className="iac-filter-pills">
                      <button
                        type="button"
                        className={`iac-filter-pill ${
                          filterType === "all" ? "is-active" : ""
                        }`}
                        onClick={() => setFilterType("all")}
                      >
                        All <span>{counts.all}</span>
                      </button>

                      {counts.links > 0 && (
                        <button
                          type="button"
                          className={`iac-filter-pill ${
                            filterType === "links" ? "is-active" : ""
                          }`}
                          onClick={() => setFilterType("links")}
                        >
                          With Link <span>{counts.links}</span>
                        </button>
                      )}

                      {counts.certificates > 0 && (
                        <button
                          type="button"
                          className={`iac-filter-pill ${
                            filterType === "certificates" ? "is-active" : ""
                          }`}
                          onClick={() => setFilterType("certificates")}
                        >
                          Certificates <span>{counts.certificates}</span>
                        </button>
                      )}

                      {hasActiveFilters && (
                        <button
                          type="button"
                          className="iac-reset-btn"
                          onClick={handleResetFilters}
                        >
                          <FaTimes /> Clear
                        </button>
                      )}
                    </div>
                  </Col>
                </Row>
              </>
            )}

            {filteredItems.length === 0 ? (
              <div className="iac-empty">
                <FaBuilding />
                <h3>
                  {items.length === 0
                    ? "No Collaboration Information Published"
                    : "No Matching Collaborations Found"}
                </h3>
                <p>
                  {items.length === 0
                    ? "Industry academics collaboration initiatives will be published here soon."
                    : "Try adjusting your search keywords or resetting the filter."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="iac-reset-btn"
                    onClick={handleResetFilters}
                  >
                    <FaTimes /> Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <Row className="g-4">
                {filteredItems.map((item, index) => {
                  const detailHref = safeHref(item.linkUrl);
                  const certHref = safeHref(item.certificateUrl);

                  return (
                    <Col lg={4} md={6} key={item._id || index}>
                      <article className="iac-card">
                        <div className="iac-card-image">
                          {item.photoUrl ? (
                            <img
                              src={item.photoUrl}
                              alt={item.title || "Centre of Excellence"}
                            />
                          ) : (
                            <div className="iac-no-image">
                              <FaIndustry />
                            </div>
                          )}

                          <span className="iac-card-number">
                            #{String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="iac-card-content">
                          <h3>{item.title}</h3>

                          {item.description && (
                            <p className="iac-card-desc">
                              {item.description.length > 130
                                ? `${item.description.slice(0, 130)}...`
                                : item.description}
                            </p>
                          )}

                          {(detailHref || certHref) && (
                            <div className="iac-card-tags">
                              {detailHref && (
                                <span>
                                  <FaExternalLinkAlt /> Program Link
                                </span>
                              )}
                              {certHref && (
                                <span>
                                  <FaCertificate /> Certificate
                                </span>
                              )}
                            </div>
                          )}

                          <button
                            type="button"
                            className="iac-view-more"
                            onClick={() => handleViewMore(item)}
                          >
                            View Details <FaExternalLinkAlt />
                          </button>
                        </div>
                      </article>
                    </Col>
                  );
                })}
              </Row>
            )}
          </div>

          {/* Bottom Institutional Callout */}
          <div className="iac-cta-banner">
            <span className="iac-cta-badge">Applied Engineering Synergy</span>
            <h3>Preparing Industry-Ready Engineers &amp; Innovators</h3>
            <p>
              Through active CoE partnerships, IMSEC integrates global tools,
              domain certification modules, and practical engineering exposure
              directly into the student learning journey.
            </p>
          </div>
        </div>
      </section>

      {/* Detail Modal */}
      <Modal
        show={showModal}
        onHide={handleClose}
        centered
        size="lg"
        scrollable
        className="iac-modal"
      >
        <Modal.Header closeButton>
          <div>
            <small>Centre of Excellence</small>
            <Modal.Title>{selectedItem?.title || pageTitle}</Modal.Title>
          </div>
        </Modal.Header>

        <Modal.Body>
          {selectedItem?.photoUrl && (
            <div className="iac-modal-image">
              <img
                src={selectedItem.photoUrl}
                alt={selectedItem.title || "Centre of Excellence"}
              />
            </div>
          )}

          <div className="iac-modal-content">
            <span className="iac-modal-label">Centre of Excellence</span>
            <h3>{selectedItem?.title}</h3>

            {selectedItem?.description && (
              <div className="iac-description">
                <h4>About This Collaboration</h4>
                <p>{selectedItem.description}</p>
              </div>
            )}

            {(safeHref(selectedItem?.linkUrl) ||
              safeHref(selectedItem?.certificateUrl)) && (
              <div className="iac-modal-actions">
                {safeHref(selectedItem?.linkUrl) && (
                  <a
                    href={safeHref(selectedItem.linkUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="iac-modal-btn iac-modal-primary"
                  >
                    Visit Program Details <FaExternalLinkAlt />
                  </a>
                )}

                {safeHref(selectedItem?.certificateUrl) && (
                  <a
                    href={safeHref(selectedItem.certificateUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="iac-modal-btn iac-modal-certificate"
                  >
                    View Certificate <FaCertificate />
                  </a>
                )}
              </div>
            )}
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default IndustryAcademicsCollaboration;

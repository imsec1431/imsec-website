import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Col, Modal, Row, Spinner } from "react-bootstrap";
import {
  FaCheckCircle,
  FaExclamationCircle,
  FaEye,
  FaListUl,
  FaPhoneAlt,
  FaSearch,
  FaSyncAlt,
  FaThLarge,
  FaTimes,
  FaUsers,
  FaUserTie,
} from "react-icons/fa";

import "./StudentClubs.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const DEFAULT_HERO = {
  title: "Student Clubs & Societies",
  subtitle:
    "Explore vibrant student-led technical, cultural, literary, and social clubs fostering creativity, teamwork, and leadership at IMSEC.",
};

const StudentClubs = () => {
  const [hero, setHero] = useState(DEFAULT_HERO);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [selectedClub, setSelectedClub] = useState(null);

  const fetchStudentClubs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE_URL}/api/student-clubs`);
      if (!response.ok) {
        throw new Error("Failed to load student clubs.");
      }

      const result = await response.json();
      const data = result?.data || result;

      setHero({
        title: data?.hero?.title || DEFAULT_HERO.title,
        subtitle: data?.hero?.subtitle || DEFAULT_HERO.subtitle,
      });

      setClubs(Array.isArray(data?.clubs) ? data.clubs : []);
    } catch (err) {
      console.error("Student Clubs Public Error:", err);
      setError(
        err?.message || "Unable to load student clubs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudentClubs();
  }, [fetchStudentClubs]);

  const filteredClubs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return clubs;
    }

    return clubs.filter((club) => {
      const haystack = [
        club?.name,
        club?.description,
        club?.coordinator?.name,
        club?.coordinator?.mobile,
        club?.coordinator?.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [clubs, searchTerm]);

  const handleOpenModal = (club) => {
    setSelectedClub(club);
  };

  const handleCloseModal = () => {
    setSelectedClub(null);
  };

  const renderHero = () => (
    <section className="sc-hero">
      <div className="sc-hero-content">
        <span className="sc-hero-eyebrow">Life @ IMSEC</span>
        <h1>{hero.title}</h1>
        <p>{hero.subtitle}</p>

        <div className="sc-hero-meta">
          <span>
            <FaUsers /> {clubs.length} Active Club
            {clubs.length === 1 ? "" : "s"}
          </span>
          <span>
            <FaUserTie /> Dedicated Faculty &amp; Student Coordinators
          </span>
          <span>
            <FaCheckCircle /> Holistic Campus Growth
          </span>
        </div>
      </div>
    </section>
  );

  if (loading) {
    return (
      <div className="sc-page">
        {renderHero()}

        <div className="sc-status">
          <Spinner animation="border" className="sc-spinner" />
          <h2>Loading Student Clubs</h2>
          <p>Please wait while we load club details and coordinators.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sc-page">
      {renderHero()}

      <main className="sc-content">
        <div className="sc-container">
          {error && (
            <div className="sc-error-banner" role="alert">
              <div className="sc-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="sc-retry-btn"
                onClick={fetchStudentClubs}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* Overview Card */}
          <div className="sc-section-card">
            <span className="sc-section-eyebrow">Beyond the Classroom</span>
            <h2>Student Communities, Talent &amp; Leadership</h2>
            <p className="sc-intro-text">
              Student clubs at IMS Engineering College give learners an open
              platform to pursue technical curiosity, creative expression,
              teamwork, event management, and community leadership alongside
              academic coursework.
            </p>

            <div className="sc-intro-chips">
              <span>
                <FaCheckCircle /> Technical &amp; Coding Clubs
              </span>
              <span>
                <FaCheckCircle /> Cultural &amp; Performing Arts
              </span>
              <span>
                <FaCheckCircle /> Literary &amp; Communication
              </span>
              <span>
                <FaCheckCircle /> Social &amp; Innovation Initiatives
              </span>
            </div>
          </div>

          {/* Directory Card */}
          <div className="sc-section-card">
            <div className="sc-board-head">
              <div>
                <span className="sc-section-eyebrow">Campus Directory</span>
                <h2>Our Student Clubs</h2>
                <p>
                  Discover active campus clubs, connect with club coordinators,
                  and inspect club activities in detail.
                </p>
              </div>

              <div className="sc-count-chip">
                <span>Showing</span>
                <strong>
                  {filteredClubs.length} of {clubs.length}
                </strong>
              </div>
            </div>

            {clubs.length > 0 && (
              <div className="sc-toolbar">
                <div className="sc-search-box">
                  <FaSearch className="sc-search-icon" />
                  <input
                    type="text"
                    placeholder="Search by club name, coordinator name, or activity keyword..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    aria-label="Search student clubs"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      className="sc-search-clear-btn"
                      onClick={() => setSearchTerm("")}
                      aria-label="Clear search"
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>

                <div
                  className="sc-view-toggle"
                  role="group"
                  aria-label="Toggle view layout"
                >
                  <button
                    type="button"
                    className={`sc-view-btn ${
                      viewMode === "grid" ? "is-active" : ""
                    }`}
                    onClick={() => setViewMode("grid")}
                  >
                    <FaThLarge /> Cards
                  </button>
                  <button
                    type="button"
                    className={`sc-view-btn ${
                      viewMode === "table" ? "is-active" : ""
                    }`}
                    onClick={() => setViewMode("table")}
                  >
                    <FaListUl /> Table
                  </button>
                </div>
              </div>
            )}

            {filteredClubs.length === 0 ? (
              <div className="sc-empty">
                <FaUsers />
                <h3>
                  {clubs.length === 0
                    ? "No Student Clubs Published Yet"
                    : "No Matching Clubs Found"}
                </h3>
                <p>
                  {clubs.length === 0
                    ? "Student club information will be published here soon."
                    : "Try adjusting your search query to view all student clubs."}
                </p>
                {searchTerm && (
                  <button
                    type="button"
                    className="sc-reset-btn"
                    onClick={() => setSearchTerm("")}
                  >
                    <FaTimes /> Reset Search
                  </button>
                )}
              </div>
            ) : viewMode === "grid" ? (
              <Row className="g-4">
                {filteredClubs.map((club, index) => (
                  <Col lg={4} md={6} key={club._id || index}>
                    <article className="sc-card">
                      <div className="sc-card-media">
                        {club.image?.url ? (
                          <img
                            src={club.image.url}
                            alt={club.name || "Student Club"}
                          />
                        ) : (
                          <div className="sc-card-placeholder">
                            <FaUsers />
                          </div>
                        )}

                        <span className="sc-card-number">
                          #{String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="sc-card-body">
                        <h3>{club.name || "Student Club"}</h3>

                        <p className="sc-card-desc">
                          {club.description
                            ? club.description.length > 130
                              ? `${club.description.slice(0, 130)}...`
                              : club.description
                            : "Student-led co-curricular initiative fostering learning and campus participation."}
                        </p>

                        <div className="sc-coordinator-box">
                          {club.coordinator?.image?.url ? (
                            <img
                              src={club.coordinator.image.url}
                              alt={club.coordinator?.name || "Coordinator"}
                              className="sc-coordinator-avatar"
                            />
                          ) : (
                            <div className="sc-coordinator-avatar-fallback">
                              <FaUserTie />
                            </div>
                          )}

                          <div className="sc-coordinator-meta">
                            <span className="sc-coordinator-label">
                              Coordinator
                            </span>
                            <strong>{club.coordinator?.name || "-"}</strong>
                            {club.coordinator?.mobile && (
                              <a
                                href={`tel:${club.coordinator.mobile}`}
                                className="sc-coordinator-phone"
                              >
                                <FaPhoneAlt /> {club.coordinator.mobile}
                              </a>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          className="sc-details-btn"
                          onClick={() => handleOpenModal(club)}
                        >
                          <FaEye /> View Club Details
                        </button>
                      </div>
                    </article>
                  </Col>
                ))}
              </Row>
            ) : (
              <div className="sc-table-wrapper">
                <table className="sc-table">
                  <thead>
                    <tr>
                      <th className="sc-sr">S.N.</th>
                      <th>Club Name</th>
                      <th>Coordinator</th>
                      <th className="text-end">Details</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredClubs.map((club, index) => (
                      <tr key={club._id || index}>
                        <td className="sc-sr">{index + 1}</td>

                        <td className="sc-table-club-name">
                          <strong>{club.name || "-"}</strong>
                          {club.description && (
                            <p>
                              {club.description.length > 90
                                ? `${club.description.slice(0, 90)}...`
                                : club.description}
                            </p>
                          )}
                        </td>

                        <td>
                          <div className="sc-table-coordinator">
                            {club.coordinator?.image?.url ? (
                              <img
                                src={club.coordinator.image.url}
                                alt={club.coordinator?.name || "Coordinator"}
                                className="sc-coordinator-avatar"
                              />
                            ) : (
                              <div className="sc-coordinator-avatar-fallback">
                                <FaUserTie />
                              </div>
                            )}

                            <div>
                              <div className="sc-table-coord-name">
                                {club.coordinator?.name || "-"}
                              </div>
                              {club.coordinator?.mobile && (
                                <a
                                  href={`tel:${club.coordinator.mobile}`}
                                  className="sc-coordinator-phone"
                                >
                                  <FaPhoneAlt /> {club.coordinator.mobile}
                                </a>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="text-end">
                          <button
                            type="button"
                            className="sc-details-btn sc-details-btn-sm"
                            onClick={() => handleOpenModal(club)}
                          >
                            <FaEye /> View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Bottom Callout */}
          <div className="sc-cta-banner">
            <span className="sc-cta-badge">Campus Life &amp; Leadership</span>
            <h3>Explore Your Interests &amp; Lead Campus Initiatives</h3>
            <p>
              Students are encouraged to connect with club coordinators to
              participate in technical workshops, cultural fests, hackathons,
              and collaborative peer learning communities throughout the year.
            </p>
          </div>
        </div>
      </main>

      {/* Club Detail Modal */}
      <Modal
        show={Boolean(selectedClub)}
        onHide={handleCloseModal}
        centered
        size="lg"
        scrollable
        className="sc-modal"
      >
        {selectedClub && (
          <>
            <Modal.Header closeButton>
              <div>
                <small>IMSEC Student Club</small>
                <Modal.Title>{selectedClub.name || "Student Club"}</Modal.Title>
              </div>
            </Modal.Header>

            <Modal.Body>
              {selectedClub?.image?.url ? (
                <div className="sc-modal-banner">
                  <img
                    src={selectedClub.image.url}
                    alt={selectedClub.name || "Club"}
                  />
                </div>
              ) : (
                <div className="sc-modal-banner sc-modal-banner-empty">
                  <FaUsers />
                  <span>No Club Image Available</span>
                </div>
              )}

              <div className="sc-modal-section">
                <span className="sc-modal-eyebrow">Club Information</span>
                <h3>{selectedClub.name || "-"}</h3>
                <p className="sc-modal-desc">
                  {selectedClub.description || "No description available."}
                </p>
              </div>

              <div className="sc-modal-section">
                <span className="sc-modal-eyebrow">Club Coordinator</span>

                <div className="sc-modal-coordinator">
                  {selectedClub?.coordinator?.image?.url ? (
                    <div className="sc-modal-coord-photo">
                      <img
                        src={selectedClub.coordinator.image.url}
                        alt={selectedClub.coordinator?.name || "Coordinator"}
                      />
                    </div>
                  ) : (
                    <div className="sc-modal-coord-placeholder">
                      <FaUserTie />
                    </div>
                  )}

                  <div className="sc-modal-coord-info">
                    <h4>{selectedClub.coordinator?.name || "Coordinator"}</h4>

                    {selectedClub.coordinator?.mobile && (
                      <a
                        href={`tel:${selectedClub.coordinator.mobile}`}
                        className="sc-modal-coord-phone"
                      >
                        <FaPhoneAlt /> {selectedClub.coordinator.mobile}
                      </a>
                    )}

                    <p>
                      {selectedClub.coordinator?.description ||
                        "No coordinator description available."}
                    </p>
                  </div>
                </div>
              </div>
            </Modal.Body>

            <Modal.Footer>
              <Button variant="secondary" onClick={handleCloseModal}>
                Close
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </div>
  );
};

export default StudentClubs;

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Col, Modal, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaAward,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaCode,
  FaExclamationCircle,
  FaEye,
  FaHandsHelping,
  FaListUl,
  FaMicrophone,
  FaMusic,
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

const CLUB_PILLARS = [
  {
    icon: FaCode,
    title: "Technical & Coding",
    desc: "Peer coding, robotics, hackathons, emerging tech workshops, and applied engineering challenges.",
  },
  {
    icon: FaMusic,
    title: "Cultural & Arts",
    desc: "Music, dance, theatre, fine arts, and flagship annual cultural showcases led by students.",
  },
  {
    icon: FaMicrophone,
    title: "Literary & Oratory",
    desc: "Debates, extempore, Model UN, stage anchoring, and campus editorial storytelling.",
  },
  {
    icon: FaHandsHelping,
    title: "Social & Leadership",
    desc: "Community outreach drives, campus volunteering, sustainability, and peer mentorship.",
  },
];

const CLUB_OUTCOMES = [
  "Hands-on technical workshops, coding sprints, and inter-college hackathons.",
  "Annual cultural fests, performing arts showcases, and creative competitions.",
  "Student-managed club governance, event planning, and budget coordination.",
  "Dedicated faculty mentorship connecting academic skills with real teamwork.",
];

const StudentClubs = () => {
  const [hero, setHero] = useState(DEFAULT_HERO);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [onlyWithContact, setOnlyWithContact] = useState(false);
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

  const stats = useMemo(() => {
    const coordinatorNames = new Set();
    let contactCount = 0;

    clubs.forEach((club) => {
      const coordName = String(club?.coordinator?.name || "").trim();
      if (coordName) {
        coordinatorNames.add(coordName.toLowerCase());
      }
      if (String(club?.coordinator?.mobile || "").trim()) {
        contactCount += 1;
      }
    });

    return {
      total: clubs.length,
      coordinators: coordinatorNames.size,
      contacts: contactCount,
    };
  }, [clubs]);

  const filteredClubs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const list = clubs.filter((club) => {
      if (onlyWithContact && !String(club?.coordinator?.mobile || "").trim()) {
        return false;
      }

      if (!query) return true;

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

    if (sortBy === "name-asc") {
      return [...list].sort((a, b) =>
        String(a?.name || "").localeCompare(String(b?.name || ""))
      );
    }

    if (sortBy === "coord-asc") {
      return [...list].sort((a, b) =>
        String(a?.coordinator?.name || "").localeCompare(
          String(b?.coordinator?.name || "")
        )
      );
    }

    return list;
  }, [clubs, searchTerm, onlyWithContact, sortBy]);

  const selectedIndex = useMemo(() => {
    if (!selectedClub) return -1;
    return filteredClubs.findIndex((item) => item === selectedClub || (item._id && item._id === selectedClub._id));
  }, [filteredClubs, selectedClub]);

  const hasActiveFilters = Boolean(searchTerm.trim()) || onlyWithContact || sortBy !== "default";

  const handleResetFilters = () => {
    setSearchTerm("");
    setOnlyWithContact(false);
    setSortBy("default");
  };

  const handleOpenModal = (club) => {
    setSelectedClub(club);
  };

  const handleCloseModal = () => {
    setSelectedClub(null);
  };

  const handlePrevModal = useCallback(() => {
    if (filteredClubs.length <= 1 || selectedIndex === -1) return;
    const prevIdx =
      (selectedIndex - 1 + filteredClubs.length) % filteredClubs.length;
    setSelectedClub(filteredClubs[prevIdx]);
  }, [filteredClubs, selectedIndex]);

  const handleNextModal = useCallback(() => {
    if (filteredClubs.length <= 1 || selectedIndex === -1) return;
    const nextIdx = (selectedIndex + 1) % filteredClubs.length;
    setSelectedClub(filteredClubs[nextIdx]);
  }, [filteredClubs, selectedIndex]);

  useEffect(() => {
    if (!selectedClub) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") handlePrevModal();
      if (e.key === "ArrowRight") handleNextModal();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedClub, handlePrevModal, handleNextModal]);

  const scrollToDirectory = () => {
    const target = document.getElementById("sc-directory");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="sc-hero">
      <div className="sc-hero-grid">
        <div className="sc-hero-content">
          <span className="sc-hero-eyebrow">Life @ IMSEC</span>
          <h1>{hero.title}</h1>
          <p>{hero.subtitle}</p>

          <div className="sc-hero-actions">
            <button
              type="button"
              className="sc-hero-btn sc-hero-btn-primary"
              onClick={scrollToDirectory}
            >
              <FaUsers /> Explore Clubs
            </button>
            <Link
              to="/Life@IMSEC/Events"
              className="sc-hero-btn sc-hero-btn-outline"
            >
              <FaAward /> Campus Events <FaArrowRight />
            </Link>
          </div>
        </div>

        <aside className="sc-hero-panel" aria-label="Student Clubs Snapshot">
          <div className="sc-hero-panel-head">
            <span>Campus Snapshot</span>
            <span className="sc-hero-panel-pill">Student Societies</span>
          </div>

          <div className="sc-hero-panel-stats">
            <div className="sc-panel-stat">
              <strong>{stats.total}</strong>
              <span>Active Clubs</span>
            </div>
            <div className="sc-panel-stat">
              <strong>{stats.coordinators}</strong>
              <span>Coordinators</span>
            </div>
            <div className="sc-panel-stat">
              <strong>{stats.contacts}</strong>
              <span>Direct Contacts</span>
            </div>
          </div>

          <p className="sc-hero-panel-note">
            Browse active student-run societies, connect directly with faculty
            and student coordinators, and view complete club profiles.
          </p>
        </aside>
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

          {/* 4-Card Quick Pillars Strip */}
          <section className="sc-pillars" aria-label="Club Domains">
            {CLUB_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article className="sc-pillar-card" key={pillar.title}>
                  <div className="sc-pillar-icon">
                    <Icon />
                  </div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.desc}</p>
                </article>
              );
            })}
          </section>

          {/* 2-Column Overview & Impact Outcomes */}
          <section className="sc-section-card sc-overview-card">
            <div className="sc-overview-grid">
              <div>
                <span className="sc-section-eyebrow">Beyond the Classroom</span>
                <h2>Student Communities, Talent &amp; Leadership</h2>
                <p className="sc-intro-text">
                  Student clubs at IMS Engineering College give learners an open,
                  collaborative platform to pursue technical curiosity,
                  creative expression, teamwork, event management, and community
                  leadership alongside academic coursework.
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

              <aside className="sc-focus-panel">
                <span className="sc-focus-tag">Why Join a Club</span>
                <h3>Key Student Outcomes</h3>
                <ul className="sc-focus-list">
                  {CLUB_OUTCOMES.map((item, idx) => (
                    <li key={idx}>
                      <span>{String(idx + 1).padStart(2, "0")}</span>
                      <p>{item}</p>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          </section>

          {/* Directory Card */}
          <section id="sc-directory" className="sc-section-card">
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
                    placeholder="Search by club name, coordinator name, phone, or keyword..."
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

                <div className="sc-toolbar-controls">
                  <select
                    className="sc-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    aria-label="Sort student clubs"
                  >
                    <option value="default">Featured Order</option>
                    <option value="name-asc">Club Name (A–Z)</option>
                    <option value="coord-asc">Coordinator (A–Z)</option>
                  </select>

                  <button
                    type="button"
                    className={`sc-filter-pill ${
                      onlyWithContact ? "is-active" : ""
                    }`}
                    onClick={() => setOnlyWithContact((prev) => !prev)}
                  >
                    <FaPhoneAlt /> With Contact
                  </button>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="sc-filter-pill sc-clear-pill"
                      onClick={handleResetFilters}
                    >
                      <FaTimes /> Clear
                    </button>
                  )}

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
                    : "Try adjusting your search query or filters to view all student clubs."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="sc-reset-btn"
                    onClick={handleResetFilters}
                  >
                    <FaTimes /> Reset Filters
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

                        {club.coordinator?.mobile && (
                          <span className="sc-card-contact-badge">
                            <FaPhoneAlt /> Direct Contact
                          </span>
                        )}
                      </div>

                      <div className="sc-card-body">
                        <h3>{club.name || "Student Club"}</h3>

                        <p className="sc-card-desc">
                          {club.description
                            ? club.description.length > 140
                              ? `${club.description.slice(0, 140)}...`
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
                              {club.description.length > 100
                                ? `${club.description.slice(0, 100)}...`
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
          </section>

          {/* Bottom Callout + Cross-Links */}
          <section className="sc-cta-banner">
            <div className="sc-cta-content">
              <span className="sc-cta-badge">Campus Life &amp; Leadership</span>
              <h3>Explore Your Interests &amp; Lead Campus Initiatives</h3>
              <p>
                Students are encouraged to connect with club coordinators to
                participate in technical workshops, cultural fests, hackathons,
                and collaborative peer learning communities throughout the year.
              </p>
            </div>

            <div className="sc-cta-links">
              <Link to="/Life@IMSEC/Events" className="sc-cta-btn">
                Campus Events <FaArrowRight />
              </Link>
              <Link
                to="/Life@IMSEC/Auditorium"
                className="sc-cta-btn sc-cta-btn-ghost"
              >
                Auditorium &amp; Venues <FaArrowRight />
              </Link>
              <Link
                to="/Life@IMSEC/language-communication-lab"
                className="sc-cta-btn sc-cta-btn-ghost"
              >
                Communication Lab <FaArrowRight />
              </Link>
            </div>
          </section>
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
                <small>
                  IMSEC Student Club
                  {selectedIndex >= 0 && filteredClubs.length > 0
                    ? ` · ${selectedIndex + 1} of ${filteredClubs.length}`
                    : ""}
                </small>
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

            <Modal.Footer className="sc-modal-footer">
              <div className="sc-modal-nav-group">
                {filteredClubs.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="sc-modal-nav-btn"
                      onClick={handlePrevModal}
                    >
                      <FaChevronLeft /> Previous Club
                    </button>
                    <button
                      type="button"
                      className="sc-modal-nav-btn"
                      onClick={handleNextModal}
                    >
                      Next Club <FaChevronRight />
                    </button>
                  </>
                )}
              </div>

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

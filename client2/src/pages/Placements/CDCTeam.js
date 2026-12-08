import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Col, Modal, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBriefcase,
  FaBuilding,
  FaChalkboardTeacher,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaEnvelope,
  FaExclamationCircle,
  FaGraduationCap,
  FaHandshake,
  FaLinkedin,
  FaPhoneAlt,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaUser,
  FaUsers,
} from "react-icons/fa";
import { fetchCDCTeam } from "../../services/cdcTeamService";
import "./CDCTeam.css";

const ROLE_PRIORITY = {
  "Sr. Head - CDC": 1,
  "Head - CDC": 2,
  "Sr. Manager": 3,
  Manager: 4,
  "placement-officer": 5,
  other: 6,
};

const getRoleLabel = (role) => {
  switch (role) {
    case "Sr. Head - CDC":
      return "Sr. Head - CDC";
    case "Head - CDC":
      return "Head - CDC";
    case "Sr. Manager":
      return "Sr. Manager";
    case "Manager":
      return "Manager";
    case "placement-officer":
      return "Placement Officer";
    case "other":
      return "CDC Member";
    default:
      return "Team Member";
  }
};

const CDC_PILLARS = [
  {
    icon: <FaHandshake />,
    title: "Corporate Relations",
    desc: "Building sustained hiring partnerships with Fortune 500 enterprises, core engineering firms, and high-growth startups.",
  },
  {
    icon: <FaChalkboardTeacher />,
    title: "Career Readiness Training",
    desc: "Conducting aptitude, technical coding, group discussion, and mock-interview bootcamps across semesters.",
  },
  {
    icon: <FaBuilding />,
    title: "Campus Drives & Internships",
    desc: "Coordinating seamless on-campus, pooled, and virtual recruitment drives alongside summer internship pipelines.",
  },
  {
    icon: <FaGraduationCap />,
    title: "Career Counseling",
    desc: "Guiding students toward corporate careers, higher studies, entrepreneurship, and domain certifications.",
  },
];

const normalizeExternalUrl = (url) => {
  if (!url) return "";
  return url.startsWith("http") ? url : `https://${url}`;
};

const TeamCard = ({ member, index, onViewProfile }) => {
  const roleText = getRoleLabel(member.role);

  return (
    <article className="cdc-member-card">
      <div className="cdc-member-media">
        {member.image ? (
          <img src={member.image} alt={member.imageAlt || member.name} />
        ) : (
          <div className="cdc-member-no-image">
            <FaUsers />
          </div>
        )}
        <span className="cdc-member-index">
          #{String(index + 1).padStart(2, "0")}
        </span>
        <span className="cdc-member-role-badge">{roleText}</span>
      </div>

      <div className="cdc-member-body">
        <h4>{member.name}</h4>

        <div className="cdc-member-designation">
          <FaUser />
          <span>{member.designation || roleText}</span>
        </div>

        {(member.qualification || member.experience) && (
          <div className="cdc-member-chips">
            {member.qualification && (
              <span>
                <FaGraduationCap /> {member.qualification}
              </span>
            )}
            {member.experience && (
              <span>
                <FaBriefcase /> {member.experience}
              </span>
            )}
          </div>
        )}

        <div className="cdc-member-contacts">
          {member.email && (
            <a
              href={`mailto:${member.email}`}
              className="cdc-contact-line"
              title={member.email}
            >
              <FaEnvelope />
              <span>{member.email}</span>
            </a>
          )}
          {member.phone && (
            <a href={`tel:${member.phone}`} className="cdc-contact-line">
              <FaPhoneAlt />
              <span>{member.phone}</span>
            </a>
          )}
        </div>

        <div className="cdc-member-actions">
          {member.linkedin && (
            <a
              className="cdc-linkedin-btn"
              href={normalizeExternalUrl(member.linkedin)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`LinkedIn profile of ${member.name}`}
            >
              <FaLinkedin />
            </a>
          )}

          <button
            type="button"
            className="cdc-profile-btn"
            onClick={() => onViewProfile(member)}
          >
            <span>View Profile</span>
            <FaArrowRight />
          </button>
        </div>
      </div>
    </article>
  );
};

function CDCTeam() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [sortBy, setSortBy] = useState("priority");
  const [selectedMember, setSelectedMember] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const loadTeam = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await fetchCDCTeam();
      setMembers(Array.isArray(result?.data) ? result.data : []);
    } catch (err) {
      console.error("CDC Team Public Error:", err);
      setError(err?.message || "Unable to load CDC Team details right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  const sortedMembers = useMemo(() => {
    return [...members]
      .filter((member) => member?.isPublished !== false)
      .sort((a, b) => {
        const priorityA = ROLE_PRIORITY[a.role] || 999;
        const priorityB = ROLE_PRIORITY[b.role] || 999;

        if (priorityA !== priorityB) {
          return priorityA - priorityB;
        }
        if ((a.order || 0) !== (b.order || 0)) {
          return (a.order || 0) - (b.order || 0);
        }
        return (a.name || "").localeCompare(b.name || "");
      });
  }, [members]);

  const teamStats = useMemo(() => {
    let leadership = 0;
    let linkedin = 0;

    sortedMembers.forEach((m) => {
      if (
        ["Sr. Head - CDC", "Head - CDC", "Sr. Manager", "Manager"].includes(
          m.role
        )
      ) {
        leadership += 1;
      }
      if (m.linkedin) {
        linkedin += 1;
      }
    });

    return {
      total: sortedMembers.length,
      leadership,
      linkedin,
    };
  }, [sortedMembers]);

  const roleOptions = useMemo(() => {
    const counts = {};
    for (const m of sortedMembers) {
      const label = getRoleLabel(m.role);
      counts[label] = (counts[label] || 0) + 1;
    }
    return [
      { label: "All", count: sortedMembers.length },
      ...Object.keys(counts).map((label) => ({
        label,
        count: counts[label],
      })),
    ];
  }, [sortedMembers]);

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = sortedMembers.filter((member) => {
      const roleLabel = getRoleLabel(member.role);
      const matchesRole = roleFilter === "All" || roleLabel === roleFilter;
      const matchesQuery =
        !query ||
        [
          member.name,
          member.designation,
          roleLabel,
          member.qualification,
          member.email,
          member.phone,
        ]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(query));

      return matchesRole && matchesQuery;
    });

    if (sortBy === "name-asc") {
      return [...list].sort((a, b) =>
        String(a?.name || "").localeCompare(String(b?.name || ""))
      );
    }

    return list;
  }, [sortedMembers, search, roleFilter, sortBy]);

  const selectedIndex = useMemo(() => {
    if (!selectedMember) return -1;
    return filteredMembers.findIndex(
      (item) =>
        item === selectedMember ||
        (item._id && item._id === selectedMember._id) ||
        (item.id && item.id === selectedMember.id)
    );
  }, [filteredMembers, selectedMember]);

  const hasActiveFilters =
    Boolean(search.trim()) || roleFilter !== "All" || sortBy !== "priority";

  const clearFilters = () => {
    setSearch("");
    setRoleFilter("All");
    setSortBy("priority");
  };

  const handleViewProfile = (member) => {
    setSelectedMember(member);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedMember(null);
  };

  const handlePrevMember = useCallback(() => {
    if (filteredMembers.length <= 1 || selectedIndex === -1) return;
    const prevIdx =
      (selectedIndex - 1 + filteredMembers.length) % filteredMembers.length;
    setSelectedMember(filteredMembers[prevIdx]);
  }, [filteredMembers, selectedIndex]);

  const handleNextMember = useCallback(() => {
    if (filteredMembers.length <= 1 || selectedIndex === -1) return;
    const nextIdx = (selectedIndex + 1) % filteredMembers.length;
    setSelectedMember(filteredMembers[nextIdx]);
  }, [filteredMembers, selectedIndex]);

  useEffect(() => {
    if (!showModal || !selectedMember) return undefined;

    const onKeyDown = (e) => {
      if (e.key === "ArrowLeft") handlePrevMember();
      if (e.key === "ArrowRight") handleNextMember();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showModal, selectedMember, handlePrevMember, handleNextMember]);

  const scrollToDirectory = () => {
    const el = document.getElementById("cdc-team-directory");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderHero = () => (
    <section className="cdc-hero">
      <div className="cdc-hero-grid">
        <div className="cdc-hero-content">
          <span className="cdc-hero-eyebrow">Career &amp; Placements</span>
          <h1>Corporate Development Cell</h1>
          <p>
            Empowering IMSEC students through industry mentorship, career
            readiness training, internships, corporate collaborations, and
            campus placements.
          </p>

          <div className="cdc-hero-actions">
            <button
              type="button"
              className="cdc-hero-btn cdc-hero-btn-primary"
              onClick={scrollToDirectory}
            >
              <FaUsers /> Meet the Team
            </button>
            <Link
              to="/Placements/PlacementsRecords"
              className="cdc-hero-btn cdc-hero-btn-outline"
            >
              Placement Records <FaArrowRight />
            </Link>
            <Link
              to="/Placements/OurRecruiters"
              className="cdc-hero-btn cdc-hero-btn-outline"
            >
              Our Recruiters <FaArrowRight />
            </Link>
          </div>
        </div>

        <aside className="cdc-hero-panel" aria-label="CDC Leadership Snapshot">
          <div className="cdc-hero-panel-head">
            <span>CDC Snapshot</span>
            <span className="cdc-hero-panel-pill">Placement Cell</span>
          </div>

          <div className="cdc-hero-panel-stats">
            <div className="cdc-panel-stat">
              <strong>{teamStats.total}</strong>
              <span>Team Members</span>
            </div>
            <div className="cdc-panel-stat">
              <strong>{teamStats.leadership}</strong>
              <span>Leadership</span>
            </div>
            <div className="cdc-panel-stat">
              <strong>{teamStats.linkedin}</strong>
              <span>LinkedIn</span>
            </div>
          </div>

          <p className="cdc-hero-panel-note">
            Dedicated corporate relations leaders and placement officers
            coordinating campus recruitment, internships, and career readiness
            programmes.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <main className="cdc-team-page">
        {renderHero()}

        <div className="cdc-team-status">
          <Spinner animation="border" role="status" />
          <h3>Loading CDC Team...</h3>
          <p>Please wait while we fetch Corporate Development Cell details.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="cdc-team-page">
      {/* ================= Hero Banner (Solid #002147 Navy) ================= */}
      {renderHero()}

      {/* ================= Main Content Area (90% Width) ================= */}
      <div className="cdc-content">
        <div className="cdc-team-container">
          {error && (
            <div className="cdc-error-banner">
              <div className="cdc-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="cdc-retry-btn"
                onClick={loadTeam}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* ================= Team Directory Section (First Content Section) ================= */}
          <section
            id="cdc-team-directory"
            className="cdc-section"
            aria-labelledby="cdc-team-heading"
          >
            <div className="cdc-directory-head">
              <div>
                <span className="cdc-section-eyebrow">
                  Leadership &amp; Team
                </span>
                <h2 id="cdc-team-heading">CDC Team Directory</h2>
                <p className="cdc-directory-desc">
                  Connect with our Corporate Development Cell leaders and
                  placement officers for campus recruitment, internships, and
                  corporate partnerships.
                </p>
              </div>

              <div className="cdc-count-chip">
                <FaUsers />
                <span>
                  Showing <strong>{filteredMembers.length}</strong> of{" "}
                  {sortedMembers.length}
                </span>
              </div>
            </div>

            {sortedMembers.length > 0 && (
              <div className="cdc-filter-bar">
                <div className="cdc-toolbar-top">
                  <div className="cdc-search-box">
                    <FaSearch className="cdc-search-icon" />
                    <input
                      type="text"
                      placeholder="Search by member name, designation, role, or email..."
                      aria-label="Search CDC team members"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                      <button
                        type="button"
                        className="cdc-search-clear-btn"
                        onClick={() => setSearch("")}
                        aria-label="Clear search"
                      >
                        <FaTimes />
                      </button>
                    )}
                  </div>

                  <div className="cdc-toolbar-actions">
                    <select
                      className="cdc-sort-select"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      aria-label="Sort CDC team members"
                    >
                      <option value="priority">Role Priority</option>
                      <option value="name-asc">Name (A–Z)</option>
                    </select>

                    {hasActiveFilters && (
                      <button
                        type="button"
                        className="cdc-reset-pills-btn"
                        onClick={clearFilters}
                      >
                        <FaTimes /> Clear All
                      </button>
                    )}
                  </div>
                </div>

                {roleOptions.length > 2 && (
                  <div className="cdc-role-pills">
                    {roleOptions.map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        className={`cdc-role-pill ${
                          roleFilter === opt.label ? "is-active" : ""
                        }`}
                        onClick={() => setRoleFilter(opt.label)}
                      >
                        {opt.label}
                        <span>{opt.count}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {filteredMembers.length > 0 ? (
              <div className="cdc-members-grid">
                {filteredMembers.map((member, index) => (
                  <TeamCard
                    key={member._id || member.id || `cdc-${index}`}
                    member={member}
                    index={index}
                    onViewProfile={handleViewProfile}
                  />
                ))}
              </div>
            ) : (
              <div className="cdc-empty-box">
                <FaUsers />
                <h4>
                  {sortedMembers.length === 0
                    ? "CDC Team Information Unavailable"
                    : "No Matching Team Members Found"}
                </h4>
                <p>
                  {sortedMembers.length === 0
                    ? "Corporate Development Cell member profiles will be displayed here once updated."
                    : "Try clearing your search query or switching the role filter."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="cdc-retry-btn mt-2"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </section>

          {/* ================= Overview & Focus Pillars ================= */}
          <section className="cdc-section">
            <Row className="align-items-center g-4 mb-4">
              <Col lg={8}>
                <span className="cdc-section-eyebrow">
                  Industry Connect &amp; Careers
                </span>
                <h2>Bridging Academia &amp; Industry</h2>
                <p>
                  The Corporate Development Cell (CDC) at IMS Engineering
                  College serves as the dedicated interface between graduating
                  talent and leading organizations across technology, core
                  engineering, consulting, and management sectors.
                </p>
                <div className="cdc-intro-chips">
                  <span>
                    <FaCheckCircle /> Structured Placement Readiness
                  </span>
                  <span>
                    <FaCheckCircle /> Corporate Engagement
                  </span>
                  <span>
                    <FaCheckCircle /> Internship Pipelines
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="cdc-highlight-box">
                  <div className="cdc-highlight-icon">
                    <FaUsers />
                  </div>
                  <h3>Student-First Mentorship</h3>
                  <p>
                    Personalized career guidance, recruiter coordination, and
                    holistic employability enhancement throughout the academic
                    journey.
                  </p>
                </div>
              </Col>
            </Row>

            <Row className="g-3">
              {CDC_PILLARS.map((item) => (
                <Col lg={3} md={6} sm={6} key={item.title}>
                  <div className="cdc-pillar-card">
                    <div className="cdc-pillar-icon">{item.icon}</div>
                    <h4>{item.title}</h4>
                    <p>{item.desc}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </section>

          {/* ================= Bottom CTA Banner + Cross-Links ================= */}
          <section className="cdc-cta-banner">
            <div className="cdc-cta-content">
              <span className="cdc-cta-badge">Corporate Partnerships</span>
              <h3>Partner With IMSEC for Campus Recruitment</h3>
              <p>
                We welcome recruiters and industry leaders for campus hiring,
                summer internships, technical workshops, and Center of
                Excellence collaborations.
              </p>
            </div>

            <div className="cdc-cta-links">
              <Link
                to="/Placements/PlacementsRecords"
                className="cdc-cta-btn"
              >
                Placement Records <FaArrowRight />
              </Link>
              <Link
                to="/Placements/OurRecruiters"
                className="cdc-cta-btn cdc-cta-btn-ghost"
              >
                Our Recruiters <FaArrowRight />
              </Link>
              <Link
                to="/Placements/PlacementPolicy"
                className="cdc-cta-btn cdc-cta-btn-ghost"
              >
                Placement Policy <FaArrowRight />
              </Link>
            </div>
          </section>
        </div>
      </div>

      {/* ================= Profile Modal ================= */}
      <Modal
        show={showModal}
        onHide={handleCloseModal}
        size="lg"
        centered
        scrollable
        className="cdc-team-modal"
      >
        {selectedMember && (
          <>
            <Modal.Header closeButton>
              <div>
                <small>
                  CDC Profile
                  {selectedIndex >= 0 && filteredMembers.length > 0
                    ? ` · ${selectedIndex + 1} of ${filteredMembers.length}`
                    : ""}
                </small>
                <Modal.Title>{selectedMember.name}</Modal.Title>
              </div>
            </Modal.Header>

            <Modal.Body>
              <Row className="g-4 align-items-start">
                <Col md={4} className="text-center">
                  {selectedMember.image ? (
                    <img
                      src={selectedMember.image}
                      alt={selectedMember.imageAlt || selectedMember.name}
                      className="cdc-profile-modal-image"
                    />
                  ) : (
                    <div className="cdc-profile-modal-no-image">
                      <FaUsers />
                    </div>
                  )}
                </Col>

                <Col md={8}>
                  <span className="cdc-modal-role">
                    {getRoleLabel(selectedMember.role)}
                  </span>
                  <h3>{selectedMember.name}</h3>
                  <h5>{selectedMember.designation}</h5>

                  {selectedMember.qualification && (
                    <p>
                      <FaGraduationCap />
                      <strong>Qualification:</strong>{" "}
                      {selectedMember.qualification}
                    </p>
                  )}

                  {selectedMember.experience && (
                    <p>
                      <FaBriefcase />
                      <strong>Experience:</strong> {selectedMember.experience}
                    </p>
                  )}

                  {selectedMember.email && (
                    <p>
                      <FaEnvelope />
                      <strong>Email:</strong>{" "}
                      <a href={`mailto:${selectedMember.email}`}>
                        {selectedMember.email}
                      </a>
                    </p>
                  )}

                  {selectedMember.phone && (
                    <p>
                      <FaPhoneAlt />
                      <strong>Phone:</strong>{" "}
                      <a href={`tel:${selectedMember.phone}`}>
                        {selectedMember.phone}
                      </a>
                    </p>
                  )}
                </Col>
              </Row>

              {selectedMember.message && (
                <div className="cdc-modal-section">
                  <h5>Message</h5>
                  <p>{selectedMember.message}</p>
                </div>
              )}

              {selectedMember.description && (
                <div className="cdc-modal-section">
                  <h5>About</h5>
                  <p>{selectedMember.description}</p>
                </div>
              )}
            </Modal.Body>

            <Modal.Footer className="cdc-modal-footer">
              <div className="cdc-modal-nav-group">
                {filteredMembers.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="cdc-modal-nav-btn"
                      onClick={handlePrevMember}
                    >
                      <FaChevronLeft /> Previous
                    </button>
                    <button
                      type="button"
                      className="cdc-modal-nav-btn"
                      onClick={handleNextMember}
                    >
                      Next <FaChevronRight />
                    </button>
                  </>
                )}
              </div>

              <div className="cdc-modal-action-group">
                {selectedMember.linkedin && (
                  <Button
                    className="cdc-modal-linkedin-btn"
                    href={normalizeExternalUrl(selectedMember.linkedin)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaLinkedin /> LinkedIn Profile
                  </Button>
                )}
                <Button variant="secondary" onClick={handleCloseModal}>
                  Close
                </Button>
              </div>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </main>
  );
}

export default CDCTeam;

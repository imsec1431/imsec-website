import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Col, Modal, Row, Spinner } from "react-bootstrap";
import {
  FaArrowRight,
  FaBriefcase,
  FaBuilding,
  FaChalkboardTeacher,
  FaCheckCircle,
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
  FaUserTie,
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

const TeamCard = ({ member, onViewProfile }) => {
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

    return sortedMembers.filter((member) => {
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
        ]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(query));

      return matchesRole && matchesQuery;
    });
  }, [sortedMembers, search, roleFilter]);

  const hasActiveFilters = Boolean(search.trim()) || roleFilter !== "All";

  const clearFilters = () => {
    setSearch("");
    setRoleFilter("All");
  };

  const handleViewProfile = (member) => {
    setSelectedMember(member);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedMember(null);
  };

  if (loading) {
    return (
      <main className="cdc-team-page">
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
      {/* ================= Hero Banner (90% Width, Centered, Simple Solid Navy) ================= */}
      <section className="cdc-hero">
        <div className="cdc-hero-content">
          <span className="cdc-hero-eyebrow">CAREER &amp; PLACEMENTS</span>
          <h1>Corporate Development Cell</h1>
          <p>
            Empowering IMSEC students through industry mentorship, career
            readiness training, internships, corporate collaborations, and
            campus placements.
          </p>

          <div className="cdc-hero-meta">
            <span>
              <FaUserTie />
              <strong>{sortedMembers.length}</strong> CDC Team Members
            </span>
            <span>
              <FaHandshake />
              Corporate Collaborations
            </span>
            <span>
              <FaBriefcase />
              Training &amp; Campus Placements
            </span>
          </div>
        </div>
      </section>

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

          {/* ================= Overview & Focus Pillars ================= */}
          <section className="cdc-section">
            <Row className="align-items-center g-4 mb-4">
              <Col lg={8}>
                <span className="cdc-section-eyebrow">
                  INDUSTRY CONNECT &amp; CAREERS
                </span>
                <h2>Bridging Academia &amp; Industry</h2>
                <p>
                  The Corporate Development Cell (CDC) at IMS Engineering College
                  serves as the dedicated interface between graduating talent
                  and leading organizations across technology, core engineering,
                  consulting, and management sectors.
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

          {/* ================= Team Directory Section ================= */}
          <section className="cdc-section" aria-labelledby="cdc-team-heading">
            <div className="cdc-directory-head">
              <div>
                <span className="cdc-section-eyebrow">LEADERSHIP &amp; TEAM</span>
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
                    {hasActiveFilters && (
                      <button
                        type="button"
                        className="cdc-reset-pills-btn"
                        onClick={clearFilters}
                      >
                        Clear All
                      </button>
                    )}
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

          {/* ================= Bottom CTA Banner ================= */}
          <div className="cdc-cta-banner">
            <span className="cdc-cta-badge">CORPORATE PARTNERSHIPS</span>
            <h3>Partner With IMSEC for Campus Recruitment</h3>
            <p>
              We welcome recruiters and industry leaders for campus hiring,
              summer internships, technical workshops, and Center of Excellence
              collaborations.
            </p>
          </div>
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
              <Modal.Title>{selectedMember.name}</Modal.Title>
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

            <Modal.Footer>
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
            </Modal.Footer>
          </>
        )}
      </Modal>
    </main>
  );
}

export default CDCTeam;

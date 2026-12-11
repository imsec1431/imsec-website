import React, { useEffect, useMemo, useState } from "react";
import {
  FaArrowRight,
  FaAward,
  FaBriefcase,
  FaChevronLeft,
  FaChevronRight,
  FaEnvelope,
  FaGraduationCap,
  FaList,
  FaSearch,
  FaTh,
  FaTimes,
  FaUserTie,
} from "react-icons/fa";
import csdCampusBanner from "../CSD/csd-campus-banner.jpg";
import "../CSS/Faculty.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const DEPARTMENT_SLUG = "computer-science-and-engineering-ai-and-ml";
const PAGE_SIZE = 8;

const FacultyHero = ({ subtitle }) => (
  <section className="csdFacHero">
    <div className="csdFacHeroMedia">
      <img
        src={csdCampusBanner}
        alt="IMS Engineering College Campus"
        className="csdFacHeroImg"
      />
    </div>
    <div className="csdFacHeroSlash" aria-hidden="true" />
    <div className="csdFacHeroPanel">
      <div className="csdFacHeroText">
        <span className="csdFacEyebrow">FACULTY &amp; MENTORS</span>
        <h2>Department Faculty</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  </section>
);

const Faculty = () => {
  const [faculty, setFaculty] = useState([]);
  const [search, setSearch] = useState("");
  const [designationFilter, setDesignationFilter] = useState("ALL");
  const [specializationFilter, setSpecializationFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMember, setSelectedMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        setLoading(true);
        setError("");

        const facultyResponse = await fetch(
          `${API_BASE_URL}/api/department-faculty/slug/${DEPARTMENT_SLUG}`,
        );
        const facultyResult = await facultyResponse.json();

        if (!facultyResponse.ok) {
          throw new Error(facultyResult.message || "Unable to load faculty");
        }

        const facultyData = Array.isArray(facultyResult.data)
          ? facultyResult.data
          : [];

        setFaculty(facultyData.filter((item) => item?.status === "Active"));
      } catch (err) {
        console.error("Faculty Fetch Error:", err);
        setError(err.message || "Failed to load faculty");
        setFaculty([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFaculty();
  }, []);

  useEffect(() => {
    if (!selectedMember) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedMember(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedMember]);

  const designations = useMemo(() => {
    const set = new Set();
    faculty.forEach((m) => {
      if (m.designation?.trim()) set.add(m.designation.trim());
    });
    return Array.from(set);
  }, [faculty]);

  const specializations = useMemo(() => {
    const set = new Set();
    faculty.forEach((m) => {
      if (m.specialization?.trim()) {
        m.specialization
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .forEach((s) => set.add(s));
      }
    });
    return Array.from(set);
  }, [faculty]);

  const filteredFaculty = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return [...faculty]
      .sort((a, b) => {
        if (a.isHOD !== b.isHOD) return a.isHOD ? -1 : 1;
        return (a.priority || 0) - (b.priority || 0);
      })
      .filter((item) => {
        if (
          designationFilter !== "ALL" &&
          item.designation?.trim() !== designationFilter
        ) {
          return false;
        }

        if (
          specializationFilter !== "ALL" &&
          !item.specialization
            ?.toLowerCase()
            .includes(specializationFilter.toLowerCase())
        ) {
          return false;
        }

        if (!keyword) return true;

        return (
          item.name?.toLowerCase().includes(keyword) ||
          item.designation?.toLowerCase().includes(keyword) ||
          item.qualification?.toLowerCase().includes(keyword) ||
          item.specialization?.toLowerCase().includes(keyword)
        );
      });
  }, [faculty, search, designationFilter, specializationFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, designationFilter, specializationFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredFaculty.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedFaculty = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredFaculty.slice(start, start + PAGE_SIZE);
  }, [filteredFaculty, safePage]);

  if (loading) {
    return (
      <div className="facultyPage csdFacultyPage">
        <FacultyHero subtitle="Loading faculty information..." />
        <div className="csdFacStateBox">Loading Faculty...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="facultyPage csdFacultyPage">
        <FacultyHero subtitle="Meet our highly qualified and experienced faculty members." />
        <div className="csdFacStateBox is-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="facultyPage csdFacultyPage">
      <FacultyHero subtitle="Meet our highly qualified and experienced faculty members dedicated to excellence in teaching, research and innovation." />

      {/* ======================================================
            SEARCH, FILTER & VIEW TOGGLE BAR
      ====================================================== */}
      <section className="csdFacToolbar">
        <div className="csdFacSearchWrap">
          <FaSearch className="csdFacSearchIcon" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search Faculty by Name, Designation or Specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search Faculty"
          />
        </div>

        <div className="csdFacFiltersWrap">
          <select
            className="csdFacSelect"
            value={designationFilter}
            onChange={(e) => setDesignationFilter(e.target.value)}
            aria-label="Filter by Designation"
          >
            <option value="ALL">All Designations</option>
            {designations.map((des) => (
              <option key={des} value={des}>
                {des}
              </option>
            ))}
          </select>

          <select
            className="csdFacSelect"
            value={specializationFilter}
            onChange={(e) => setSpecializationFilter(e.target.value)}
            aria-label="Filter by Specialization"
          >
            <option value="ALL">All Specializations</option>
            {specializations.map((spec) => (
              <option key={spec} value={spec}>
                {spec}
              </option>
            ))}
          </select>

          <div className="csdFacViewToggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`csdFacViewItem ${viewMode === "grid" ? "is-active" : ""}`}
              onClick={() => setViewMode("grid")}
              aria-label="Grid View"
              title="Grid View"
            >
              <FaTh aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`csdFacViewItem ${viewMode === "list" ? "is-active" : ""}`}
              onClick={() => setViewMode("list")}
              aria-label="List View"
              title="List View"
            >
              <FaList aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* ======================================================
            FACULTY CARDS (GRID / LIST)
      ====================================================== */}
      {paginatedFaculty.length > 0 ? (
        <section
          className={`csdFacCards ${viewMode === "list" ? "is-list" : "is-grid"}`}
        >
          {paginatedFaculty.map((member) => {
            const photoSrc = member.photo?.url || member.photo;
            const roleText = member.isHOD
              ? `${member.designation || "Professor"} & HOD`
              : member.designation || "Faculty Member";

            return (
              <article className="csdFacCard" key={member._id}>
                <div className="csdFacCardTop">
                  <div className="csdFacPhoto">
                    {photoSrc ? (
                      <img
                        src={photoSrc}
                        alt={member.name}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="csdFacPhotoFallback" aria-hidden="true">
                        <FaUserTie />
                      </div>
                    )}
                  </div>

                  <div className="csdFacHeadMeta">
                    <h3>{member.name}</h3>
                    <span className="csdFacDesignation">{roleText}</span>
                  </div>
                </div>

                <div className="csdFacMetaList">
                  {member.qualification && (
                    <div className="csdFacMetaRow">
                      <FaGraduationCap aria-hidden="true" />
                      <span>{member.qualification}</span>
                    </div>
                  )}

                  {member.specialization && (
                    <div className="csdFacMetaRow">
                      <FaAward aria-hidden="true" />
                      <span>
                        <strong>Specialization:</strong> {member.specialization}
                      </span>
                    </div>
                  )}

                  {member.experience && (
                    <div className="csdFacMetaRow">
                      <FaBriefcase aria-hidden="true" />
                      <span>{member.experience}</span>
                    </div>
                  )}

                  {member.email && (
                    <div className="csdFacMetaRow">
                      <FaEnvelope aria-hidden="true" />
                      <span>{member.email}</span>
                    </div>
                  )}
                </div>

                <div className="csdFacCardFooter">
                  <button
                    type="button"
                    className="csdFacProfileLink"
                    onClick={() => setSelectedMember(member)}
                  >
                    <span>View Profile</span>
                    <FaArrowRight aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="csdFacStateBox">
          <h3>No Faculty Found</h3>
          <p>No active faculty members match your search or filter criteria.</p>
        </div>
      )}

      {/* ======================================================
            PAGINATION
      ====================================================== */}
      {totalPages > 1 && (
        <nav className="csdFacPagination" aria-label="Faculty pages">
          <button
            type="button"
            className="csdFacPageNav"
            disabled={safePage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          >
            <FaChevronLeft aria-hidden="true" />
            <span>Previous</span>
          </button>

          <div className="csdFacPageNumbers">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                type="button"
                key={page}
                className={`csdFacPageNum ${safePage === page ? "is-active" : ""}`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="csdFacPageNav"
            disabled={safePage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          >
            <span>Next</span>
            <FaChevronRight aria-hidden="true" />
          </button>
        </nav>
      )}

      {/* ======================================================
            FACULTY PROFILE MODAL
      ====================================================== */}
      {selectedMember && (
        <div
          className="csdFacModalOverlay"
          role="dialog"
          aria-modal="true"
          aria-label={selectedMember.name}
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="csdFacModalCard"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="csdFacModalClose"
              onClick={() => setSelectedMember(null)}
              aria-label="Close profile"
            >
              <FaTimes />
            </button>

            <div className="csdFacModalTop">
              <div className="csdFacModalPhoto">
                {selectedMember.photo?.url || selectedMember.photo ? (
                  <img
                    src={selectedMember.photo?.url || selectedMember.photo}
                    alt={selectedMember.name}
                  />
                ) : (
                  <div className="csdFacPhotoFallback" aria-hidden="true">
                    <FaUserTie />
                  </div>
                )}
              </div>

              <div>
                <h3>{selectedMember.name}</h3>
                <span className="csdFacDesignation">
                  {selectedMember.isHOD
                    ? `${selectedMember.designation || "Professor"} & HOD`
                    : selectedMember.designation}
                </span>
              </div>
            </div>

            {selectedMember.description && (
              <p className="csdFacModalBio">{selectedMember.description}</p>
            )}

            <div className="csdFacModalMeta">
              {selectedMember.qualification && (
                <div className="csdFacMetaRow">
                  <FaGraduationCap aria-hidden="true" />
                  <span>{selectedMember.qualification}</span>
                </div>
              )}
              {selectedMember.experience && (
                <div className="csdFacMetaRow">
                  <FaBriefcase aria-hidden="true" />
                  <span>{selectedMember.experience}</span>
                </div>
              )}
              {selectedMember.specialization && (
                <div className="csdFacMetaRow">
                  <FaAward aria-hidden="true" />
                  <span>
                    <strong>Specialization:</strong>{" "}
                    {selectedMember.specialization}
                  </span>
                </div>
              )}
              {selectedMember.email && (
                <div className="csdFacMetaRow">
                  <FaEnvelope aria-hidden="true" />
                  <a href={`mailto:${selectedMember.email}`}>
                    {selectedMember.email}
                  </a>
                </div>
              )}
            </div>

            {selectedMember.linkedinUrl && (
              <div className="csdFacModalFooter">
                <a
                  href={selectedMember.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="csdFacLinkedinAction"
                >
                  <span>View LinkedIn Profile</span>
                  <FaArrowRight aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Faculty;

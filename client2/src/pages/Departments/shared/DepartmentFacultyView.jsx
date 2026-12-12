import React, { useEffect, useMemo, useState } from "react";
import {
  FaArrowRight,
  FaAward,
  FaBriefcase,
  FaChevronLeft,
  FaChevronRight,
  FaEnvelope,
  FaGraduationCap,
  FaHome,
  FaList,
  FaSearch,
  FaTh,
  FaTimes,
  FaUniversity,
  FaUser,
  FaUsers,
  FaUserTie,
} from "react-icons/fa";
import facultyHeroBanner from "./faculty-hero-banner.jpg";
import "../CSS/Faculty.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const CAROUSEL_PAGE_SIZE = 10;

const SUPPORT_STAFF_KEYWORDS = [
  "attendant",
  "lab assistant",
  "office assistant",
  "technical assistant",
  "support staff",
  "technician",
  "clerk",
  "peon",
  "caretaker",
  "storekeeper",
  "operator",
  "instructor",
  "helper",
  "demonstrator",
  "lab incharge",
  "system admin",
  "programmer",
];

const isSupportStaff = (member) => {
  if (!member || member.isHOD) return false;
  const des = (member.designation || "").toLowerCase().trim();
  if (!des) return false;
  if (
    des.includes("professor") ||
    des.includes("lecturer") ||
    des.includes("hod") ||
    des.includes("dean") ||
    des.includes("director")
  ) {
    return false;
  }
  return SUPPORT_STAFF_KEYWORDS.some((kw) => des.includes(kw));
};

const formatExperience = (exp) => {
  const val = String(exp || "").trim();
  if (!val) return "";
  return /^experience\s*:/i.test(val) ? val : `Experience: ${val}`;
};

const FacultyHero = ({ departmentShortName, subtitle }) => (
  <section className="csdFacHero">
    <div className="csdFacHeroMedia">
      <img
        src={facultyHeroBanner}
        alt="IMS Engineering College Campus"
        className="csdFacHeroImg"
      />
    </div>
    <div className="csdFacHeroWave" aria-hidden="true" />
    <div className="csdFacHeroSlash" aria-hidden="true" />
    <div className="csdFacHeroPanel">
      <div className="csdFacHeroText">
        <span className="csdFacEyebrow">
          <FaHome style={{ fontSize: "11px" }} aria-hidden="true" />
          <span>DEPARTMENT OF {departmentShortName}</span>
          <span className="csdFacEyebrowLine" aria-hidden="true" />
        </span>
        <h2>
          Department <span className="csdFacHeroAccent">Faculty</span>
        </h2>
        <p>{subtitle}</p>
      </div>
    </div>
  </section>
);

const MemberCard = ({ member, onViewProfile }) => {
  const photoSrc = member.photo?.url || member.photo;
  const roleText = member.isHOD
    ? `${member.designation || "Professor"} & HoD`
    : member.designation || "Faculty Member";
  const expText = formatExperience(member.experience);

  return (
    <article className="csdFacCard">
      <div className="csdFacCardCornerWave" aria-hidden="true" />
      <FaUniversity className="csdFacCardWatermark" aria-hidden="true" />
      <div className="csdFacCardInner">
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

        <div className="csdFacCardBody">
          <div className="csdFacHeadMeta">
            <h3>{member.name}</h3>
            <div className="csdFacDesignationWrap">
              <span className="csdFacDesignation">
                {isSupportStaff(member) ? (
                  <FaBriefcase style={{ fontSize: "11px" }} aria-hidden="true" />
                ) : (
                  <FaGraduationCap style={{ fontSize: "12px" }} aria-hidden="true" />
                )}
                <span>{roleText}</span>
              </span>
              <span className="csdFacDesignationSlash" aria-hidden="true" />
            </div>
          </div>

          <div className="csdFacMetaList">
            {member.qualification && (
              <div className="csdFacMetaRow">
                <FaGraduationCap aria-hidden="true" />
                <span className="csdFacMetaDivider" aria-hidden="true" />
                <span>{member.qualification}</span>
              </div>
            )}

            {member.specialization && (
              <div className="csdFacMetaRow">
                <FaAward aria-hidden="true" />
                <span className="csdFacMetaDivider" aria-hidden="true" />
                <span>
                  <strong>Specialization:</strong> {member.specialization}
                </span>
              </div>
            )}

            {expText && (
              <div className="csdFacMetaRow">
                <FaBriefcase aria-hidden="true" />
                <span className="csdFacMetaDivider" aria-hidden="true" />
                <span>{expText}</span>
              </div>
            )}

            {member.email && (
              <div className="csdFacMetaRow">
                <FaEnvelope aria-hidden="true" />
                <span className="csdFacMetaDivider" aria-hidden="true" />
                <span>{member.email}</span>
              </div>
            )}
          </div>

          <div className="csdFacCardFooter">
            <button
              type="button"
              className="csdFacProfileLink"
              onClick={() => onViewProfile(member)}
            >
              <FaUser className="csdFacProfileUserIcon" aria-hidden="true" />
              <span>View Profile</span>
              <FaArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

const DepartmentFacultyView = ({
  departmentSlug,
  departmentShortName = "DEPARTMENT",
}) => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);

  // Faculty filters & carousel state
  const [search, setSearch] = useState("");
  const [designationFilter, setDesignationFilter] = useState("ALL");
  const [specializationFilter, setSpecializationFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);

  // Attendant / Support Staff filters & carousel state
  const [staffSearch, setStaffSearch] = useState("");
  const [staffDesignationFilter, setStaffDesignationFilter] = useState("ALL");
  const [staffViewMode, setStaffViewMode] = useState("grid");
  const [staffPage, setStaffPage] = useState(1);

  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(
          `${API_BASE_URL}/api/department-faculty/slug/${departmentSlug}`,
        );
        const result = await res.json();

        if (!res.ok) {
          throw new Error(result.message || "Unable to load faculty");
        }

        const data = Array.isArray(result.data) ? result.data : [];
        setMembers(data.filter((item) => item?.status === "Active"));
      } catch (err) {
        console.error("Faculty Fetch Error:", err);
        setError(err.message || "Failed to load faculty");
        setMembers([]);
      } finally {
        setLoading(false);
      }
    };

    if (departmentSlug) {
      fetchFaculty();
    }
  }, [departmentSlug]);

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

  const facultyList = useMemo(
    () => members.filter((m) => !isSupportStaff(m)),
    [members],
  );

  const supportStaffList = useMemo(
    () => members.filter((m) => isSupportStaff(m)),
    [members],
  );

  const designations = useMemo(() => {
    const set = new Set();
    facultyList.forEach((m) => {
      if (m.designation?.trim()) set.add(m.designation.trim());
    });
    return Array.from(set);
  }, [facultyList]);

  const specializations = useMemo(() => {
    const set = new Set();
    facultyList.forEach((m) => {
      if (m.specialization?.trim()) {
        m.specialization
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .forEach((s) => set.add(s));
      }
    });
    return Array.from(set);
  }, [facultyList]);

  const staffDesignations = useMemo(() => {
    const set = new Set();
    supportStaffList.forEach((m) => {
      if (m.designation?.trim()) set.add(m.designation.trim());
    });
    return Array.from(set);
  }, [supportStaffList]);

  const filteredFaculty = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return [...facultyList]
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
  }, [facultyList, search, designationFilter, specializationFilter]);

  const filteredStaff = useMemo(() => {
    const keyword = staffSearch.toLowerCase().trim();

    return [...supportStaffList]
      .sort((a, b) => (a.priority || 0) - (b.priority || 0))
      .filter((item) => {
        if (
          staffDesignationFilter !== "ALL" &&
          item.designation?.trim() !== staffDesignationFilter
        ) {
          return false;
        }

        if (!keyword) return true;

        return (
          item.name?.toLowerCase().includes(keyword) ||
          item.designation?.toLowerCase().includes(keyword) ||
          item.qualification?.toLowerCase().includes(keyword)
        );
      });
  }, [supportStaffList, staffSearch, staffDesignationFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, designationFilter, specializationFilter]);

  useEffect(() => {
    setStaffPage(1);
  }, [staffSearch, staffDesignationFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredFaculty.length / CAROUSEL_PAGE_SIZE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const visibleFaculty = useMemo(() => {
    const start = (safePage - 1) * CAROUSEL_PAGE_SIZE;
    return filteredFaculty.slice(start, start + CAROUSEL_PAGE_SIZE);
  }, [filteredFaculty, safePage]);

  const staffTotalPages = Math.max(
    1,
    Math.ceil(filteredStaff.length / CAROUSEL_PAGE_SIZE),
  );
  const safeStaffPage = Math.min(staffPage, staffTotalPages);
  const visibleStaff = useMemo(() => {
    const start = (safeStaffPage - 1) * CAROUSEL_PAGE_SIZE;
    return filteredStaff.slice(start, start + CAROUSEL_PAGE_SIZE);
  }, [filteredStaff, safeStaffPage]);

  if (loading) {
    return (
      <div className="facultyPage csdFacultyPage">
        <FacultyHero
          departmentShortName={departmentShortName}
          subtitle="Loading faculty information..."
        />
        <div className="csdFacStateBox">Loading Faculty...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="facultyPage csdFacultyPage">
        <FacultyHero
          departmentShortName={departmentShortName}
          subtitle="Meet our dedicated faculty members and support staff committed to academic and administrative excellence."
        />
        <div className="csdFacStateBox is-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="facultyPage csdFacultyPage">
      <FacultyHero
        departmentShortName={departmentShortName}
        subtitle="Meet our dedicated faculty members and support staff committed to academic and administrative excellence."
      />

      {/* ======================================================
            FACULTY SECTION HEADER + TOOLBAR
      ====================================================== */}
      <section className="csdFacSectionBlock">
        <div className="csdFacSectionHeaderRow">
          <div className="csdFacSectionRibbon">
            <FaUsers className="csdFacSectionIcon" aria-hidden="true" />
            <h3>Faculty</h3>
          </div>

          <div className="csdFacToolbarInline">
            <div className="csdFacSearchWrap">
              <FaSearch className="csdFacSearchIcon" aria-hidden="true" />
              <input
                type="text"
                placeholder="Search by Name, Designation or Specialization..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search Faculty"
              />
            </div>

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
        </div>

        {/* ======================================================
              FACULTY CAROUSEL / LIST
        ====================================================== */}
        {visibleFaculty.length > 0 ? (
          <div className="csdFacCarouselWrap">
            {totalPages > 1 && (
              <button
                type="button"
                className="csdFacArrowBtn is-prev"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="Previous faculty"
              >
                <FaChevronLeft aria-hidden="true" />
              </button>
            )}

            <div
              className={`csdFacCards ${viewMode === "list" ? "is-list" : "is-grid"}`}
            >
              {visibleFaculty.map((member) => (
                <MemberCard
                  key={member._id}
                  member={member}
                  onViewProfile={setSelectedMember}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <button
                type="button"
                className="csdFacArrowBtn is-next"
                disabled={safePage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                aria-label="Next faculty"
              >
                <FaChevronRight aria-hidden="true" />
              </button>
            )}
          </div>
        ) : (
          <div className="csdFacStateBox">
            <h3>No Faculty Found</h3>
            <p>No active faculty members match your search or filter criteria.</p>
          </div>
        )}

        {totalPages > 1 && (
          <div className="csdFacDotsRow" aria-label="Faculty slides">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                type="button"
                key={page}
                className={`csdFacDot ${safePage === page ? "is-active" : ""}`}
                onClick={() => setCurrentPage(page)}
                aria-label={`Slide ${page}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* ======================================================
            ATTENDANT (SUPPORT STAFF) SECTION
      ====================================================== */}
      {supportStaffList.length > 0 && (
        <section className="csdFacSectionBlock is-staff">
          <div className="csdFacSectionHeaderRow">
            <div className="csdFacSectionRibbon">
              <FaUsers className="csdFacSectionIcon" aria-hidden="true" />
              <h3>
                Attendant <span>(Support Staff)</span>
              </h3>
            </div>

            <div className="csdFacToolbarInline">
              <div className="csdFacSearchWrap">
                <FaSearch className="csdFacSearchIcon" aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Search by Name, Designation..."
                  value={staffSearch}
                  onChange={(e) => setStaffSearch(e.target.value)}
                  aria-label="Search Support Staff"
                />
              </div>

              <select
                className="csdFacSelect"
                value={staffDesignationFilter}
                onChange={(e) => setStaffDesignationFilter(e.target.value)}
                aria-label="Filter Support Staff by Designation"
              >
                <option value="ALL">All Designations</option>
                {staffDesignations.map((des) => (
                  <option key={des} value={des}>
                    {des}
                  </option>
                ))}
              </select>

              <div
                className="csdFacViewToggle"
                role="group"
                aria-label="Support staff view mode"
              >
                <button
                  type="button"
                  className={`csdFacViewItem ${staffViewMode === "grid" ? "is-active" : ""}`}
                  onClick={() => setStaffViewMode("grid")}
                  aria-label="Grid View"
                  title="Grid View"
                >
                  <FaTh aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={`csdFacViewItem ${staffViewMode === "list" ? "is-active" : ""}`}
                  onClick={() => setStaffViewMode("list")}
                  aria-label="List View"
                  title="List View"
                >
                  <FaList aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {visibleStaff.length > 0 ? (
            <div className="csdFacCarouselWrap">
              {staffTotalPages > 1 && (
                <button
                  type="button"
                  className="csdFacArrowBtn is-prev"
                  disabled={safeStaffPage === 1}
                  onClick={() => setStaffPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous support staff"
                >
                  <FaChevronLeft aria-hidden="true" />
                </button>
              )}

              <div
                className={`csdFacCards ${staffViewMode === "list" ? "is-list" : "is-grid"}`}
              >
                {visibleStaff.map((member) => (
                  <MemberCard
                    key={member._id}
                    member={member}
                    onViewProfile={setSelectedMember}
                  />
                ))}
              </div>

              {staffTotalPages > 1 && (
                <button
                  type="button"
                  className="csdFacArrowBtn is-next"
                  disabled={safeStaffPage === staffTotalPages}
                  onClick={() =>
                    setStaffPage((p) => Math.min(staffTotalPages, p + 1))
                  }
                  aria-label="Next support staff"
                >
                  <FaChevronRight aria-hidden="true" />
                </button>
              )}
            </div>
          ) : (
            <div className="csdFacStateBox">
              <h3>No Support Staff Found</h3>
              <p>No active support staff match your search or filter criteria.</p>
            </div>
          )}

          {staffTotalPages > 1 && (
            <div className="csdFacDotsRow" aria-label="Support staff slides">
              {Array.from({ length: staffTotalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    type="button"
                    key={page}
                    className={`csdFacDot ${safeStaffPage === page ? "is-active" : ""}`}
                    onClick={() => setStaffPage(page)}
                    aria-label={`Support staff slide ${page}`}
                  />
                ),
              )}
            </div>
          )}
        </section>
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
                    ? `${selectedMember.designation || "Professor"} & HoD`
                    : selectedMember.designation}
                </span>
              </div>
            </div>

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
                  <span>{formatExperience(selectedMember.experience)}</span>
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

export default DepartmentFacultyView;

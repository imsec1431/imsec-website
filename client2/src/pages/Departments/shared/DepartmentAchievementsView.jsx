import React from "react";
import {
  FaArrowRight,
  FaAward,
  FaBriefcase,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaGlobe,
  FaGraduationCap,
  FaSearch,
  FaTrophy,
  FaUsers,
} from "react-icons/fa";
import csdCampusBanner from "../CSD/csd-campus-banner.jpg";
import "../CSS/DepartmentAchievements.css";

const ITEMS_PER_PAGE = 10;

const getInitials = (name) => {
  if (!name) return "ST";
  const parts = String(name).trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
};

const AchievementHero = ({ departmentName, subtitle }) => (
  <section className="csdAchHero">
    <div className="csdAchHeroMedia">
      <img
        src={csdCampusBanner}
        alt="IMS Engineering College Campus"
        className="csdAchHeroImg"
      />
    </div>
    <div className="csdAchHeroSlash" aria-hidden="true" />
    <div className="csdAchHeroPanel">
      <div className="csdAchHeroText">
        <span className="csdAchEyebrow">EXCELLENCE &amp; HONORS</span>
        <h2>{departmentName}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  </section>
);

const SectionTitleBar = ({ icon: Icon, title, count, onBack }) => (
  <div className="csdAchCardHead">
    <div className="csdAchCardHeadLeft">
      <span className="csdAchCardIcon" aria-hidden="true">
        <Icon />
      </span>
      <h2>{title}</h2>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span className="csdAchCountMark">{count} Records</span>
      {onBack && (
        <button
          type="button"
          className="csdAchPageAction"
          onClick={onBack}
          style={{ padding: "5px 11px", fontSize: 12 }}
        >
          <FaChevronLeft aria-hidden="true" />
          <span>Overview</span>
        </button>
      )}
    </div>
  </div>
);

export default function DepartmentAchievementsView({
  departmentName,
  shortLabel,
  loading,
  error,
  search,
  onSearchChange,
  activeFilter,
  onFilterChange,
  hasExtraModules = false,
  topperData = [],
  achievementData = [],
  internshipData = [],
  departmentAchievementData = [],
  facultyAchievementData = [],
  departmentPage = 1,
  onDepartmentPageChange,
  facultyPage = 1,
  onFacultyPageChange,
}) {
  const heroSubtitle = `Department of ${shortLabel} | IMS Engineering College, Ghaziabad`;

  if (loading) {
    return (
      <div className="achievementPage csdAchievementPage">
        <AchievementHero departmentName={departmentName} subtitle={heroSubtitle} />
        <div className="csdAchStateBox">Loading achievements...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="achievementPage csdAchievementPage">
        <AchievementHero departmentName={departmentName} subtitle={heroSubtitle} />
        <div className="csdAchStateBox is-error">{error}</div>
      </div>
    );
  }

  const tabs = [
    { key: "All", label: "All" },
    { key: "University Toppers", label: "University Toppers" },
    { key: "Global Achievements", label: "Global Achievements" },
    { key: "Internships", label: "Internships" },
    ...(hasExtraModules
      ? [
          { key: "Department Achievements", label: "Department Achievements" },
          { key: "Faculty Achievements", label: "Faculty Achievements" },
        ]
      : []),
  ];

  const kpiCards = [
    {
      key: "University Toppers",
      label: "University Toppers",
      count: topperData.length,
      icon: FaGraduationCap,
      tone: "is-blue",
    },
    {
      key: "Global Achievements",
      label: "Global Achievements",
      count: achievementData.length,
      icon: FaGlobe,
      tone: "is-purple",
    },
    {
      key: "Internships",
      label: "Internships",
      count: internshipData.length,
      icon: FaBriefcase,
      tone: "is-green",
    },
    ...(hasExtraModules
      ? [
          {
            key: "Department Achievements",
            label: "Department Achievements",
            count: departmentAchievementData.length,
            icon: FaAward,
            tone: "is-amber",
          },
          {
            key: "Faculty Achievements",
            label: "Faculty Achievements",
            count: facultyAchievementData.length,
            icon: FaUsers,
            tone: "is-rose",
          },
        ]
      : []),
  ];

  const departmentTotalPages = Math.max(
    1,
    Math.ceil(departmentAchievementData.length / ITEMS_PER_PAGE),
  );
  const facultyTotalPages = Math.max(
    1,
    Math.ceil(facultyAchievementData.length / ITEMS_PER_PAGE),
  );
  const safeDeptPage = Math.min(departmentPage, departmentTotalPages);
  const safeFacultyPage = Math.min(facultyPage, facultyTotalPages);

  const paginatedDepartmentAchievements = departmentAchievementData.slice(
    (safeDeptPage - 1) * ITEMS_PER_PAGE,
    safeDeptPage * ITEMS_PER_PAGE,
  );
  const paginatedFacultyAchievements = facultyAchievementData.slice(
    (safeFacultyPage - 1) * ITEMS_PER_PAGE,
    safeFacultyPage * ITEMS_PER_PAGE,
  );

  return (
    <div className="achievementPage csdAchievementPage">
      <AchievementHero departmentName={departmentName} subtitle={heroSubtitle} />

      <div className="csdAchIntroBar">
        <div className="csdAchIntroLeft">
          <span className="csdAchIntroIcon" aria-hidden="true">
            <FaTrophy />
          </span>
          <div className="csdAchIntroText">
            <h2>Achievements</h2>
            <p>
              Celebrating academic excellence, global achievements, internship
              success, department milestones and faculty recognitions.
            </p>
          </div>
        </div>

        <div className="csdAchInlineSearch">
          <FaSearch aria-hidden="true" />
          <input
            type="text"
            placeholder="Search achievements..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search Achievements"
          />
        </div>
      </div>

      <nav className="csdAchTabBar" aria-label="Achievement Categories">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`csdAchTabItem ${activeFilter === tab.key ? "is-active" : ""}`}
            onClick={() => onFilterChange(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className={`csdAchKpiRow ${!hasExtraModules ? "is-three" : ""}`}>
        {kpiCards.map((card) => {
          const CardIcon = card.icon;
          return (
            <button
              key={card.key}
              type="button"
              className="csdAchKpiBox"
              onClick={() => onFilterChange(card.key)}
            >
              <span className={`csdAchKpiIcon ${card.tone}`} aria-hidden="true">
                <CardIcon />
              </span>
              <div className="csdAchKpiMeta">
                <div className="csdAchKpiNum">{card.count}</div>
                <div className="csdAchKpiName">{card.label}</div>
              </div>
            </button>
          );
        })}
      </div>

      {activeFilter === "All" ? (
        <div className="csdAchBentoGrid">
          {/* LEFT COLUMN */}
          <div className="csdAchBentoCol">
            <section className="csdAchBentoCard">
              <div className="csdAchBentoHead">
                <div className="csdAchBentoHeadLeft">
                  <FaGraduationCap aria-hidden="true" />
                  <h3>University Toppers</h3>
                </div>
                <button
                  type="button"
                  className="csdAchViewAllLink"
                  onClick={() => onFilterChange("University Toppers")}
                >
                  <span>View All</span>
                  <FaArrowRight aria-hidden="true" />
                </button>
              </div>
              <div className="csdAchBentoBody">
                {topperData.length > 0 ? (
                  <div className="csdAchRankList">
                    {topperData.slice(0, 4).map((item, idx) => (
                      <div className="csdAchRankRow" key={item._id || idx}>
                        <span
                          className={`csdAchRankMedal ${idx < 3 ? `is-${idx + 1}` : ""}`}
                        >
                          {idx + 1}
                        </span>
                        <span className="csdAchAvatarCircle">
                          {getInitials(item.studentName)}
                        </span>
                        <div className="csdAchRowInfo">
                          <div className="csdAchRowTitle">{item.studentName}</div>
                          <div className="csdAchRowSub">
                            {item.semester || item.studentBatch}
                            {item.rollNo ? ` • ${item.rollNo}` : ""}
                          </div>
                        </div>
                        {item.sgpa && (
                          <span className="csdAchSgpaMark">SGPA: {item.sgpa}</span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="csdAchEmptyCell">No university toppers found.</div>
                )}
              </div>
            </section>

            <section className="csdAchBentoCard">
              <div className="csdAchBentoHead">
                <div className="csdAchBentoHeadLeft">
                  <FaBriefcase aria-hidden="true" />
                  <h3>Internships</h3>
                </div>
                <button
                  type="button"
                  className="csdAchViewAllLink"
                  onClick={() => onFilterChange("Internships")}
                >
                  <span>View All</span>
                  <FaArrowRight aria-hidden="true" />
                </button>
              </div>
              <div className="csdAchBentoBody" style={{ padding: 0 }}>
                <div className="csdAchTableWrap" style={{ border: "none", borderRadius: 0 }}>
                  <table className="csdAchTable" style={{ minWidth: 420 }}>
                    <thead>
                      <tr>
                        <th>Student Name</th>
                        <th>Company</th>
                        <th>Stipend</th>
                        <th>Batch</th>
                      </tr>
                    </thead>
                    <tbody>
                      {internshipData.length > 0 ? (
                        internshipData.slice(0, 4).map((item, idx) => (
                          <tr key={item._id || idx}>
                            <td className="csdAchStrongCell">{item.studentName}</td>
                            <td>{item.companyName}</td>
                            <td>
                              <span className="csdAchGoldHighlight">{item.stipend}</span>
                            </td>
                            <td>{item.studentBatch}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="csdAchEmptyCell">
                            No internship records found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="csdAchBentoCol">
            <section className="csdAchBentoCard">
              <div className="csdAchBentoHead">
                <div className="csdAchBentoHeadLeft">
                  <FaGlobe aria-hidden="true" />
                  <h3>Global Achievements</h3>
                </div>
                <button
                  type="button"
                  className="csdAchViewAllLink"
                  onClick={() => onFilterChange("Global Achievements")}
                >
                  <span>View All</span>
                  <FaArrowRight aria-hidden="true" />
                </button>
              </div>
              <div className="csdAchBentoBody">
                {achievementData.length > 0 ? (
                  <div className="csdAchListRows">
                    {achievementData.slice(0, 4).map((item, idx) => (
                      <div className="csdAchListItem" key={item._id || idx}>
                        <div className="csdAchListItemLeft">
                          <FaTrophy aria-hidden="true" />
                          <div>
                            <div className="csdAchRowTitle">
                              {item.programName || item.studentName}
                            </div>
                            <div className="csdAchRowSub">
                              {item.studentName}
                              {item.studentBatch ? ` • ${item.studentBatch}` : ""}
                            </div>
                          </div>
                        </div>
                        {(item.position || item.cashPrize) && (
                          <span className="csdAchPosMark">
                            {item.position || item.cashPrize}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="csdAchEmptyCell">No global achievements found.</div>
                )}
              </div>
            </section>

            {hasExtraModules && (
              <>
                <section className="csdAchBentoCard">
                  <div className="csdAchBentoHead">
                    <div className="csdAchBentoHeadLeft">
                      <FaAward aria-hidden="true" />
                      <h3>Department Achievements</h3>
                    </div>
                    <button
                      type="button"
                      className="csdAchViewAllLink"
                      onClick={() => onFilterChange("Department Achievements")}
                    >
                      <span>View All</span>
                      <FaArrowRight aria-hidden="true" />
                    </button>
                  </div>
                  <div className="csdAchBentoBody">
                    {departmentAchievementData.length > 0 ? (
                      <div className="csdAchListRows">
                        {departmentAchievementData.slice(0, 3).map((item, idx) => (
                          <div className="csdAchListItem" key={item._id || idx}>
                            <div className="csdAchListItemLeft">
                              <FaCheckCircle aria-hidden="true" />
                              <div>
                                <div className="csdAchRowTitle">{item.title}</div>
                                {item.description && (
                                  <div className="csdAchRowSub">{item.description}</div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="csdAchEmptyCell">
                        No department achievements found.
                      </div>
                    )}
                  </div>
                </section>

                <section className="csdAchBentoCard">
                  <div className="csdAchBentoHead">
                    <div className="csdAchBentoHeadLeft">
                      <FaUsers aria-hidden="true" />
                      <h3>Faculty Achievements</h3>
                    </div>
                    <button
                      type="button"
                      className="csdAchViewAllLink"
                      onClick={() => onFilterChange("Faculty Achievements")}
                    >
                      <span>View All</span>
                      <FaArrowRight aria-hidden="true" />
                    </button>
                  </div>
                  <div className="csdAchBentoBody">
                    {facultyAchievementData.length > 0 ? (
                      <div className="csdAchListRows">
                        {facultyAchievementData.slice(0, 3).map((item, idx) => {
                          const faculty =
                            typeof item.facultyId === "object"
                              ? item.facultyId
                              : null;
                          return (
                            <div className="csdAchListItem" key={item._id || idx}>
                              <div className="csdAchListItemLeft">
                                <FaCheckCircle aria-hidden="true" />
                                <div>
                                  <div className="csdAchRowTitle">
                                    {faculty?.name
                                      ? `${faculty.name} — ${item.title || "Recognition"}`
                                      : item.title}
                                  </div>
                                  {item.description && (
                                    <div className="csdAchRowSub">{item.description}</div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="csdAchEmptyCell">
                        No faculty achievements found.
                      </div>
                    )}
                  </div>
                </section>
              </>
            )}
          </div>
        </div>
      ) : null}

      {activeFilter === "Department Achievements" && hasExtraModules && (
        <section className="csdAchSectionCard">
          <SectionTitleBar
            icon={FaAward}
            title="Department Achievements"
            count={departmentAchievementData.length}
            onBack={() => onFilterChange("All")}
          />
          <div className="csdAchTableWrap">
            <table className="csdAchTable">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Title</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {paginatedDepartmentAchievements.length > 0 ? (
                  paginatedDepartmentAchievements.map((item, index) => (
                    <tr key={item._id || index}>
                      <td>{(safeDeptPage - 1) * ITEMS_PER_PAGE + index + 1}</td>
                      <td className="csdAchStrongCell">{item.title}</td>
                      <td>{item.description}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="csdAchEmptyCell">
                      No department achievements found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {departmentTotalPages > 1 && onDepartmentPageChange && (
            <div className="csdAchPagination">
              <button
                type="button"
                className="csdAchPageAction"
                disabled={safeDeptPage === 1}
                onClick={() => onDepartmentPageChange(Math.max(1, safeDeptPage - 1))}
              >
                <FaChevronLeft aria-hidden="true" />
                <span>Previous</span>
              </button>
              <span className="csdAchPageInfo">
                Page {safeDeptPage} of {departmentTotalPages}
              </span>
              <button
                type="button"
                className="csdAchPageAction"
                disabled={safeDeptPage === departmentTotalPages}
                onClick={() =>
                  onDepartmentPageChange(
                    Math.min(departmentTotalPages, safeDeptPage + 1),
                  )
                }
              >
                <span>Next</span>
                <FaChevronRight aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      )}

      {activeFilter === "Faculty Achievements" && hasExtraModules && (
        <section className="csdAchSectionCard">
          <SectionTitleBar
            icon={FaUsers}
            title="Faculty Achievements"
            count={facultyAchievementData.length}
            onBack={() => onFilterChange("All")}
          />
          <div className="csdAchTableWrap">
            <table className="csdAchTable">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Faculty Member</th>
                  <th>Designation</th>
                  <th>Achievement</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {paginatedFacultyAchievements.length > 0 ? (
                  paginatedFacultyAchievements.map((item, index) => {
                    const faculty =
                      typeof item.facultyId === "object" ? item.facultyId : null;
                    return (
                      <tr key={item._id || index}>
                        <td>{(safeFacultyPage - 1) * ITEMS_PER_PAGE + index + 1}</td>
                        <td className="csdAchStrongCell">{faculty?.name || "-"}</td>
                        <td>{faculty?.designation || "-"}</td>
                        <td className="csdAchStrongCell">{item.title || "-"}</td>
                        <td>{item.description || "-"}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="csdAchEmptyCell">
                      No faculty achievements found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {facultyTotalPages > 1 && onFacultyPageChange && (
            <div className="csdAchPagination">
              <button
                type="button"
                className="csdAchPageAction"
                disabled={safeFacultyPage === 1}
                onClick={() =>
                  onFacultyPageChange(Math.max(1, safeFacultyPage - 1))
                }
              >
                <FaChevronLeft aria-hidden="true" />
                <span>Previous</span>
              </button>
              <span className="csdAchPageInfo">
                Page {safeFacultyPage} of {facultyTotalPages}
              </span>
              <button
                type="button"
                className="csdAchPageAction"
                disabled={safeFacultyPage === facultyTotalPages}
                onClick={() =>
                  onFacultyPageChange(
                    Math.min(facultyTotalPages, safeFacultyPage + 1),
                  )
                }
              >
                <span>Next</span>
                <FaChevronRight aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      )}

      {activeFilter === "University Toppers" && (
        <section className="csdAchSectionCard">
          <SectionTitleBar
            icon={FaTrophy}
            title="College Branch Toppers"
            count={topperData.length}
            onBack={() => onFilterChange("All")}
          />
          <div className="csdAchTableWrap">
            <table className="csdAchTable">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Student Name</th>
                  <th>Roll No.</th>
                  <th>SGPA</th>
                  <th>Student Batch</th>
                  <th>Semester</th>
                </tr>
              </thead>
              <tbody>
                {topperData.length > 0 ? (
                  topperData.map((item, index) => (
                    <tr key={item._id || index}>
                      <td>{index + 1}</td>
                      <td className="csdAchStrongCell">{item.studentName}</td>
                      <td>{item.rollNo}</td>
                      <td>
                        <span className="csdAchGoldHighlight">{item.sgpa}</span>
                      </td>
                      <td>{item.studentBatch}</td>
                      <td>{item.semester}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="csdAchEmptyCell">
                      No university toppers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeFilter === "Global Achievements" && (
        <section className="csdAchSectionCard">
          <SectionTitleBar
            icon={FaGlobe}
            title="Student Global Achievements"
            count={achievementData.length}
            onBack={() => onFilterChange("All")}
          />
          <div className="csdAchTableWrap">
            <table className="csdAchTable">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Student Name</th>
                  <th>Program Name</th>
                  <th>Cash / Prize</th>
                  <th>Student Batch</th>
                  <th>Position</th>
                </tr>
              </thead>
              <tbody>
                {achievementData.length > 0 ? (
                  achievementData.map((item, index) => (
                    <tr key={item._id || index}>
                      <td>{index + 1}</td>
                      <td className="csdAchStrongCell">{item.studentName}</td>
                      <td>{item.programName}</td>
                      <td>{item.cashPrize}</td>
                      <td>{item.studentBatch}</td>
                      <td>
                        <span className="csdAchGoldHighlight">{item.position}</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="csdAchEmptyCell">
                      No global achievements found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeFilter === "Internships" && (
        <section className="csdAchSectionCard">
          <SectionTitleBar
            icon={FaBriefcase}
            title="Internship Details"
            count={internshipData.length}
            onBack={() => onFilterChange("All")}
          />
          <div className="csdAchTableWrap">
            <table className="csdAchTable">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Student Name</th>
                  <th>Company Name</th>
                  <th>Stipend</th>
                  <th>Student Batch</th>
                </tr>
              </thead>
              <tbody>
                {internshipData.length > 0 ? (
                  internshipData.map((item, index) => (
                    <tr key={item._id || index}>
                      <td>{index + 1}</td>
                      <td className="csdAchStrongCell">{item.studentName}</td>
                      <td>{item.companyName}</td>
                      <td>
                        <span className="csdAchGoldHighlight">{item.stipend}</span>
                      </td>
                      <td>{item.studentBatch}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="csdAchEmptyCell">
                      No internship records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

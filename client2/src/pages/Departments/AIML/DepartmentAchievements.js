import React, { useEffect, useMemo, useState } from "react";
import {
  FaBriefcase,
  FaBuilding,
  FaChevronLeft,
  FaChevronRight,
  FaGlobe,
  FaSearch,
  FaTrophy,
  FaUserTie,
} from "react-icons/fa";
import csdCampusBanner from "../CSD/csd-campus-banner.jpg";
import { getPublicDepartmentAchievements } from "../../../services/departmentPublicService";
import { getPublicDepartmentAchievementItems } from "../../../services/departmentAchievementItemPublicService";
import { getPublicFacultyAchievementItems } from "../../../services/facultyAchievementItemPublicService";
import "../CSS/DepartmentAchievements.css";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
const DEPARTMENT_SLUG = "computer-science-and-engineering-ai-and-ml";
const ITEMS_PER_PAGE = 10;

const AchievementHero = ({ subtitle }) => (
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
        <h2>Department Achievements</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  </section>
);

const SectionTitleBar = ({ icon: Icon, title, count }) => (
  <div className="csdAchCardHead">
    <div className="csdAchCardHeadLeft">
      <span className="csdAchCardIcon" aria-hidden="true">
        <Icon />
      </span>
      <h2>{title}</h2>
    </div>
    <span className="csdAchCountMark">{count} Records</span>
  </div>
);

const DepartmentAchievements = () => {
  const [achievements, setAchievements] = useState(null);
  const [departmentAchievements, setDepartmentAchievements] = useState([]);
  const [facultyAchievements, setFacultyAchievements] = useState([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [departmentPage, setDepartmentPage] = useState(1);
  const [facultyPage, setFacultyPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getPublicDepartmentAchievements(DEPARTMENT_SLUG);

        if (!response?.success) {
          throw new Error(
            response?.message || "Failed to load department achievements",
          );
        }

        if (!response?.exists || !response?.data) {
          setAchievements({
            collegeBranchToppers: [],
            globalAchievements: [],
            internships: [],
          });
        } else {
          setAchievements({
            collegeBranchToppers: Array.isArray(
              response.data.collegeBranchToppers,
            )
              ? response.data.collegeBranchToppers
              : [],
            globalAchievements: Array.isArray(response.data.globalAchievements)
              ? response.data.globalAchievements
              : [],
            internships: Array.isArray(response.data.internships)
              ? response.data.internships
              : [],
          });
        }

        const departmentResponse = await fetch(
          `${API}/api/departments/slug/${DEPARTMENT_SLUG}`,
        );
        const departmentResult = await departmentResponse.json();

        if (!departmentResponse.ok) {
          throw new Error(
            departmentResult?.message || "Failed to load department",
          );
        }

        const department = departmentResult?.data;
        if (!department?._id) {
          throw new Error("Department ID not found");
        }

        try {
          const deptItemsResponse =
            await getPublicDepartmentAchievementItems(department._id);
          const data = Array.isArray(deptItemsResponse?.data)
            ? deptItemsResponse.data
            : Array.isArray(deptItemsResponse)
              ? deptItemsResponse
              : [];
          setDepartmentAchievements(
            data
              .filter((item) => item?.isActive !== false)
              .sort((a, b) => Number(a.order || 0) - Number(b.order || 0)),
          );
        } catch (err) {
          console.error("Department Achievement Error:", err);
          setDepartmentAchievements([]);
        }

        try {
          const facItemsResponse = await getPublicFacultyAchievementItems(
            department._id,
          );
          const data = Array.isArray(facItemsResponse?.data)
            ? facItemsResponse.data
            : Array.isArray(facItemsResponse)
              ? facItemsResponse
              : [];
          setFacultyAchievements(
            data
              .filter((item) => item?.isActive !== false)
              .sort((a, b) => Number(a.order || 0) - Number(b.order || 0)),
          );
        } catch (err) {
          console.error("Faculty Achievement Error:", err);
          setFacultyAchievements([]);
        }
      } catch (err) {
        console.error("AIML Achievements Error:", err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to load department achievements",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAchievements();
  }, []);

  const universityToppers = useMemo(
    () => achievements?.collegeBranchToppers || [],
    [achievements],
  );
  const globalAchievements = useMemo(
    () => achievements?.globalAchievements || [],
    [achievements],
  );
  const internships = useMemo(
    () => achievements?.internships || [],
    [achievements],
  );

  const departmentAchievementData = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    return [...departmentAchievements].filter((item) => {
      if (!keyword) return true;
      return (
        item.title?.toLowerCase().includes(keyword) ||
        item.description?.toLowerCase().includes(keyword)
      );
    });
  }, [departmentAchievements, search]);

  const facultyAchievementData = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    return [...facultyAchievements].filter((item) => {
      const faculty =
        typeof item.facultyId === "object" ? item.facultyId : null;
      const facultyName = faculty?.name || "";
      const designation = faculty?.designation || "";
      if (!keyword) return true;
      return (
        item.title?.toLowerCase().includes(keyword) ||
        item.description?.toLowerCase().includes(keyword) ||
        facultyName.toLowerCase().includes(keyword) ||
        designation.toLowerCase().includes(keyword)
      );
    });
  }, [facultyAchievements, search]);

  const topperData = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    return [...universityToppers].filter((item) => {
      if (!keyword) return true;
      return (
        item.studentName?.toLowerCase().includes(keyword) ||
        item.rollNo?.toLowerCase().includes(keyword) ||
        item.studentBatch?.toLowerCase().includes(keyword) ||
        item.semester?.toLowerCase().includes(keyword)
      );
    });
  }, [universityToppers, search]);

  const achievementData = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    return [...globalAchievements].filter((item) => {
      if (!keyword) return true;
      return (
        item.studentName?.toLowerCase().includes(keyword) ||
        item.programName?.toLowerCase().includes(keyword) ||
        item.cashPrize?.toLowerCase().includes(keyword) ||
        item.studentBatch?.toLowerCase().includes(keyword) ||
        item.position?.toLowerCase().includes(keyword)
      );
    });
  }, [globalAchievements, search]);

  const internshipData = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    return [...internships].filter((item) => {
      if (!keyword) return true;
      return (
        item.studentName?.toLowerCase().includes(keyword) ||
        item.companyName?.toLowerCase().includes(keyword) ||
        item.stipend?.toLowerCase().includes(keyword) ||
        item.studentBatch?.toLowerCase().includes(keyword)
      );
    });
  }, [internships, search]);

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

  useEffect(() => {
    setDepartmentPage(1);
    setFacultyPage(1);
  }, [search]);

  const filterOptions = [
    {
      key: "All",
      label: "All",
      count:
        departmentAchievementData.length +
        facultyAchievementData.length +
        topperData.length +
        achievementData.length +
        internshipData.length,
    },
    {
      key: "Department Achievements",
      label: "Department Achievements",
      count: departmentAchievementData.length,
    },
    {
      key: "Faculty Achievements",
      label: "Faculty Achievements",
      count: facultyAchievementData.length,
    },
    {
      key: "University Toppers",
      label: "University Toppers",
      count: topperData.length,
    },
    {
      key: "Global Achievements",
      label: "Global Achievements",
      count: achievementData.length,
    },
    {
      key: "Internships",
      label: "Internships",
      count: internshipData.length,
    },
  ];

  const heroSubtitle =
    "Celebrating the academic excellence, department recognitions, faculty milestones, global achievements and internship success of AIML.";

  if (loading) {
    return (
      <div className="achievementPage csdAchievementPage">
        <AchievementHero subtitle={heroSubtitle} />
        <div className="csdAchStateBox">Loading achievements...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="achievementPage csdAchievementPage">
        <AchievementHero subtitle={heroSubtitle} />
        <div className="csdAchStateBox is-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="achievementPage csdAchievementPage">
      <AchievementHero subtitle={heroSubtitle} />

      <section className="csdAchToolbar">
        <div className="csdAchSearchWrap">
          <FaSearch className="csdAchSearchIcon" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search student, faculty, roll no, program, company or achievement..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search Achievements"
          />
        </div>

        <div
          className="csdAchFilterTabs"
          role="tablist"
          aria-label="Achievement categories"
        >
          {filterOptions.map((option) => (
            <button
              type="button"
              key={option.key}
              className={`csdAchFilterTab ${activeFilter === option.key ? "is-active" : ""}`}
              onClick={() => setActiveFilter(option.key)}
            >
              <span>{option.label}</span>
              <span className="csdAchTabCount">{option.count}</span>
            </button>
          ))}
        </div>
      </section>

      {(activeFilter === "All" ||
        activeFilter === "Department Achievements") && (
        <section className="csdAchSectionCard">
          <SectionTitleBar
            icon={FaBuilding}
            title="Department Achievements"
            count={departmentAchievementData.length}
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

          {departmentTotalPages > 1 && (
            <div className="csdAchPagination">
              <button
                type="button"
                className="csdAchPageAction"
                disabled={safeDeptPage === 1}
                onClick={() => setDepartmentPage((page) => Math.max(1, page - 1))}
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
                  setDepartmentPage((page) =>
                    Math.min(departmentTotalPages, page + 1),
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

      {(activeFilter === "All" || activeFilter === "Faculty Achievements") && (
        <section className="csdAchSectionCard">
          <SectionTitleBar
            icon={FaUserTie}
            title="Faculty Achievements"
            count={facultyAchievementData.length}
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
                      typeof item.facultyId === "object"
                        ? item.facultyId
                        : null;

                    return (
                      <tr key={item._id || index}>
                        <td>
                          {(safeFacultyPage - 1) * ITEMS_PER_PAGE + index + 1}
                        </td>
                        <td className="csdAchStrongCell">
                          {faculty?.name || "-"}
                        </td>
                        <td>{faculty?.designation || "-"}</td>
                        <td className="csdAchStrongCell">
                          {item.title || "-"}
                        </td>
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

          {facultyTotalPages > 1 && (
            <div className="csdAchPagination">
              <button
                type="button"
                className="csdAchPageAction"
                disabled={safeFacultyPage === 1}
                onClick={() => setFacultyPage((page) => Math.max(1, page - 1))}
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
                  setFacultyPage((page) =>
                    Math.min(facultyTotalPages, page + 1),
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

      {(activeFilter === "All" || activeFilter === "University Toppers") && (
        <section className="csdAchSectionCard">
          <SectionTitleBar
            icon={FaTrophy}
            title="College Branch Toppers"
            count={topperData.length}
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

      {(activeFilter === "All" || activeFilter === "Global Achievements") && (
        <section className="csdAchSectionCard">
          <SectionTitleBar
            icon={FaGlobe}
            title="Student Global Achievements"
            count={achievementData.length}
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
                        <span className="csdAchGoldHighlight">
                          {item.position}
                        </span>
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

      {(activeFilter === "All" || activeFilter === "Internships") && (
        <section className="csdAchSectionCard">
          <SectionTitleBar
            icon={FaBriefcase}
            title="Internship Details"
            count={internshipData.length}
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
                        <span className="csdAchGoldHighlight">
                          {item.stipend}
                        </span>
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
};

export default DepartmentAchievements;

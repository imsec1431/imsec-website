import React, { useEffect, useMemo, useState } from "react";
import { FaBriefcase, FaGlobe, FaSearch, FaTrophy } from "react-icons/fa";
import csdCampusBanner from "../CSD/csd-campus-banner.jpg";
import { getPublicDepartmentAchievements } from "../../../services/departmentPublicService";
import "../CSS/DepartmentAchievements.css";

const DEPARTMENT_SLUG = "master-of-technology";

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
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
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
          return;
        }

        setAchievements({
          collegeBranchToppers: Array.isArray(response.data.collegeBranchToppers)
            ? response.data.collegeBranchToppers
            : [],
          globalAchievements: Array.isArray(response.data.globalAchievements)
            ? response.data.globalAchievements
            : [],
          internships: Array.isArray(response.data.internships)
            ? response.data.internships
            : [],
        });
      } catch (err) {
        console.error("MTECH Achievements Error:", err);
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

  const topperData = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    return universityToppers.filter((item) => {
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
    return globalAchievements.filter((item) => {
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
    return internships.filter((item) => {
      if (!keyword) return true;
      return (
        item.studentName?.toLowerCase().includes(keyword) ||
        item.companyName?.toLowerCase().includes(keyword) ||
        item.stipend?.toLowerCase().includes(keyword) ||
        item.studentBatch?.toLowerCase().includes(keyword)
      );
    });
  }, [internships, search]);

  const filterOptions = [
    {
      key: "All",
      label: "All",
      count:
        topperData.length + achievementData.length + internshipData.length,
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

  if (loading) {
    return (
      <div className="achievementPage csdAchievementPage">
        <AchievementHero subtitle="Celebrating the academic excellence, global achievements and internship success of MTECH students." />
        <div className="csdAchStateBox">Loading achievements...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="achievementPage csdAchievementPage">
        <AchievementHero subtitle="Celebrating the academic excellence, global achievements and internship success of MTECH students." />
        <div className="csdAchStateBox is-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="achievementPage csdAchievementPage">
      <AchievementHero subtitle="Celebrating the academic excellence, global achievements and internship success of MTECH students." />

      {/* ================= SEARCH & FILTER TOOLBAR ================= */}
      <section className="csdAchToolbar">
        <div className="csdAchSearchWrap">
          <FaSearch className="csdAchSearchIcon" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search by student, roll no, program, company or batch..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search Achievements"
          />
        </div>

        <div className="csdAchFilterTabs" role="tablist" aria-label="Achievement categories">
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

      {/* ================= UNIVERSITY TOPPERS ================= */}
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

      {/* ================= GLOBAL ACHIEVEMENTS ================= */}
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

      {/* ================= INTERNSHIP DETAILS ================= */}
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

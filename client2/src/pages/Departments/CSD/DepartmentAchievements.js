import React, { useEffect, useMemo, useState } from "react";
import { getPublicDepartmentAchievements } from "../../../services/departmentPublicService";
import DepartmentAchievementsView from "../shared/DepartmentAchievementsView";

const DEPARTMENT_SLUG = "computer-science-and-design";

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
        console.error("CSD Achievements Error:", err);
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

  return (
    <DepartmentAchievementsView
      departmentName="Computer Science & Design"
      shortLabel="CSD"
      loading={loading}
      error={error}
      search={search}
      onSearchChange={setSearch}
      activeFilter={activeFilter}
      onFilterChange={setActiveFilter}
      hasExtraModules={false}
      topperData={topperData}
      achievementData={achievementData}
      internshipData={internshipData}
    />
  );
};

export default DepartmentAchievements;

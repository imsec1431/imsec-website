import React, { useEffect, useMemo, useState } from "react";
import { getMcaAchievements } from "../../../services/mcaDepartmentService";
import { getPublicDepartmentAchievementItems } from "../../../services/departmentAchievementItemPublicService";
import { getPublicFacultyAchievementItems } from "../../../services/facultyAchievementItemPublicService";
import DepartmentAchievementsView from "../shared/DepartmentAchievementsView";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
const MCA_SLUG = "master-of-computer-application";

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

        const response = await getMcaAchievements();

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
          `${API}/api/departments/slug/${MCA_SLUG}`,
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
          setDepartmentAchievements(
            Array.isArray(deptItemsResponse?.data)
              ? deptItemsResponse.data
              : Array.isArray(deptItemsResponse)
                ? deptItemsResponse
                : [],
          );
        } catch (err) {
          console.error("Department Achievement Error:", err);
          setDepartmentAchievements([]);
        }

        try {
          const facItemsResponse = await getPublicFacultyAchievementItems(
            department._id,
          );
          setFacultyAchievements(
            Array.isArray(facItemsResponse?.data)
              ? facItemsResponse.data
              : Array.isArray(facItemsResponse)
                ? facItemsResponse
                : [],
          );
        } catch (err) {
          console.error("Faculty Achievement Error:", err);
          setFacultyAchievements([]);
        }
      } catch (err) {
        console.error("MCA Achievements Error:", err);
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
    return [...departmentAchievements]
      .filter((item) => item?.isActive !== false)
      .filter((item) => {
        if (!keyword) return true;
        return (
          item.title?.toLowerCase().includes(keyword) ||
          item.description?.toLowerCase().includes(keyword)
        );
      })
      .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
  }, [departmentAchievements, search]);

  const facultyAchievementData = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    return [...facultyAchievements]
      .filter((item) => item?.isActive !== false)
      .filter((item) => {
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
      })
      .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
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

  useEffect(() => {
    setDepartmentPage(1);
    setFacultyPage(1);
  }, [search]);

  return (
    <DepartmentAchievementsView
      departmentName="Master of Computer Applications"
      shortLabel="MCA"
      loading={loading}
      error={error}
      search={search}
      onSearchChange={setSearch}
      activeFilter={activeFilter}
      onFilterChange={setActiveFilter}
      hasExtraModules={true}
      topperData={topperData}
      achievementData={achievementData}
      internshipData={internshipData}
      departmentAchievementData={departmentAchievementData}
      facultyAchievementData={facultyAchievementData}
      departmentPage={departmentPage}
      onDepartmentPageChange={setDepartmentPage}
      facultyPage={facultyPage}
      onFacultyPageChange={setFacultyPage}
    />
  );
};

export default DepartmentAchievements;

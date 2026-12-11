import React, { useEffect, useState } from "react";
import departmentAlumniPublicService from "../../../services/departmentAlumniPublicService";
import DepartmentAlumniView from "../shared/DepartmentAlumniView";

const DEPARTMENT_SLUG = "computer-science-and-engineering-ai-and-ml";

const DepartmentAlumni = () => {
  const [department, setDepartment] = useState(null);
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAlumni = async () => {
      try {
        setLoading(true);
        setError("");

        const departmentResponse =
          await departmentAlumniPublicService.getDepartmentBySlug(
            DEPARTMENT_SLUG,
          );

        if (!departmentResponse?.success || !departmentResponse?.data) {
          throw new Error("Department information not found.");
        }

        const departmentData = departmentResponse.data;
        setDepartment(departmentData);

        const alumniResponse =
          await departmentAlumniPublicService.getPublicDepartmentAlumni(
            departmentData._id,
          );

        if (!alumniResponse?.success) {
          throw new Error(alumniResponse?.message || "Failed to load alumni.");
        }

        const alumniData = Array.isArray(alumniResponse.data)
          ? alumniResponse.data
          : [];
        setAlumni(alumniData.filter((item) => item.isActive !== false));
      } catch (err) {
        console.error("Department Alumni Error:", err);
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Unable to load department alumni.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadAlumni();
  }, []);

  return (
    <DepartmentAlumniView
      departmentName={department?.name || "Computer Science & Engineering (AI & ML)"}
      shortLabel="AIML"
      loading={loading}
      error={error}
      alumni={alumni}
    />
  );
};

export default DepartmentAlumni;

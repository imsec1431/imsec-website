import React, { useEffect, useState } from "react";
import { getPublicDepartmentPlacement } from "../../../services/departmentPublicService";
import DepartmentPlacementView from "../shared/DepartmentPlacementView";

const DEPARTMENT_SLUG = "computer-science-and-engineering-ai-and-ml";

const DepartmentPlacement = () => {
  const [placement, setPlacement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPlacement = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getPublicDepartmentPlacement(DEPARTMENT_SLUG);

        if (!response?.success) {
          throw new Error(response?.message || "Failed to load placement data");
        }

        if (response.exists === false || !response.data) {
          setPlacement(null);
          return;
        }

        setPlacement(response.data);
      } catch (err) {
        console.error("AIML Placement Error:", err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to load placement information.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPlacement();
  }, []);

  return (
    <DepartmentPlacementView
      departmentName="Computer Science & Engineering (AI & ML)"
      shortLabel="AIML"
      loading={loading}
      error={error}
      placement={placement}
    />
  );
};

export default DepartmentPlacement;

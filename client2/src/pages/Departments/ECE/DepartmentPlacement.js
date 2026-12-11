import React, { useEffect, useState } from "react";
import { getPublicDepartmentPlacement } from "../../../services/departmentPublicService";
import DepartmentPlacementView from "../shared/DepartmentPlacementView";

const DEPARTMENT_SLUG = "electronics-and-communication";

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
        console.error("ECE Placement Error:", err);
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
      departmentName="Electronics & Communication Engineering"
      shortLabel="ECE"
      loading={loading}
      error={error}
      placement={placement}
    />
  );
};

export default DepartmentPlacement;

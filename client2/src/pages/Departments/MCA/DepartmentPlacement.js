import React, { useEffect, useState } from "react";
import { getMcaPlacement } from "../../../services/mcaDepartmentService";
import DepartmentPlacementView from "../shared/DepartmentPlacementView";


const DepartmentPlacement = () => {
  const [placement, setPlacement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPlacement = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMcaPlacement();

        if (!response?.success) {
          throw new Error(response?.message || "Failed to load placement data");
        }

        if (response.exists === false || !response.data) {
          setPlacement(null);
          return;
        }

        setPlacement(response.data);
      } catch (err) {
        console.error("MCA Placement Error:", err);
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
      departmentName="Master of Computer Applications"
      shortLabel="MCA"
      loading={loading}
      error={error}
      placement={placement}
    />
  );
};

export default DepartmentPlacement;

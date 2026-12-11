import React, { useEffect, useState } from "react";
import { FaAward, FaUserGraduate } from "react-icons/fa";
import DepartmentSubHero from "./DepartmentSubHero";
import "../CSS/DepartmentSubSections.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api`;

export default function DepartmentPeosPsos({ slug, departmentName }) {
  const [overview, setOverview] = useState(null);
  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await fetch(
          `${API_URL}/department-overview/slug/${encodeURIComponent(slug)}`,
        );
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load PEOs & PSOs");
        }

        setOverview(result.data || null);
        setDepartment(result.department || result.data?.departmentId || null);
      } catch (err) {
        console.error("PEOs & PSOs Error:", err);
        setError(err.message || "Unable to load PEOs & PSOs.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [slug]);

  const displayName = department?.name || departmentName || "Department";
  const peoList = Array.isArray(overview?.whyChooseDepartment)
    ? overview.whyChooseDepartment
    : [];
  const psoList = Array.isArray(overview?.departmentHighlights)
    ? overview.departmentHighlights
    : [];

  if (loading) {
    return (
      <div className="csdSubPage">
        <DepartmentSubHero
          eyebrow="PEOs & PSOs"
          title={displayName}
          subtitle="Programme Educational Objectives and Programme Specific Outcomes."
        />
        <div className="csdSubStateBox">
          <div className="csdSubSpinner" />
          <p>Loading PEOs &amp; PSOs...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="csdSubPage">
        <DepartmentSubHero
          eyebrow="PEOs & PSOs"
          title={displayName}
          subtitle="Programme Educational Objectives and Programme Specific Outcomes."
        />
        <div className="csdSubStateBox is-error">
          <h3>PEOs &amp; PSOs</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="PEOs & PSOs"
        title={displayName}
        subtitle="Programme Educational Objectives (PEOs) & Programme Specific Outcomes (PSOs)."
      />

      <section className="csdSubCard">
        <div className="csdSubHead">
          <div className="csdSubHeadLeft">
            <span className="csdSubIconBox" aria-hidden="true">
              <FaUserGraduate />
            </span>
            <h2 className="csdSubHeading">Programme Educational Objectives (PEOs)</h2>
          </div>
          <span className="csdSubCountMark">{peoList.length} Objectives</span>
        </div>

        {peoList.length > 0 ? (
          <div className="csdSubItemsGrid">
            {peoList.map((item, idx) => (
              <div className="csdSubItemBox" key={idx}>
                <span className="csdSubItemNum">PEO {idx + 1}</span>
                <p className="csdSubItemText">{item}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="csdSubStateBox">
            <p>Programme Educational Objectives will be published soon.</p>
          </div>
        )}
      </section>

      <section className="csdSubCard">
        <div className="csdSubHead">
          <div className="csdSubHeadLeft">
            <span className="csdSubIconBox" aria-hidden="true">
              <FaAward />
            </span>
            <h2 className="csdSubHeading">Programme Specific Outcomes (PSOs)</h2>
          </div>
          <span className="csdSubCountMark">{psoList.length} Outcomes</span>
        </div>

        {psoList.length > 0 ? (
          <div className="csdSubItemsGrid">
            {psoList.map((item, idx) => (
              <div className="csdSubItemBox" key={idx}>
                <span className="csdSubItemNum">PSO {idx + 1}</span>
                <p className="csdSubItemText">{item}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="csdSubStateBox">
            <p>Programme Specific Outcomes will be published soon.</p>
          </div>
        )}
      </section>
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { FaAward, FaBullseye, FaCheck, FaRocket } from "react-icons/fa";
import DepartmentSubHero from "./DepartmentSubHero";
import "../CSS/DepartmentSubSections.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api`;

export default function DepartmentVisionMission({ slug, departmentName }) {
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
          throw new Error(result.message || "Failed to load Vision & Mission");
        }

        if (!result.data || result.data.status === "Inactive") {
          throw new Error("Vision & Mission details are currently unavailable.");
        }

        setOverview(result.data);
        setDepartment(result.department || result.data.departmentId || null);
      } catch (err) {
        console.error("Vision & Mission Error:", err);
        setError(err.message || "Unable to load Vision & Mission.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [slug]);

  const displayName = department?.name || departmentName || "Department";

  if (loading) {
    return (
      <div className="csdSubPage">
        <DepartmentSubHero
          eyebrow="VISION & MISSION"
          title={`${displayName}`}
          subtitle="Guiding direction, core values, and educational purpose."
        />
        <div className="csdSubStateBox">
          <div className="csdSubSpinner" />
          <p>Loading Vision &amp; Mission...</p>
        </div>
      </div>
    );
  }

  if (error || !overview) {
    return (
      <div className="csdSubPage">
        <DepartmentSubHero
          eyebrow="VISION & MISSION"
          title={`${displayName}`}
          subtitle="Guiding direction, core values, and educational purpose."
        />
        <div className="csdSubStateBox is-error">
          <h3>Vision &amp; Mission</h3>
          <p>{error || "Vision & Mission data is not available."}</p>
        </div>
      </div>
    );
  }

  const missionList = Array.isArray(overview.mission) ? overview.mission : [];
  const highlights = Array.isArray(overview.departmentHighlights)
    ? overview.departmentHighlights
    : [];

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="VISION & MISSION"
        title={displayName}
        subtitle="Empowering learners with academic excellence, ethical leadership, and real-world innovation."
      />

      <section className="csdSubCard">
        <div className="csdSubHead">
          <div className="csdSubHeadLeft">
            <span className="csdSubIconBox" aria-hidden="true">
              <FaBullseye />
            </span>
            <h2 className="csdSubHeading">Vision &amp; Mission</h2>
          </div>
          <span className="csdSubCountMark">Guiding Principles</span>
        </div>

        {overview.vision || missionList.length > 0 ? (
          <div className="csdSubVmGrid">
            {overview.vision && (
              <article className="csdSubVmBox is-vision">
                <div className="csdSubVmTitleRow">
                  <span className="csdSubVmIcon" aria-hidden="true">
                    <FaBullseye />
                  </span>
                  <h3>Our Vision</h3>
                </div>
                <p className="csdSubVmText">{overview.vision}</p>
              </article>
            )}

            {missionList.length > 0 && (
              <article className="csdSubVmBox is-mission">
                <div className="csdSubVmTitleRow">
                  <span className="csdSubVmIcon" aria-hidden="true">
                    <FaRocket />
                  </span>
                  <h3>Our Mission</h3>
                </div>
                <ul className="csdSubMissionList">
                  {missionList.map((item, idx) => (
                    <li key={idx}>
                      <FaCheck aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )}
          </div>
        ) : (
          <div className="csdSubStateBox">
            <p>Vision and Mission statements will be updated soon.</p>
          </div>
        )}
      </section>

      {highlights.length > 0 && (
        <section className="csdSubCard">
          <div className="csdSubHead">
            <div className="csdSubHeadLeft">
              <span className="csdSubIconBox" aria-hidden="true">
                <FaAward />
              </span>
              <h2 className="csdSubHeading">Core Departmental Objectives</h2>
            </div>
            <span className="csdSubCountMark">{highlights.length} Key Pillars</span>
          </div>

          <div className="csdSubItemsGrid">
            {highlights.map((item, idx) => (
              <div className="csdSubItemBox" key={idx}>
                <span className="csdSubItemNum">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <p className="csdSubItemText">{item}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

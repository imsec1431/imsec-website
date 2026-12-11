import React, { useEffect, useState } from "react";
import {
  FaArrowRight,
  FaAward,
  FaBookOpen,
  FaBullseye,
  FaEnvelope,
  FaLaptopCode,
  FaLightbulb,
  FaPen,
  FaUsers,
  FaUserTie,
} from "react-icons/fa";
import DepartmentSubHero from "./DepartmentSubHero";
import "../CSS/DepartmentSubSections.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api`;

const DEFAULT_FOCUS_AREAS = [
  "Quality Academics",
  "Industry-oriented Learning",
  "Innovation & Research",
  "Skill Development",
  "Holistic Student Growth",
];

const FOCUS_ICONS = [
  FaLaptopCode,
  FaBookOpen,
  FaLightbulb,
  FaUsers,
  FaBullseye,
];

export default function DepartmentHodMessage({ slug, departmentName }) {
  const [hodData, setHodData] = useState(null);
  const [overviewData, setOverviewData] = useState(null);
  const [deptMeta, setDeptMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHod = async () => {
      try {
        setLoading(true);
        setError("");

        const [hodRes, ovRes] = await Promise.all([
          fetch(`${API_URL}/department-hod-message/slug/${encodeURIComponent(slug)}`),
          fetch(`${API_URL}/department-overview/slug/${encodeURIComponent(slug)}`),
        ]);

        let hasData = false;

        if (hodRes.ok) {
          const hodJson = await hodRes.json();
          if (hodJson?.success && hodJson?.data) {
            setHodData(hodJson.data);
            setDeptMeta(hodJson.data.departmentId || null);
            hasData = true;
          }
        }

        if (ovRes.ok) {
          const ovJson = await ovRes.json();
          if (ovJson?.data) {
            setOverviewData(ovJson.data);
            setDeptMeta((prev) => prev || ovJson.department || ovJson.data.departmentId || null);
            hasData = true;
          }
        }

        if (!hasData) {
          throw new Error("HoD Desk details are currently unavailable.");
        }
      } catch (err) {
        console.error("HoD Desk Error:", err);
        setError(err.message || "Unable to load HoD Desk.");
      } finally {
        setLoading(false);
      }
    };

    loadHod();
  }, [slug]);

  const displayName = deptMeta?.name || departmentName || "Department";
  const heroSubtitle = `Department of ${displayName} at IMS Engineering College, Ghaziabad`;

  if (loading) {
    return (
      <div className="csdSubPage">
        <DepartmentSubHero
          eyebrow="HOD'S DESK"
          title={displayName}
          subtitle={heroSubtitle}
        />
        <div className="csdSubStateBox">
          <div className="csdSubSpinner" />
          <p>Loading HoD Desk...</p>
        </div>
      </div>
    );
  }

  const faculty = hodData?.facultyId || overviewData?.headOfDepartment || null;
  const messageTitle =
    hodData?.title || "Dear Students, Parents and Stakeholders,";
  const rawMessage =
    hodData?.message ||
    overviewData?.aboutDepartment ||
    "Committed to providing a strong academic foundation along with hands-on exposure to emerging technologies, experiential learning, innovation, research and holistic student growth.";
  const paragraphs = rawMessage
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const photoSrc = faculty?.photo?.url || faculty?.photo || "";
  const rawHighlights = Array.isArray(overviewData?.departmentHighlights)
    ? overviewData.departmentHighlights.slice(0, 5)
    : [];
  const focusAreas =
    rawHighlights.length > 0 ? rawHighlights : DEFAULT_FOCUS_AREAS;

  if (error && !faculty) {
    return (
      <div className="csdSubPage">
        <DepartmentSubHero
          eyebrow="HOD'S DESK"
          title={displayName}
          subtitle={heroSubtitle}
        />
        <div className="csdSubStateBox is-error">
          <h3>From the HoD&apos;s Desk</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="HOD'S DESK"
        title={displayName}
        subtitle={heroSubtitle}
      />

      <section className="csdSubCard">
        <div className="csdSubHead" style={{ marginBottom: 0, paddingBottom: 0, borderBottom: "none" }}>
          <div className="csdSubHeadLeft">
            <span className="csdSubIconBox" aria-hidden="true">
              <FaPen />
            </span>
            <div>
              <h2 className="csdSubHeading">From the HoD&apos;s Desk</h2>
              <p className="csdSubHeadSub">Message from the Head of the Department</p>
            </div>
          </div>
        </div>
        <div className="csdSubHeadRule" aria-hidden="true" />

        <div className="csdSubHod3Col">
          {/* Left: Portrait Card */}
          <aside className="csdSubHodPortraitCard">
            <div className="csdSubHodPortraitMedia">
              {photoSrc ? (
                <img
                  src={photoSrc}
                  alt={faculty?.name || "Head of Department"}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <FaUserTie className="csdSubHodFallback" aria-hidden="true" />
              )}
            </div>

            <div className="csdSubHodCaption">
              <h3>{faculty?.name || "Head of Department"}</h3>
              <p className="csdSubHodCaptionRole">
                {faculty?.designation || "Head of the Department"}
              </p>
              <p className="csdSubHodCaptionDept">{displayName}</p>

              {(faculty?.email || faculty?.linkedinUrl) && (
                <div className="csdSubHodCaptionLinks">
                  {faculty?.email && (
                    <a
                      href={`mailto:${faculty.email}`}
                      className="csdSubHodCaptionLink"
                    >
                      <FaEnvelope aria-hidden="true" />
                      <span>Email</span>
                    </a>
                  )}
                  {faculty?.linkedinUrl && (
                    <a
                      href={faculty.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="csdSubHodCaptionLink"
                    >
                      <span>LinkedIn</span>
                      <FaArrowRight aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </aside>

          {/* Center: HoD Message */}
          <article className="csdSubHodContentCol">
            <h3 className="csdSubHodGreeting">{messageTitle}</h3>
            {paragraphs.map((para, idx) => (
              <p className="csdSubHodParagraph" key={idx}>
                {para}
              </p>
            ))}
            {faculty?.qualification && (
              <div className="csdSubHodQualNote">
                Qualification: {faculty.qualification}
              </div>
            )}
          </article>

          {/* Right: Key Focus Areas */}
          <aside className="csdSubFocusCard">
            <div className="csdSubFocusHead">
              <span className="csdSubFocusHeadIcon" aria-hidden="true">
                <FaAward />
              </span>
              <h3>Key Focus Areas</h3>
            </div>

            <div className="csdSubFocusList">
              {focusAreas.map((area, idx) => {
                const IconComp = FOCUS_ICONS[idx % FOCUS_ICONS.length];
                return (
                  <div className="csdSubFocusItem" key={idx}>
                    <span className="csdSubFocusItemIcon" aria-hidden="true">
                      <IconComp />
                    </span>
                    <span>{area}</span>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

import React, { useEffect, useState } from "react";
import {
  FaArrowRight,
  FaAward,
  FaBriefcase,
  FaBullseye,
  FaCheck,
  FaImages,
  FaInfoCircle,
  FaLightbulb,
  FaRocket,
  FaUserTie,
} from "react-icons/fa";

import "../CSS/MCAOverview.css";
import DepartmentSubHero from "../shared/DepartmentSubHero";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api`;

const DEPARTMENT_SLUG = "computer-science-and-engineering-ai-and-ml";

const SectionHeader = ({ icon: Icon, title, subtitle }) => (
  <div className="csdSectionHead">
    <div className="csdSectionIcon" aria-hidden="true">
      <Icon />
    </div>
    <div className="csdSectionTitleWrap">
      <h2 className="csdSectionHeading">{title}</h2>
      {subtitle && <span className="csdSectionSub">{subtitle}</span>}
    </div>
  </div>
);

const CSOverview = () => {
  const [overview, setOverview] = useState(null);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =========================================================
     LOAD AIML DEPARTMENT OVERVIEW
  ========================================================= */

  useEffect(() => {
    const loadOverview = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/department-overview/slug/${DEPARTMENT_SLUG}`,
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load department overview",
          );
        }

        if (!result.data || result.data.status === "Inactive") {
          throw new Error("Department overview is currently unavailable.");
        }

        setOverview(result.data);
        setDepartment(result.department || result.data.departmentId || null);
      } catch (err) {
        console.error("AIML Overview Error:", err);
        setError(err.message || "Failed to load department overview.");
      } finally {
        setLoading(false);
      }
    };

    loadOverview();
  }, []);

  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {
    return (
      <div className="overviewContainer">
        <div className="overviewLoading">
          <div className="overviewSpinner"></div>
          <h3>Loading Department Overview...</h3>
          <p>Please wait while we load the latest information.</p>
        </div>
      </div>
    );
  }

  /* =========================================================
     ERROR
  ========================================================= */

  if (error || !overview) {
    return (
      <div className="overviewContainer">
        <div className="overviewError">
          <h3>Department Overview</h3>
          <p>{error || "Department overview is not available."}</p>
        </div>
      </div>
    );
  }

  /* =========================================================
     DATA NORMALIZATION
  ========================================================= */

  const mission = Array.isArray(overview.mission) ? overview.mission : [];

  const highlights = Array.isArray(overview.departmentHighlights)
    ? overview.departmentHighlights
    : [];

  const whyChoose = Array.isArray(overview.whyChooseDepartment)
    ? overview.whyChooseDepartment
    : [];

  const placementStatistics = Array.isArray(overview.placementStatistics)
    ? [...overview.placementStatistics].sort(
        (a, b) => Number(a.priority || 1) - Number(b.priority || 1),
      )
    : [];

  const gallery = Array.isArray(overview.departmentGallery)
    ? [...overview.departmentGallery].sort(
        (a, b) => Number(a.priority || 1) - Number(b.priority || 1),
      )
    : [];

  const hod = overview.headOfDepartment || null;
  const overviewImage = overview.overviewImage || "";
  const departmentName = department?.name || "Computer Science & Engineering (AI & ML)";
  const heroTitle = "Department of CSE (Artificial Intelligence & Machine Learning)";
  const heroSubtitle = "B.Tech CSE (AI&ML) Since 2020";

  const ABOUT_WORD_LIMIT = 60;
  const aboutWords = (overview.aboutDepartment || "").trim().split(/\s+/).filter(Boolean);
  const isAboutLong = aboutWords.length > ABOUT_WORD_LIMIT;
  const aboutText =
    isAboutLong && !aboutExpanded
      ? `${aboutWords.slice(0, ABOUT_WORD_LIMIT).join(" ")}...`
      : overview.aboutDepartment;

  const handleKnowMore = () => {
    const target = document.getElementById("csd-vision-mission-section");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="overviewContainer csdOverviewLayout">
      {/* =====================================================
          DEPARTMENT HERO / BANNER (DYNAMIC TEXT + STATIC IMAGE)
      ===================================================== */}
      <DepartmentSubHero
        eyebrow="DEPARTMENT OVERVIEW"
        title={heroTitle}
        subtitle={heroSubtitle}
      />

      {/* =====================================================
          ABOUT THE DEPARTMENT
      ===================================================== */}
      {(overview.aboutDepartment || overviewImage) && (
        <section
          className={`csdAboutCard ${!overviewImage ? "is-text-only" : ""}`}
        >
          <div className="csdAboutContent">
            <SectionHeader
              icon={FaInfoCircle}
              title="About the Department"
              subtitle="Department Profile & Overview"
            />
            {overview.aboutDepartment && <p>{aboutText}</p>}
            {(isAboutLong || overview.vision || mission.length > 0 || highlights.length > 0) && (
              <button
                type="button"
                className="csdActionButton"
                onClick={
                  isAboutLong
                    ? () => setAboutExpanded((prev) => !prev)
                    : handleKnowMore
                }
              >
                <span>{isAboutLong && aboutExpanded ? "Show Less" : "Know More"}</span>
                <FaArrowRight aria-hidden="true" />
              </button>
            )}
          </div>

          {overviewImage && (
            <div className="csdAboutMedia">
              <img src={overviewImage} alt={heroTitle} />
            </div>
          )}
        </section>
      )}

      {/* =====================================================
          OUR VISION & OUR MISSION (SIDE-BY-SIDE CARDS)
      ===================================================== */}
      {(overview.vision || mission.length > 0) && (
        <section id="csd-vision-mission-section" className="csdSectionCard">
          <SectionHeader
            icon={FaBullseye}
            title="Vision & Mission"
            subtitle="Guiding Principles & Core Objectives"
          />

          <div className="csdVisionMissionGrid">
            {overview.vision && (
              <article className="csdVisionCard">
                <div className="csdVmIconWrap is-vision" aria-hidden="true">
                  <FaBullseye />
                </div>
                <div className="csdVmBody">
                  <h3>Our Vision</h3>
                  <p>{overview.vision}</p>
                </div>
              </article>
            )}

            {mission.length > 0 && (
              <article className="csdMissionCard">
                <div className="csdVmIconWrap is-mission" aria-hidden="true">
                  <FaRocket />
                </div>
                <div className="csdVmBody">
                  <h3>Our Mission</h3>
                  <ul className="csdMissionList">
                    {mission.map((item, index) => (
                      <li key={index}>
                        <FaCheck aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            )}
          </div>
        </section>
      )}

      {/* =====================================================
          DEPARTMENT HIGHLIGHTS
      ===================================================== */}
      {highlights.length > 0 && (
        <section className="csdSectionCard">
          <SectionHeader
            icon={FaAward}
            title="Department Highlights"
            subtitle="Key Strengths & Academic Milestones"
          />

          <div className="csdHighlightsGrid">
            {highlights.map((item, index) => (
              <div className="csdHighlightItem" key={index}>
                <span className="csdHighlightNum" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="csdHighlightText">{item}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================
          WHY CHOOSE DEPARTMENT
      ===================================================== */}
      {whyChoose.length > 0 && (
        <section className="csdSectionCard">
          <SectionHeader
            icon={FaLightbulb}
            title={`Why Choose ${departmentName}?`}
            subtitle="Academic Edge & Student Advantage"
          />

          <div className="csdWhyGrid">
            {whyChoose.map((item, index) => (
              <div className="csdWhyCard" key={index}>
                <div className="csdWhyIcon" aria-hidden="true">
                  <FaCheck />
                </div>
                <p>{item}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================
          PLACEMENT STATISTICS
      ===================================================== */}
      {placementStatistics.length > 0 && (
        <section className="csdSectionCard">
          <SectionHeader
            icon={FaBriefcase}
            title="Placement Highlights"
            subtitle="Career Outcomes & Industry Readiness"
          />

          <div className="csdPlacementGrid">
            {placementStatistics.map((item, index) => (
              <div className="csdPlacementCard" key={index}>
                <div className="csdPlacementValue">{item.value}</div>
                <h4>{item.label}</h4>
                {item.description && <p>{item.description}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================
          HEAD OF DEPARTMENT
      ===================================================== */}
      {hod && (
        <section className="csdSectionCard">
          <SectionHeader
            icon={FaUserTie}
            title="Head of Department"
            subtitle="Department Leadership & Mentorship"
          />

          <div className="csdHodCard">
            <div className="csdHodPhoto">
              {hod.photo ? (
                <img
                  src={hod.photo}
                  alt={hod.name || "Head of Department"}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="csdHodPlaceholder">
                  <FaUserTie />
                </div>
              )}
            </div>

            <div className="csdHodDetails">
              <h3>{hod.name || "Head of Department"}</h3>
              {hod.designation && <h5>{hod.designation}</h5>}
              {hod.qualification && (
                <p className="csdHodQualification">{hod.qualification}</p>
              )}
              <div className="csdHodActions">
                {hod.email && (
                  <a href={`mailto:${hod.email}`} className="csdHodEmailLink">
                    {hod.email}
                  </a>
                )}
                {hod.linkedinUrl && (
                  <a
                    href={hod.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="csdActionButton is-sm"
                  >
                    <span>LinkedIn Profile</span>
                    <FaArrowRight aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================
          DEPARTMENT GALLERY
      ===================================================== */}
      {gallery.length > 0 && (
        <section className="csdSectionCard">
          <SectionHeader
            icon={FaImages}
            title="Department Gallery"
            subtitle="Campus Labs, Activities & Moments"
          />

          <div className="csdGalleryGrid">
            {gallery.map((image, index) => (
              <div
                className="csdGalleryCard"
                key={image.publicId || image.imageUrl || index}
              >
                <img
                  src={image.imageUrl}
                  alt={image.title || `Department Gallery ${index + 1}`}
                />
                {image.title && (
                  <div className="csdGalleryCaption">{image.title}</div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================
          JOIN DEPARTMENT / CTA
      ===================================================== */}
      {(overview.joinDepartmentTitle ||
        overview.joinDepartmentDescription ||
        overview.joinDepartmentUrl) && (
        <section className="csdCtaBanner">
          <div className="csdCtaText">
            {overview.joinDepartmentTitle && (
              <h2>{overview.joinDepartmentTitle}</h2>
            )}
            {overview.joinDepartmentDescription && (
              <p>{overview.joinDepartmentDescription}</p>
            )}
          </div>
          {overview.joinDepartmentUrl && (
            <a
              href={overview.joinDepartmentUrl}
              className="csdActionButton"
              target="_blank"
              rel="noreferrer"
            >
              <span>Apply Now</span>
              <FaArrowRight aria-hidden="true" />
            </a>
          )}
        </section>
      )}
    </div>
  );
};

export default CSOverview;

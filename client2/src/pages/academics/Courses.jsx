import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBookOpen,
  FaChevronUp,
  FaDownload,
  FaExternalLinkAlt,
  FaEye,
  FaGraduationCap,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";

import { getPublishedCourses } from "../../services/courseService";

import "./Courses.css";

/* =========================================================
   YEAR ORDER
========================================================= */

const yearOrder = {
  "1st Year": 1,
  "2nd Year": 2,
  "3rd Year": 3,
  "4th Year": 4,
};

/* =========================================================
   COMPONENT
========================================================= */

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [activeCategory, setActiveCategory] = useState("UG");
  const [searchText, setSearchText] = useState("");
  const [previewId, setPreviewId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =======================================================
     LOAD COURSES
  ======================================================= */

  const loadCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublishedCourses();
      const data = Array.isArray(response?.data?.data)
        ? response.data.data
        : [];

      setCourses(data);
    } catch (err) {
      console.error("Public course loading error:", err);
      setError(err?.response?.data?.message || "Unable to load courses.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  /* =======================================================
     COUNTS & FILTER CATEGORY
  ======================================================= */

  const categoryCounts = useMemo(() => {
    const ugSet = new Set();
    const pgSet = new Set();
    for (const item of courses) {
      if (item.category === "UG" && item.courseName) ugSet.add(item.courseName);
      if (item.category === "PG" && item.courseName) pgSet.add(item.courseName);
    }
    return {
      UG: ugSet.size,
      PG: pgSet.size,
      totalProgrammes: ugSet.size + pgSet.size,
    };
  }, [courses]);

  const categoryCourses = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return courses
      .filter((item) => {
        if (item.category !== activeCategory) return false;
        if (!query) return true;
        return (
          String(item.courseName || "")
            .toLowerCase()
            .includes(query) ||
          String(item.title || "")
            .toLowerCase()
            .includes(query) ||
          String(item.year || "")
            .toLowerCase()
            .includes(query) ||
          String(item.description || "")
            .toLowerCase()
            .includes(query)
        );
      })
      .sort((a, b) => {
        const courseCompare = String(a.courseName || "").localeCompare(
          String(b.courseName || ""),
        );
        if (courseCompare !== 0) return courseCompare;

        const yearCompare =
          (yearOrder[a.year] || 99) - (yearOrder[b.year] || 99);
        if (yearCompare !== 0) return yearCompare;

        return Number(a.displayOrder || 0) - Number(b.displayOrder || 0);
      });
  }, [courses, activeCategory, searchText]);

  /* =======================================================
     GROUP COURSES
  ======================================================= */

  const groupedCourses = useMemo(() => {
    return categoryCourses.reduce((groups, item) => {
      const courseName = item.courseName || "Course";
      if (!groups[courseName]) {
        groups[courseName] = [];
      }
      groups[courseName].push(item);
      return groups;
    }, {});
  }, [categoryCourses]);

  const handleCategorySwitch = (category) => {
    setActiveCategory(category);
    setPreviewId(null);
  };

  const handleHeroLevelJump = (category) => {
    setActiveCategory(category);
    setPreviewId(null);
    const target = document.getElementById("courses-directory-section");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <main className="coursesPage">
      {/* ===================================================
          HERO (Solid #002147 + 2-Col Curriculum Snapshot)
      =================================================== */}

      <section className="coursesHero">
        <div className="coursesHeroGrid">
          <div className="coursesHeroContainer">
            <span className="coursesEyebrow">
              ACADEMICS • PROGRAMMES &amp; SYLLABI
            </span>

            <h1>Courses &amp; Curriculum</h1>

            <p className="coursesHeroSubtitle">
              Undergraduate, Postgraduate &amp; Year-Wise Curriculum Archive
            </p>

            <p className="coursesHeroLead">
              Explore AICTE-approved undergraduate and postgraduate degree
              programmes, semester structures, and official year-wise syllabi
              crafted for strong engineering and management foundations at IMS
              Engineering College.
            </p>

            <div className="coursesHeroActions">
              <button
                type="button"
                className="coursesHeroBtn is-primary"
                onClick={() => handleHeroLevelJump("UG")}
              >
                <span>Undergraduate ({categoryCounts.UG})</span>
                <FaArrowRight />
              </button>
              <button
                type="button"
                className="coursesHeroBtn is-secondary"
                onClick={() => handleHeroLevelJump("PG")}
              >
                <span>Postgraduate ({categoryCounts.PG})</span>
              </button>
              <Link
                to="/Academics/AcademicCalendar"
                className="coursesHeroBtn is-secondary"
              >
                <span>Academic Calendar</span>
              </Link>
              <Link
                to="/Academics/teaching-learning-process"
                className="coursesHeroBtn is-secondary"
              >
                <span>Teaching-Learning</span>
              </Link>
            </div>
          </div>

          <aside
            className="coursesHeroPanel"
            aria-label="Programmes and Curriculum Snapshot"
          >
            <div className="coursesHeroPanelHead">
              <span>CURRICULUM SNAPSHOT</span>
              <span className="coursesHeroPanelPill">LIVE SYLLABI</span>
            </div>

            <div className="coursesHeroPanelStats">
              <div className="coursesPanelStat">
                <strong>{categoryCounts.UG}</strong>
                <span>UG Courses</span>
              </div>
              <div className="coursesPanelStat">
                <strong>{categoryCounts.PG}</strong>
                <span>PG Courses</span>
              </div>
              <div className="coursesPanelStat">
                <strong>{courses.length}</strong>
                <span>Syllabi</span>
              </div>
            </div>

            <p className="coursesHeroPanelNote">
              Switch between UG and PG tabs or search by branch, year, or
              subject title below to preview curriculum PDFs inline or download
              official documents.
            </p>
          </aside>
        </div>
      </section>

      <div className="coursesContainer" id="courses-directory-section">
        {/* ===================================================
            CATEGORY TABS & SEARCH TOOLBAR
        =================================================== */}

        <div className="coursesToolbar">
          <div className="coursesTabs" role="tablist" aria-label="Course level">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "UG"}
              className={activeCategory === "UG" ? "active" : ""}
              onClick={() => handleCategorySwitch("UG")}
            >
              <FaGraduationCap />
              <span>Undergraduate</span>
              {courses.length > 0 && <small>{categoryCounts.UG}</small>}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "PG"}
              className={activeCategory === "PG" ? "active" : ""}
              onClick={() => handleCategorySwitch("PG")}
            >
              <FaBookOpen />
              <span>Postgraduate</span>
              {courses.length > 0 && <small>{categoryCounts.PG}</small>}
            </button>
          </div>

          <div className="coursesSearchBox">
            <FaSearch className="coursesSearchIcon" aria-hidden="true" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search course name, year or syllabus title..."
              aria-label="Search Courses"
            />
            {searchText && (
              <button
                type="button"
                className="coursesClearSearchBtn"
                onClick={() => setSearchText("")}
                aria-label="Clear search"
              >
                <FaTimes />
              </button>
            )}
          </div>
        </div>

        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div className="coursesError">
            <span>{error}</span>
            <button
              type="button"
              className="coursesRetryBtn"
              onClick={loadCourses}
            >
              <FaSyncAlt /> Retry
            </button>
          </div>
        )}

        {/* =================================================
            LOADING / EMPTY / COURSE GROUPS
        ================================================= */}

        {loading ? (
          <div className="coursesLoading">
            <Spinner animation="border" />
            <p>Loading courses...</p>
          </div>
        ) : categoryCourses.length === 0 ? (
          <div className="coursesEmpty">
            <div className="coursesEmptyIcon">
              <FaBookOpen />
            </div>

            <h2>
              {searchText ? "No Matching Courses Found" : "No Courses Available"}
            </h2>

            <p>
              {searchText
                ? `No courses match "${searchText}" in ${
                    activeCategory === "UG" ? "Undergraduate" : "Postgraduate"
                  }.`
                : "Course information for this category will be available soon."}
            </p>

            {searchText && (
              <button
                type="button"
                className="coursesRetryBtn"
                onClick={() => setSearchText("")}
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="coursesGroups">
            {Object.entries(groupedCourses).map(([courseName, items]) => (
              <section className="publicCourseGroup" key={courseName}>
                {/* COURSE HEADER */}
                <div className="publicCourseHeader">
                  <div className="publicCourseTitle">
                    <div className="publicCourseIcon" aria-hidden="true">
                      <FaBookOpen />
                    </div>

                    <div>
                      <span>
                        {activeCategory === "UG"
                          ? "UNDERGRADUATE"
                          : "POSTGRADUATE"}
                      </span>

                      <h2>{courseName}</h2>
                    </div>
                  </div>

                  <div className="publicCourseCount">
                    {items.length} {items.length === 1 ? "Year" : "Years"}
                  </div>
                </div>

                {/* YEAR LIST */}
                <div className="publicCourseYears">
                  {items.map((item, idx) => {
                    const rowId = item._id || `${courseName}-${idx}`;
                    const isPreviewOpen = previewId === rowId;

                    return (
                      <article
                        className={`publicCourseCardWrapper ${
                          isPreviewOpen ? "is-preview-open" : ""
                        }`}
                        key={rowId}
                      >
                        <div className="publicCourseCard">
                          <div className="publicCourseYear">
                            <span>{item.year}</span>
                          </div>

                          <div className="publicCourseInfo">
                            <h3>{item.title}</h3>

                            {item.description && <p>{item.description}</p>}
                          </div>

                          {item.pdfLink && (
                            <div className="publicCourseActions">
                              <button
                                type="button"
                                className={`publicPreviewPdf ${
                                  isPreviewOpen ? "is-open" : ""
                                }`}
                                onClick={() =>
                                  setPreviewId((prev) =>
                                    prev === rowId ? null : rowId,
                                  )
                                }
                                aria-expanded={isPreviewOpen}
                              >
                                {isPreviewOpen ? (
                                  <>
                                    <FaChevronUp /> Hide Preview
                                  </>
                                ) : (
                                  <>
                                    <FaEye /> Preview PDF
                                  </>
                                )}
                              </button>

                              <a
                                href={item.pdfLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="publicViewPdf"
                              >
                                <FaExternalLinkAlt />
                                View PDF
                              </a>

                              <a
                                href={item.pdfLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                download
                                className="publicDownloadPdf"
                              >
                                <FaDownload />
                                Download
                              </a>
                            </div>
                          )}
                        </div>

                        {isPreviewOpen && item.pdfLink && (
                          <div className="publicCoursePreviewFrame">
                            <iframe
                              src={item.pdfLink}
                              title={`${courseName} - ${item.year} Syllabus`}
                            />
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default Courses;

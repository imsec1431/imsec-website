import React, { useEffect, useMemo, useState } from "react";
import { FaBookOpen, FaExternalLinkAlt, FaFilePdf, FaSearch } from "react-icons/fa";
import { getPublishedCourses } from "../../../services/courseService";
import DepartmentSubHero from "./DepartmentSubHero";
import "../CSS/DepartmentSubSections.css";

export default function DepartmentSyllabus({ departmentName, courseCategory }) {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCourses = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await getPublishedCourses();
        const raw = Array.isArray(response?.data?.data)
          ? response.data.data
          : Array.isArray(response?.data)
            ? response.data
            : [];
        const sorted = [...raw].sort(
          (a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0),
        );
        setCourses(sorted);
      } catch (err) {
        console.error("Syllabus Error:", err);
        setError(err.message || "Unable to load syllabus documents.");
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, []);

  const scopedCourses = useMemo(() => {
    if (!courseCategory) return courses;
    const catMatched = courses.filter(
      (c) => String(c.category || "").toUpperCase() === courseCategory,
    );
    return catMatched.length > 0 ? catMatched : courses;
  }, [courses, courseCategory]);

  const years = useMemo(() => {
    const set = new Set();
    scopedCourses.forEach((c) => {
      if (c.year) set.add(c.year);
    });
    return Array.from(set);
  }, [scopedCourses]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return scopedCourses.filter((item) => {
      if (yearFilter !== "ALL" && item.year !== yearFilter) return false;
      if (!q) return true;
      return (
        item.title?.toLowerCase().includes(q) ||
        item.courseName?.toLowerCase().includes(q) ||
        item.year?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
      );
    });
  }, [scopedCourses, search, yearFilter]);

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="CURRICULUM & SYLLABUS"
        title={`${departmentName || "Department"} Syllabus`}
        subtitle="Academic curriculum, scheme of evaluation, and downloadable syllabus documents."
      />

      <div className="csdSubToolbar">
        <div className="csdSubSearchBox">
          <FaSearch aria-hidden="true" />
          <input
            type="text"
            placeholder="Search by course, programme, year or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search Syllabus"
          />
        </div>

        <select
          className="csdSubSelect"
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          aria-label="Filter by Year"
        >
          <option value="ALL">All Years</option>
          {years.map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </select>

        <a href="/Academics/courses" className="csdSubActionLink is-gold">
          <span>All Courses</span>
          <FaExternalLinkAlt aria-hidden="true" />
        </a>
      </div>

      <section className="csdSubCard">
        <div className="csdSubHead">
          <div className="csdSubHeadLeft">
            <span className="csdSubIconBox" aria-hidden="true">
              <FaBookOpen />
            </span>
            <h2 className="csdSubHeading">Academic Syllabus &amp; Courses</h2>
          </div>
          <span className="csdSubCountMark">{filtered.length} Documents</span>
        </div>

        {loading ? (
          <div className="csdSubStateBox">
            <div className="csdSubSpinner" />
            <p>Loading syllabus documents...</p>
          </div>
        ) : error ? (
          <div className="csdSubStateBox is-error">
            <p>{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="csdSubStateBox">
            <p>No syllabus documents match your filter criteria.</p>
          </div>
        ) : (
          <div className="csdSubCardsGrid">
            {filtered.map((item, idx) => (
              <article className="csdSubCardItem" key={item._id || idx}>
                <div>
                  <div className="csdSubMetaLine" style={{ marginTop: 0, marginBottom: 8 }}>
                    <span className="csdSubCountMark">
                      {item.courseName} • {item.year}
                    </span>
                  </div>
                  <h3 className="csdSubCardTitle">{item.title}</h3>
                  {item.description && (
                    <p className="csdSubCardDesc">{item.description}</p>
                  )}
                </div>

                {item.pdfLink && (
                  <a
                    href={item.pdfLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="csdSubActionLink"
                  >
                    <FaFilePdf aria-hidden="true" />
                    <span>View / Download PDF</span>
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

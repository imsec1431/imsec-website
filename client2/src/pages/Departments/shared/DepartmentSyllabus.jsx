import React, { useEffect, useMemo, useState } from "react";
import {
  FaExternalLinkAlt,
  FaGoogleDrive,
  FaLayerGroup,
  FaSearch,
} from "react-icons/fa";
import { getPublishedCourses } from "../../../services/courseService";
import DepartmentSubHero from "./DepartmentSubHero";
import "../CSS/DepartmentSubSections.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api`;

export default function DepartmentSyllabus({ slug, departmentName, courseCategory }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSyllabus = async () => {
      try {
        setLoading(true);
        setError("");

        let syllabusRows = [];

        if (slug) {
          try {
            const scRes = await fetch(
              `${API_URL}/student-corner/${encodeURIComponent(slug)}`,
            );
            if (scRes.ok) {
              const scJson = await scRes.json();
              const rawSc = Array.isArray(scJson?.data?.syllabus)
                ? scJson.data.syllabus
                : [];
              syllabusRows = rawSc
                .filter((row) => row && row.isActive !== false)
                .sort(
                  (a, b) =>
                    Number(a.displayOrder || 999) - Number(b.displayOrder || 999),
                )
                .map((row, idx) => ({
                  id: row._id || `sc-${idx}`,
                  group: row.semester
                    ? `Semester ${row.semester}`
                    : "Curriculum & Syllabus",
                  title: row.title,
                  description: row.description || "",
                  link: row.driveLink || "",
                }));
            }
          } catch (scErr) {
            console.error("StudentCorner Syllabus fallback:", scErr);
          }
        }

        if (syllabusRows.length === 0) {
          const response = await getPublishedCourses();
          const raw = Array.isArray(response?.data?.data)
            ? response.data.data
            : Array.isArray(response?.data)
              ? response.data
              : [];

          const scoped = courseCategory
            ? raw.filter(
                (c) => String(c.category || "").toUpperCase() === courseCategory,
              )
            : raw;
          const finalRows = scoped.length > 0 ? scoped : raw;

          syllabusRows = [...finalRows]
            .sort(
              (a, b) =>
                (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0),
            )
            .map((row, idx) => ({
              id: row._id || `course-${idx}`,
              group: [row.courseName, row.year].filter(Boolean).join(" – ") || "Syllabus",
              title: row.title,
              description: row.description || "",
              link: row.pdfLink || "",
            }));
        }

        setItems(syllabusRows);
      } catch (err) {
        console.error("Syllabus Error:", err);
        setError(err.message || "Unable to load syllabus documents.");
      } finally {
        setLoading(false);
      }
    };

    loadSyllabus();
  }, [slug, courseCategory]);

  const groups = useMemo(() => {
    const set = new Set();
    items.forEach((item) => {
      if (item.group) set.add(item.group);
    });
    return Array.from(set);
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return items.filter((item) => {
      if (groupFilter !== "ALL" && item.group !== groupFilter) return false;
      if (!q) return true;
      return (
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.group?.toLowerCase().includes(q)
      );
    });
  }, [items, search, groupFilter]);

  const groupedSections = useMemo(() => {
    const map = new Map();
    filtered.forEach((item) => {
      const key = item.group || "Syllabus";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    });
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="CURRICULUM & SYLLABUS"
        title={departmentName || "Department"}
        subtitle={`Department of ${departmentName || "Engineering"} at IMS Engineering College, Ghaziabad`}
      />

      <div className="csdSylIntroCard">
        <div className="csdSylIntroLeft">
          <span className="csdSubIconBox" aria-hidden="true">
            <FaLayerGroup />
          </span>
          <div>
            <h2 className="csdSylIntroTitle">Syllabus</h2>
            <p className="csdSylIntroSub">
              Program curriculum and detailed syllabus for all semesters.
            </p>
          </div>
        </div>

        <div className="csdSylFilters">
          <div className="csdSubSearchBox" style={{ minWidth: 220 }}>
            <FaSearch aria-hidden="true" />
            <input
              type="text"
              placeholder="Search subjects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search Syllabus"
            />
          </div>

          {groups.length > 1 && (
            <select
              className="csdSubSelect"
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              aria-label="Filter by Semester or Year"
            >
              <option value="ALL">All Semesters</option>
              {groups.map((grp) => (
                <option key={grp} value={grp}>
                  {grp}
                </option>
              ))}
            </select>
          )}
        </div>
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
      ) : groupedSections.length === 0 ? (
        <div className="csdSubStateBox">
          <p>No syllabus documents available at the moment.</p>
        </div>
      ) : (
        groupedSections.map(([groupTitle, rows]) => (
          <section className="csdSubCard" key={groupTitle}>
            <div className="csdSubHead">
              <div className="csdSubHeadLeft">
                <h2 className="csdSubHeading">
                  {departmentName ? `${departmentName} – ${groupTitle}` : groupTitle}
                </h2>
              </div>
              <span className="csdSubCountMark">
                Total Subjects: {rows.length}
              </span>
            </div>

            <div className="csdSylTableWrap">
              <table className="csdSylTable">
                <thead>
                  <tr>
                    <th style={{ width: 64 }}>#</th>
                    <th>Title</th>
                    <th>Description</th>
                    <th style={{ width: 175 }}>Syllabus</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => (
                    <tr key={row.id || idx}>
                      <td>
                        <span className="csdSylNumMark">{idx + 1}</span>
                      </td>
                      <td className="csdSylTitleCell">{row.title}</td>
                      <td>{row.description || "Detailed course curriculum & credits."}</td>
                      <td>
                        {row.link ? (
                          <a
                            href={row.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="csdSylDriveAction"
                          >
                            <FaGoogleDrive className="is-drive" aria-hidden="true" />
                            <span>View / Download</span>
                            <FaExternalLinkAlt style={{ fontSize: "0.72rem" }} aria-hidden="true" />
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))
      )}
    </div>
  );
}

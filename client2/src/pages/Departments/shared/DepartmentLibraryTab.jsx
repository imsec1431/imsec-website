import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  FaBookOpen,
  FaDownload,
  FaEllipsisH,
  FaEye,
  FaFileAlt,
  FaFlask,
  FaFolderOpen,
  FaDesktop,
  FaLayerGroup,
  FaPenSquare,
  FaSearch,
  FaThLarge,
} from "react-icons/fa";
import DepartmentSubHero from "./DepartmentSubHero";
import "../CSS/DepartmentSubSections.css";
import "../CSS/DepartmentMous.css";
import "../CSS/DepartmentLibrary.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api/department-library`;

// Category -> sidebar label, pill label, icon and colour tone.
const CATEGORY_META = {
  "E-Book": { label: "E-Books", icon: FaBookOpen, tone: "is-blue" },
  "Question Paper": { label: "Question Papers", icon: FaFileAlt, tone: "is-purple" },
  "Lab Manual": { label: "Lab Manuals", icon: FaFlask, tone: "is-green" },
  "Study Material": { label: "Study Materials", icon: FaLayerGroup, tone: "is-red" },
  "Lecture Note": { label: "Lecture Notes", icon: FaPenSquare, tone: "is-cyan" },
  Presentation: { label: "Presentations (PPTs)", icon: FaDesktop, tone: "is-orange" },
  "Project Report": { label: "Project Reports", icon: FaFolderOpen, tone: "is-slate" },
  Other: { label: "Other Resources", icon: FaEllipsisH, tone: "is-slate" },
};
const CATEGORY_KEYS = Object.keys(CATEGORY_META);

// Highlighted in the top stats row; everything else is counted as "Other Resources".
const STAT_KEYS = ["E-Book", "Question Paper", "Lab Manual", "Study Material"];

const ROMAN = ["—", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

const formatDate = (value) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

// "/Departments/CSE-AIML" -> "AIML", "/Departments/MCA" -> "MCA"
const getShortCode = (pathname) => {
  const m = pathname.match(/\/Departments\/([^/?#]+)/i);
  if (!m) return "";
  const parts = m[1].toUpperCase().split("-");
  return parts[parts.length - 1];
};

export default function DepartmentLibraryTab({ slug, departmentName }) {
  const shortCode = getShortCode(useLocation().pathname);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [category, setCategory] = useState("all");
  const [semester, setSemester] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const loadResources = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await fetch(`${API_URL}/slug/${encodeURIComponent(slug)}`);
        if (!response.ok) {
          throw new Error(`Failed to load library resources (${response.status}).`);
        }
        const result = await response.json();
        setResources(Array.isArray(result?.data) ? result.data : []);
      } catch (err) {
        console.error("Library Tab Error:", err);
        setError(err.message || "Unable to load library resources.");
      } finally {
        setLoading(false);
      }
    };

    if (slug) loadResources();
  }, [slug]);

  const counts = useMemo(() => {
    const result = { all: resources.length };
    CATEGORY_KEYS.forEach((key) => {
      result[key] = resources.filter((item) => item.category === key).length;
    });
    result.others = resources.filter((item) => !STAT_KEYS.includes(item.category)).length;
    return result;
  }, [resources]);

  const semesters = useMemo(
    () =>
      [...new Set(resources.map((item) => item.semester).filter((s) => s > 0))].sort(
        (a, b) => a - b,
      ),
    [resources],
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return resources.filter((item) => {
      if (category === "others") {
        if (STAT_KEYS.includes(item.category)) return false;
      } else if (category !== "all" && item.category !== category) {
        return false;
      }
      if (semester !== "all" && String(item.semester) !== semester) return false;
      if (!q) return true;
      return (
        item.title?.toLowerCase().includes(q) ||
        item.author?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
      );
    });
  }, [resources, category, semester, search]);

  const stats = [
    ...STAT_KEYS.map((key) => ({
      key,
      label: CATEGORY_META[key].label,
      icon: CATEGORY_META[key].icon,
      tone: CATEGORY_META[key].tone,
    })),
    { key: "others", label: "Other Resources", icon: FaThLarge, tone: "is-cyan" },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
  };

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="DEPARTMENTAL LIBRARY"
        title={`${departmentName || "Department"} Library`}
        subtitle="Extensive collection of textbooks, reference journals, e-resources, and digital learning portals."
      />

      {/* ===== Title ===== */}
      <div className="dmTitleRow">
        <span className="dmTitleIcon" aria-hidden="true">
          <FaBookOpen />
        </span>
        <div>
          <h2 className="dmTitle">Department Library</h2>
          <p className="dmTitleSub">
            Curated learning resources for {shortCode || "department"} students and
            faculty.
          </p>
          <span className="dmTitleRule" aria-hidden="true" />
        </div>
      </div>

      {/* ===== Stats ===== */}
      <div className="dmStats dlStats">
        {stats.map(({ key, label, icon: Icon, tone }) => (
          <button
            type="button"
            key={key}
            className={`dmStat ${tone} ${category === key ? "is-active" : ""}`}
            onClick={() => setCategory(key)}
          >
            <Icon className="dmStatIcon" aria-hidden="true" />
            <span>
              <strong>{counts[key] || 0}</strong>
              <small>{label}</small>
            </span>
          </button>
        ))}
      </div>

      <div className="dmLayout dlLayout">
        {/* ===== Category sidebar ===== */}
        <aside className="dmCats">
          <h3 className="dmCatsHead">Resource Categories</h3>
          <button
            type="button"
            className={`dmCatItem ${category === "all" ? "is-active" : ""}`}
            onClick={() => setCategory("all")}
          >
            <FaThLarge aria-hidden="true" />
            <span className="dlCatLabel">All Resources</span>
          </button>
          {CATEGORY_KEYS.map((key) => {
            const Icon = CATEGORY_META[key].icon;
            return (
              <button
                type="button"
                key={key}
                className={`dmCatItem ${category === key ? "is-active" : ""}`}
                onClick={() => setCategory(key)}
              >
                <Icon aria-hidden="true" />
                <span className="dlCatLabel">{CATEGORY_META[key].label}</span>
                <span className="dlCount">{counts[key] || 0}</span>
              </button>
            );
          })}
        </aside>

        <div className="dmMain">
          {/* ===== Filters ===== */}
          <form className="dmFilters" onSubmit={handleSearch}>
            <label className="dmSearch">
              <FaSearch aria-hidden="true" />
              <input
                type="text"
                placeholder="Search by title, author or keyword..."
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  if (!e.target.value) setSearch("");
                }}
                aria-label="Search library resources"
              />
            </label>

            <select
              className="dmSelect"
              value={category === "others" ? "all" : category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {CATEGORY_KEYS.map((key) => (
                <option key={key} value={key}>
                  {CATEGORY_META[key].label}
                </option>
              ))}
            </select>

            <select
              className="dmSelect"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              aria-label="Filter by semester"
            >
              <option value="all">All Semesters</option>
              {semesters.map((s) => (
                <option key={s} value={String(s)}>
                  Semester {ROMAN[s]}
                </option>
              ))}
            </select>

            <button type="submit" className="dmSearchBtn">
              <FaSearch aria-hidden="true" />
              Search
            </button>
          </form>

          {/* ===== Table ===== */}
          {loading ? (
            <div className="csdSubStateBox">
              <div className="csdSubSpinner" />
              <p>Loading library resources...</p>
            </div>
          ) : error ? (
            <div className="csdSubStateBox is-error">
              <p>{error}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="csdSubStateBox">
              <p>No resources found.</p>
            </div>
          ) : (
            <div className="dmTableWrap">
              <table className="dmTable dlTable">
                <thead>
                  <tr>
                    <th>S. No.</th>
                    <th>Resource Title</th>
                    <th>Category</th>
                    <th>Semester</th>
                    <th>Uploaded On</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, index) => {
                    const meta = CATEGORY_META[item.category] || CATEGORY_META.Other;
                    const PillIcon = meta.icon;
                    return (
                      <tr key={item._id}>
                        <td className="dmNum">{index + 1}</td>
                        <td className="dlTitle">
                          {item.title}
                          {item.author && <small>By {item.author}</small>}
                        </td>
                        <td>
                          <span className={`dmPill ${meta.tone}`}>
                            <PillIcon aria-hidden="true" />
                            {item.category}
                          </span>
                        </td>
                        <td className="dlSem">{ROMAN[item.semester] || "—"}</td>
                        <td className="dlDate">{formatDate(item.uploadedOn)}</td>
                        <td>
                          <div className="dmActions">
                            <a
                              className="dmBtn is-outline"
                              href={item.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <FaEye aria-hidden="true" />
                              View
                            </a>
                            <a
                              className="dmBtn is-solid"
                              href={item.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              download
                            >
                              <FaDownload aria-hidden="true" />
                              Download
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

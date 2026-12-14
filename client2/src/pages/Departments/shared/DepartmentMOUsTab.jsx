import React, { useEffect, useMemo, useState } from "react";
import {
  FaBuilding,
  FaDownload,
  FaEye,
  FaFlask,
  FaGraduationCap,
  FaHandshake,
  FaIndustry,
  FaSearch,
  FaThLarge,
  FaUsers,
} from "react-icons/fa";
import DepartmentSubHero from "./DepartmentSubHero";
import "../CSS/DepartmentSubSections.css";
import "../CSS/DepartmentMous.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api/department-mous`;

// Category key -> labels, icon and colour tone.
const CATEGORY_META = {
  Industry: { label: "Industry MoUs", pill: "Industry MoU", icon: FaIndustry, tone: "is-blue" },
  Academic: { label: "Academic MoUs", pill: "Academic MoU", icon: FaGraduationCap, tone: "is-green" },
  Research: { label: "Research MoUs", pill: "Research MoU", icon: FaFlask, tone: "is-red" },
  Other: { label: "Other Collaborations", pill: "Collaboration", icon: FaUsers, tone: "is-cyan" },
};
const CATEGORY_KEYS = Object.keys(CATEGORY_META);

export default function DepartmentMOUsTab({ slug, departmentName }) {
  const [mous, setMous] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [category, setCategory] = useState("all");
  const [year, setYear] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const loadMous = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await fetch(`${API_URL}/slug/${encodeURIComponent(slug)}`);
        if (!response.ok) {
          throw new Error(`Failed to load MoUs (${response.status}).`);
        }
        const result = await response.json();
        setMous(Array.isArray(result?.data) ? result.data : []);
      } catch (err) {
        console.error("MoU Tab Error:", err);
        setError(err.message || "Unable to load MoUs.");
      } finally {
        setLoading(false);
      }
    };

    if (slug) loadMous();
  }, [slug]);

  const counts = useMemo(() => {
    const result = { all: mous.length };
    CATEGORY_KEYS.forEach((key) => {
      result[key] = mous.filter((item) => item.category === key).length;
    });
    return result;
  }, [mous]);

  const years = useMemo(
    () =>
      [...new Set(mous.map((item) => item.year).filter(Boolean))].sort((a, b) => b - a),
    [mous],
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return mous.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (year !== "all" && String(item.year) !== year) return false;
      if (!q) return true;
      return (
        item.organization?.toLowerCase().includes(q) ||
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
      );
    });
  }, [mous, category, year, search]);

  const stats = [
    { key: "all", label: "Total MoUs", icon: FaBuilding, tone: "is-blue" },
    ...CATEGORY_KEYS.map((key) => ({
      key,
      label: CATEGORY_META[key].label,
      icon: CATEGORY_META[key].icon,
      tone: CATEGORY_META[key].tone,
    })),
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
  };

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="INDUSTRY COLLABORATIONS"
        title="Memoranda of Understanding (MOUs)"
        subtitle={`Strategic industry & academic partnerships empowering ${departmentName || "our students"}.`}
      />

      {/* ===== Title ===== */}
      <div className="dmTitleRow">
        <span className="dmTitleIcon" aria-hidden="true">
          <FaHandshake />
        </span>
        <div>
          <h2 className="dmTitle">Memoranda of Understanding (MoUs)</h2>
          <p className="dmTitleSub">
            Industry and academic collaborations for enhanced learning, research
            and placement opportunities.
          </p>
          <span className="dmTitleRule" aria-hidden="true" />
        </div>
      </div>

      {/* ===== Stats ===== */}
      <div className="dmStats">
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

      <div className="dmLayout">
        {/* ===== Category sidebar ===== */}
        <aside className="dmCats">
          <h3 className="dmCatsHead">MoU Categories</h3>
          <button
            type="button"
            className={`dmCatItem ${category === "all" ? "is-active" : ""}`}
            onClick={() => setCategory("all")}
          >
            <FaThLarge aria-hidden="true" />
            All MoUs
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
                {CATEGORY_META[key].label}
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
                placeholder="Search by organization, domain or keyword..."
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  if (!e.target.value) setSearch("");
                }}
                aria-label="Search MoUs"
              />
            </label>

            <select
              className="dmSelect"
              value={category}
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
              value={year}
              onChange={(e) => setYear(e.target.value)}
              aria-label="Filter by year"
            >
              <option value="all">All Years</option>
              {years.map((y) => (
                <option key={y} value={String(y)}>
                  {y}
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
              <p>Loading MoUs...</p>
            </div>
          ) : error ? (
            <div className="csdSubStateBox is-error">
              <p>{error}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="csdSubStateBox">
              <p>No MoUs found.</p>
            </div>
          ) : (
            <div className="dmTableWrap">
              <table className="dmTable">
                <thead>
                  <tr>
                    <th>S. No.</th>
                    <th>Organization / Partner</th>
                    <th>MoU Title / Focus Area</th>
                    <th>Category</th>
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
                        <td>
                          <div className="dmOrg">
                            <span className="dmLogo">
                              {item.logo ? (
                                <img src={item.logo} alt={item.organization} />
                              ) : (
                                <FaBuilding aria-hidden="true" />
                              )}
                            </span>
                            <span>{item.organization}</span>
                          </div>
                        </td>
                        <td className="dmFocus">{item.title}</td>
                        <td>
                          <span className={`dmPill ${meta.tone}`}>
                            <PillIcon aria-hidden="true" />
                            {meta.pill}
                          </span>
                        </td>
                        <td>
                          {item.pdfUrl ? (
                            <div className="dmActions">
                              <a
                                className="dmBtn is-outline"
                                href={item.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <FaEye aria-hidden="true" />
                                View
                              </a>
                              <a
                                className="dmBtn is-solid"
                                href={item.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                download
                              >
                                <FaDownload aria-hidden="true" />
                                Download
                              </a>
                            </div>
                          ) : (
                            <span className="dmNoDoc">—</span>
                          )}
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

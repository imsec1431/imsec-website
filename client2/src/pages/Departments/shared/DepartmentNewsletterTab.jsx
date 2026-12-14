import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  FaBookOpen,
  FaCalendarAlt,
  FaDownload,
  FaEye,
  FaSearch,
} from "react-icons/fa";
import DepartmentSubHero from "./DepartmentSubHero";
import cover1 from "./newsletter-covers/cover-1.png";
import cover2 from "./newsletter-covers/cover-2.png";
import cover3 from "./newsletter-covers/cover-3.png";
import cover4 from "./newsletter-covers/cover-4.png";
import "../CSS/DepartmentSubSections.css";
import "../CSS/DepartmentNewsletter.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api/department-newsletters`;

const COVERS = [cover1, cover2, cover3, cover4];

const SHORT_PERIOD = {
  "January - June": "Jan – Jun",
  "July - December": "Jul – Dec",
};

// "/Departments/CSE-AIML" -> "AIML", "/Departments/MCA" -> "MCA"
const getShortCode = (pathname) => {
  const m = pathname.match(/\/Departments\/([^/?#]+)/i);
  if (!m) return "";
  const parts = m[1].toUpperCase().split("-");
  return parts[parts.length - 1];
};

export default function DepartmentNewsletterTab({ slug, departmentName }) {
  const shortCode = getShortCode(useLocation().pathname);
  const [newsletters, setNewsletters] = useState([]);
  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadNewsletters = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await fetch(
          `${API_URL}/slug/${encodeURIComponent(slug)}`,
        );
        if (!response.ok) {
          throw new Error(`Failed to load newsletters (${response.status}).`);
        }
        const result = await response.json();
        setNewsletters(Array.isArray(result?.data) ? result.data : []);
      } catch (err) {
        console.error("Newsletter Tab Error:", err);
        setError(err.message || "Unable to load newsletters.");
      } finally {
        setLoading(false);
      }
    };

    if (slug) loadNewsletters();
  }, [slug]);

  const years = useMemo(
    () =>
      [...new Set(newsletters.map((item) => item.year).filter(Boolean))].sort(
        (a, b) => b - a,
      ),
    [newsletters],
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return newsletters.filter((item) => {
      if (yearFilter !== "all" && String(item.year) !== yearFilter) return false;
      if (!q) return true;
      return (
        item.title?.toLowerCase().includes(q) ||
        item.period?.toLowerCase().includes(q) ||
        String(item.year || "").includes(q) ||
        item.description?.toLowerCase().includes(q)
      );
    });
  }, [newsletters, search, yearFilter]);

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="NEWSLETTER & PUBLICATIONS"
        title={`${departmentName || "Department"} Newsletters`}
        subtitle="Half-yearly highlights, student achievements and academic updates."
      />

      {/* ===== Title + filters ===== */}
      <div className="dnlTop">
        <div className="dnlTitleRow">
          <span className="dnlTitleIcon" aria-hidden="true">
            <FaBookOpen />
          </span>
          <div>
            <h2 className="dnlTitle">Newsletter</h2>
            <p className="dnlTitleSub">
              Department Newsletter – Insights, Events, Achievements and More
            </p>
            <span className="dnlTitleRule" aria-hidden="true" />
          </div>
        </div>

        <div className="dnlFilters">
          <label className="dnlSelect">
            <FaCalendarAlt aria-hidden="true" />
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              aria-label="Filter newsletters by year"
            >
              <option value="all">All Issues</option>
              {years.map((y) => (
                <option key={y} value={String(y)}>
                  {y}
                </option>
              ))}
            </select>
          </label>

          <label className="dnlSearch">
            <FaSearch aria-hidden="true" />
            <input
              type="text"
              placeholder="Search newsletter..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search newsletters"
            />
          </label>
        </div>
      </div>

      {/* ===== Cards ===== */}
      {loading ? (
        <div className="csdSubStateBox">
          <div className="csdSubSpinner" />
          <p>Loading newsletters...</p>
        </div>
      ) : error ? (
        <div className="csdSubStateBox is-error">
          <p>{error}</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="csdSubStateBox">
          <p>No newsletters available at the moment.</p>
        </div>
      ) : (
        <div className="dnlGrid">
          {filtered.map((item, index) => (
            <article className="dnlCard" key={item._id}>
              <div className="dnlCover">
                <img
                  className="dnlCoverBg"
                  src={COVERS[index % COVERS.length]}
                  alt={`${item.title} cover`}
                />
                {shortCode && (
                  <span className="dnlBadge">
                    {shortCode}
                    <small>Department</small>
                  </span>
                )}
                <span className="dnlCoverIssue">
                  {item.period} | {item.year}
                </span>
              </div>

              <div className="dnlBody">
                <h3 className="dnlCardTitle">{item.title}</h3>
                <p className="dnlDate">
                  <FaCalendarAlt aria-hidden="true" />
                  {SHORT_PERIOD[item.period] || item.period} {item.year}
                </p>
                {item.description && (
                  <p className="dnlDesc">{item.description}</p>
                )}
              </div>

              <div className="dnlActions">
                <a
                  className="dnlBtn is-outline"
                  href={item.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaEye aria-hidden="true" />
                  View
                </a>
                <a
                  className="dnlBtn is-solid"
                  href={item.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                >
                  <FaDownload aria-hidden="true" />
                  Download PDF
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

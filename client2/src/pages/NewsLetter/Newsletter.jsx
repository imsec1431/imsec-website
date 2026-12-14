import React, { useEffect, useMemo, useState } from "react";
import {
  FaBookOpen,
  FaCalendarAlt,
  FaDownload,
  FaEye,
  FaSearch,
} from "react-icons/fa";

import DepartmentSubHero from "../Departments/shared/DepartmentSubHero";
import cover1 from "../Departments/shared/newsletter-covers/cover-1.png";
import cover2 from "../Departments/shared/newsletter-covers/cover-2.png";
import cover3 from "../Departments/shared/newsletter-covers/cover-3.png";
import cover4 from "../Departments/shared/newsletter-covers/cover-4.png";
import "../Departments/CSS/DepartmentSubSections.css";
import "../Departments/CSS/DepartmentNewsletter.css";
import "./Newsletter.css";

/*=========================================
API
=========================================*/

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api/newsletter`;

const COVERS = [cover1, cover2, cover3, cover4];

/*=========================================
NEWSLETTER COMPONENT
(same design as the department Newsletter tab)
=========================================*/

const Newsletter = () => {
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

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error(
            `Failed to load newsletters. Server returned ${response.status}.`,
          );
        }

        const result = await response.json();

        if (Array.isArray(result)) {
          setNewsletters(result);
        } else if (Array.isArray(result?.data)) {
          setNewsletters(result.data);
        } else {
          setNewsletters([]);
        }
      } catch (err) {
        console.error("Newsletter loading error:", err);
        setError(
          err?.message || "Unable to load newsletters. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadNewsletters();
  }, []);

  const years = useMemo(
    () =>
      [...new Set(newsletters.map((item) => item.year).filter(Boolean))].sort(
        (a, b) => Number(b) - Number(a),
      ),
    [newsletters],
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();

    return newsletters.filter((item) => {
      if (yearFilter !== "all" && String(item.year) !== yearFilter) {
        return false;
      }

      if (!q) return true;

      return (
        item.month?.toLowerCase().includes(q) ||
        String(item.year || "").includes(q) ||
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
      );
    });
  }, [newsletters, search, yearFilter]);

  return (
    <div className="newsletterPage imsecNewsletterPage">
      <div className="imsecNewsletterContainer csdSubPage">
        <DepartmentSubHero
          eyebrow="PUBLICATIONS & MEDIA"
          title="IMSEC Newsletter"
          subtitle="Academic excellence, student achievements, placements and campus events."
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
                IMSEC Newsletter – Insights, Events, Achievements and More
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
            <p>
              {newsletters.length === 0
                ? "No newsletters available at the moment."
                : "No newsletters match your search."}
            </p>
          </div>
        ) : (
          <div className="dnlGrid">
            {filtered.map((item, index) => {
              const issue = [item.month, item.year].filter(Boolean).join(" | ");

              return (
                <article className="dnlCard" key={item._id || item.id || index}>
                  <div className="dnlCover">
                    <img
                      className="dnlCoverBg"
                      src={item.cover || COVERS[index % COVERS.length]}
                      alt={`${item.title || "Newsletter"} cover`}
                    />
                    {/* Overlays are drawn only on the default covers */}
                    {!item.cover && (
                      <>
                        <span className="dnlBadge">
                          IMSEC
                          <small>Newsletter</small>
                        </span>
                        {issue && <span className="dnlCoverIssue">{issue}</span>}
                      </>
                    )}
                  </div>

                  <div className="dnlBody">
                    <h3 className="dnlCardTitle">{item.title}</h3>
                    {(item.month || item.year) && (
                      <p className="dnlDate">
                        <FaCalendarAlt aria-hidden="true" />
                        {[item.month, item.year].filter(Boolean).join(" ")}
                      </p>
                    )}
                    {item.description && (
                      <p className="dnlDesc">{item.description}</p>
                    )}
                  </div>

                  {item.drive && (
                    <div className="dnlActions">
                      <a
                        className="dnlBtn is-outline"
                        href={item.drive}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <FaEye aria-hidden="true" />
                        View
                      </a>
                      <a
                        className="dnlBtn is-solid"
                        href={item.drive}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                      >
                        <FaDownload aria-hidden="true" />
                        Download PDF
                      </a>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Newsletter;

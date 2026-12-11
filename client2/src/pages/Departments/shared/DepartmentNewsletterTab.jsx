import React, { useEffect, useMemo, useState } from "react";
import { FaCalendarAlt, FaFilePdf, FaNewspaper, FaSearch } from "react-icons/fa";
import DepartmentSubHero from "./DepartmentSubHero";
import "../CSS/DepartmentSubSections.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api/newsletter`;

export default function DepartmentNewsletterTab({ departmentName }) {
  const [newsletters, setNewsletters] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadNewsletters = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await fetch(API_URL);
        if (!response.ok) {
          throw new Error(`Failed to load newsletters (${response.status}).`);
        }
        const result = await response.json();
        const list = Array.isArray(result)
          ? result
          : Array.isArray(result?.data)
            ? result.data
            : [];
        setNewsletters(list);
      } catch (err) {
        console.error("Newsletter Tab Error:", err);
        setError(err.message || "Unable to load newsletters.");
      } finally {
        setLoading(false);
      }
    };

    loadNewsletters();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return newsletters;
    return newsletters.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) ||
        item.month?.toLowerCase().includes(q) ||
        String(item.year || "").includes(q) ||
        item.description?.toLowerCase().includes(q),
    );
  }, [newsletters, search]);

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="NEWSLETTER & PUBLICATIONS"
        title={`${departmentName || "Department"} Newsletters`}
        subtitle="Highlights, campus milestones, student achievements, and academic updates."
      />

      <div className="csdSubToolbar">
        <div className="csdSubSearchBox">
          <FaSearch aria-hidden="true" />
          <input
            type="text"
            placeholder="Search newsletters by title, month or year..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search Newsletters"
          />
        </div>
      </div>

      <section className="csdSubCard">
        <div className="csdSubHead">
          <div className="csdSubHeadLeft">
            <span className="csdSubIconBox" aria-hidden="true">
              <FaNewspaper />
            </span>
            <h2 className="csdSubHeading">Published Newsletters</h2>
          </div>
          <span className="csdSubCountMark">{filtered.length} Editions</span>
        </div>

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
          <div className="csdSubCardsGrid">
            {filtered.map((item, idx) => (
              <article className="csdSubCardItem" key={item._id || idx}>
                <div>
                  {item.cover && (
                    <div className="csdSubThumb" style={{ marginBottom: 12 }}>
                      <img src={item.cover} alt={item.title} />
                    </div>
                  )}
                  <div className="csdSubMetaLine" style={{ marginTop: 0, marginBottom: 8 }}>
                    <span className="csdSubCountMark">
                      <FaCalendarAlt style={{ marginRight: 5 }} aria-hidden="true" />
                      {item.month} {item.year}
                    </span>
                  </div>
                  <h3 className="csdSubCardTitle">{item.title}</h3>
                  {item.description && (
                    <p className="csdSubCardDesc">{item.description}</p>
                  )}
                </div>

                {item.drive && (
                  <a
                    href={item.drive}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="csdSubActionLink"
                  >
                    <FaFilePdf aria-hidden="true" />
                    <span>Read Newsletter</span>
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

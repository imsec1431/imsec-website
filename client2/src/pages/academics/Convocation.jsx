import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaExternalLinkAlt,
  FaFacebookF,
  FaGraduationCap,
  FaImages,
  FaInstagram,
  FaLinkedinIn,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaYoutube,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

import "./Convocation.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const getSocialLinks = (item) => {
  return [
    {
      key: "facebook",
      url: item.socialMedia?.facebook,
      icon: <FaFacebookF />,
      label: "Facebook",
    },
    {
      key: "instagram",
      url: item.socialMedia?.instagram,
      icon: <FaInstagram />,
      label: "Instagram",
    },
    {
      key: "youtube",
      url: item.socialMedia?.youtube,
      icon: <FaYoutube />,
      label: "YouTube",
    },
    {
      key: "linkedin",
      url: item.socialMedia?.linkedin,
      icon: <FaLinkedinIn />,
      label: "LinkedIn",
    },
    {
      key: "x",
      url: item.socialMedia?.x,
      icon: <FaXTwitter />,
      label: "X",
    },
  ].filter((social) => social.url);
};

const Convocation = () => {
  const [convocations, setConvocations] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchConvocations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_BASE_URL}/api/convocation`);
      setConvocations(response.data?.data || []);
    } catch (err) {
      console.error("Failed to fetch convocations:", err);
      setError(
        "Unable to load convocation information. Please try again later.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConvocations();
  }, [fetchConvocations]);

  const priorityConvocation = convocations[0] || null;
  const previousConvocations = useMemo(
    () => convocations.slice(1),
    [convocations],
  );

  const filteredPrevious = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return previousConvocations;
    return previousConvocations.filter(
      (item) =>
        String(item?.title || "")
          .toLowerCase()
          .includes(query) ||
        String(item?.description || "")
          .toLowerCase()
          .includes(query) ||
        String(item?.year || "")
          .toLowerCase()
          .includes(query),
    );
  }, [previousConvocations, searchText]);

  const renderSocialIcons = (socialLinks) => {
    if (!socialLinks.length) return null;
    return (
      <div className="convocationSocialList">
        {socialLinks.map((social) => (
          <a
            key={social.key}
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            title={social.label}
            aria-label={social.label}
          >
            {social.icon}
          </a>
        ))}
      </div>
    );
  };

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main className="convocationPage">
      {/* ==========================================
          Hero (Solid #002147 + 2-Col Convocation Snapshot, 90% WIDTH)
      ========================================== */}
      <section className="convocationHero">
        <div className="conv-hero-grid">
          <div className="convocationHeroContainer">
            <span className="convocationEyebrow">
              ACADEMICS • ANNUAL CONVOCATION
            </span>

            <h1>Convocation</h1>

            <p className="conv-hero-subtitle">
              Celebrating Graduating Scholars, Academic Distinction &amp;
              Milestones
            </p>

            <p className="conv-hero-lead">
              Honoring the dedication of graduating scholars, academic rank
              holders, and proud institutional milestones celebrated during IMS
              Engineering College&apos;s annual convocation ceremonies.
            </p>

            <div className="conv-hero-actions">
              <button
                type="button"
                className="conv-hero-btn is-primary"
                onClick={() => scrollToSection("convocation-content-section")}
              >
                <span>Convocation Highlights</span>
                <FaArrowRight />
              </button>
              <button
                type="button"
                className="conv-hero-btn is-secondary"
                onClick={() => scrollToSection("convocation-archive-section")}
              >
                <span>Previous Editions</span>
              </button>
              <Link
                to="/Academics/courses"
                className="conv-hero-btn is-secondary"
              >
                <span>Offered Courses</span>
              </Link>
              <Link
                to="/Academics/AcademicCalendar"
                className="conv-hero-btn is-secondary"
              >
                <span>Academic Calendar</span>
              </Link>
            </div>
          </div>

          <aside
            className="conv-hero-panel"
            aria-label="Convocation Overview Snapshot"
          >
            <div className="conv-hero-panel-head">
              <span>CONVOCATION SNAPSHOT</span>
              <span className="conv-hero-panel-pill">ANNUAL CEREMONY</span>
            </div>

            <div className="conv-hero-panel-stats">
              <div className="conv-panel-stat">
                <strong>{convocations.length}</strong>
                <span>Editions</span>
              </div>
              <div className="conv-panel-stat">
                <strong>{priorityConvocation?.year || "—"}</strong>
                <span>Latest Year</span>
              </div>
              <div className="conv-panel-stat">
                <strong>{previousConvocations.length}</strong>
                <span>Archived</span>
              </div>
            </div>

            <p className="conv-hero-panel-note">
              Explore featured convocation ceremony highlights, official event
              photographs, and historical editions archived below.
            </p>
          </aside>
        </div>
      </section>

      <div className="convocationContainer" id="convocation-content-section">
        <div className="convocationContent">
          {/* Loading */}
          {loading && (
            <div className="convocationLoading">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p>Loading convocation information...</p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="convocationErrorCard" role="alert">
              <p>{error}</p>
              <button
                type="button"
                className="convocationRetryBtn"
                onClick={fetchConvocations}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* Empty */}
          {!loading && !error && convocations.length === 0 && (
            <div className="convocationEmpty">
              <div className="convocationEmptyIcon">
                <FaGraduationCap />
              </div>
              <h4>Convocation Information</h4>
              <p>Convocation information will be available here soon.</p>
            </div>
          )}

          {/* Convocations */}
          {!loading && !error && priorityConvocation && (
            <>
              {/* Priority Convocation */}
              <article className="convocationPriorityCard">
                <div className="convocationPriorityHeader">
                  <span className="convocationPriorityBadge">
                    <FaGraduationCap aria-hidden="true" /> PRIORITY CONVOCATION
                  </span>

                  <span className="convocationPriorityYearBadge">
                    {priorityConvocation.year}
                  </span>
                </div>

                <div className="convocationPriorityBody">
                  <div className="row align-items-center g-4">
                    <div className="col-lg-8">
                      <div className="convocationPriorityEyebrow">
                        Convocation {priorityConvocation.year}
                      </div>

                      <h2 className="convocationPriorityTitle">
                        {priorityConvocation.title}
                      </h2>

                      <p className="convocationPriorityDesc">
                        {priorityConvocation.description}
                      </p>

                      <div className="d-flex flex-wrap align-items-center gap-3">
                        {priorityConvocation.pdfLink && (
                          <a
                            href={priorityConvocation.pdfLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="convocationViewBtn"
                          >
                            <FaImages />
                            View Convocation Photos
                            <FaExternalLinkAlt className="convocationBtnExtIcon" />
                          </a>
                        )}

                        {renderSocialIcons(getSocialLinks(priorityConvocation))}
                      </div>
                    </div>

                    <div className="col-lg-4">
                      <div className="convocationYearBox">
                        <div className="convocationYearBoxIcon">
                          <FaGraduationCap />
                        </div>

                        <div className="convocationYearBoxLabel">
                          CONVOCATION YEAR
                        </div>

                        <div className="convocationYearBoxNum">
                          {priorityConvocation.year}
                        </div>

                        <div className="convocationYearBoxBar" />
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              {/* Previous Convocations */}
              {previousConvocations.length > 0 && (
                <section
                  className="convocationArchiveSection"
                  id="convocation-archive-section"
                >
                  <div className="convocationArchiveTop">
                    <div>
                      <span className="convocationSectionEyebrow">ARCHIVE</span>
                      <h3 className="convocationSectionTitle">
                        Previous Convocations
                      </h3>
                      <div className="convocationSectionBar" />
                    </div>

                    <div className="convocationArchiveControls">
                      <div className="convocationSearchBox">
                        <FaSearch
                          className="convocationSearchIcon"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={searchText}
                          onChange={(e) => setSearchText(e.target.value)}
                          placeholder="Search by year or title..."
                          aria-label="Search previous convocations"
                        />
                        {searchText && (
                          <button
                            type="button"
                            className="convocationClearBtn"
                            onClick={() => setSearchText("")}
                            aria-label="Clear search"
                          >
                            <FaTimes />
                          </button>
                        )}
                      </div>

                      <div className="convocationCountChip">
                        <strong>{filteredPrevious.length}</strong>
                        <span>
                          {filteredPrevious.length === 1
                            ? "Edition"
                            : "Editions"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {filteredPrevious.length === 0 ? (
                    <div className="convocationEmpty">
                      <div className="convocationEmptyIcon">
                        <FaSearch />
                      </div>
                      <h4>No Matching Convocations</h4>
                      <p>No previous convocation matches "{searchText}".</p>
                      <button
                        type="button"
                        className="convocationRetryBtn mt-3"
                        onClick={() => setSearchText("")}
                      >
                        Clear Search
                      </button>
                    </div>
                  ) : (
                    <div className="row g-4">
                      {filteredPrevious.map((item) => (
                        <div className="col-lg-6" key={item._id}>
                          <article className="convocationCard">
                            <div className="convocationCardHeader">
                              <h4>{item.title}</h4>
                              <span>{item.year}</span>
                            </div>

                            <p className="convocationCardDesc">
                              {item.description}
                            </p>

                            <div className="convocationCardActions">
                              {item.pdfLink && (
                                <a
                                  href={item.pdfLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="convocationViewBtn"
                                >
                                  <FaImages />
                                  View Photos
                                </a>
                              )}

                              {renderSocialIcons(getSocialLinks(item))}
                            </div>
                          </article>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
};

export default Convocation;

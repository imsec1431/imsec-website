import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBookOpen,
  FaDownload,
  FaExternalLinkAlt,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";

import { getLearningDevelopmentCentres } from "../../services/learningDevelopmentCentreService";

import "./LearningDevelopmentCentre.css";

const LearningDevelopmentCentre = () => {
  const [documents, setDocuments] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =========================================================
     LOAD PUBLIC DATA
  ========================================================= */

  const loadDocuments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getLearningDevelopmentCentres();
      const data = Array.isArray(response?.data) ? response.data : [];

      const sortedData = [...data].sort(
        (a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0),
      );

      setDocuments(sortedData);
    } catch (err) {
      console.error("Learning Development Centre public loading error:", err);
      setError(
        err?.response?.data?.message ||
          "Unable to load Learning Development Centre documents.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const filteredDocuments = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return documents;
    return documents.filter((item) =>
      String(item?.title || "")
        .toLowerCase()
        .includes(query),
    );
  }, [documents, searchText]);

  const withPdfCount = useMemo(
    () => documents.filter((item) => Boolean(item?.pdfLink)).length,
    [documents],
  );

  const scrollToResources = () => {
    const el = document.getElementById("ldc-resources-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <main className="publicLearningDevelopmentCentre">
      {/* =====================================================
          HERO (Solid #002147 + 2-Col Resource Snapshot, 90% Width)
      ===================================================== */}

      <section className="ldcHero">
        <div className="ldcHeroGrid">
          <div className="ldcHeroContainer">
            <span className="ldcEyebrow">
              ACADEMICS • SKILL &amp; RESOURCE HUB
            </span>

            <h1>Learning Development Centre</h1>

            <p className="ldcHeroSubtitle">
              Academic Guidelines, Training Modules &amp; Learning Resources
            </p>

            <p className="ldcHeroLead">
              Access official Learning Development Centre guidelines,
              capability-building modules, academic handbooks, and curated
              training resources supporting continuous growth at IMS Engineering
              College.
            </p>

            <div className="ldcHeroActions">
              <button
                type="button"
                className="ldcHeroBtn is-primary"
                onClick={scrollToResources}
              >
                <span>Resource Archive</span>
                <FaArrowRight />
              </button>
              <Link
                to="/Academics/teaching-learning-process"
                className="ldcHeroBtn is-secondary"
              >
                <span>Teaching-Learning</span>
              </Link>
              <Link to="/Academics/courses" className="ldcHeroBtn is-secondary">
                <span>Offered Courses</span>
              </Link>
              <Link
                to="/Academics/AcademicCalendar"
                className="ldcHeroBtn is-secondary"
              >
                <span>Academic Calendar</span>
              </Link>
            </div>
          </div>

          <aside
            className="ldcHeroPanel"
            aria-label="Learning Development Centre Snapshot"
          >
            <div className="ldcHeroPanelHead">
              <span>RESOURCE SNAPSHOT</span>
              <span className="ldcHeroPanelPill">LIVE ARCHIVE</span>
            </div>

            <div className="ldcHeroPanelStats">
              <div className="ldcPanelStat">
                <strong>{documents.length}</strong>
                <span>Documents</span>
              </div>
              <div className="ldcPanelStat">
                <strong>{withPdfCount}</strong>
                <span>PDF Files</span>
              </div>
              <div className="ldcPanelStat">
                <strong>{filteredDocuments.length}</strong>
                <span>Shown</span>
              </div>
            </div>

            <p className="ldcHeroPanelNote">
              Filter documents by title below or open and download official
              Learning Development Centre PDF handbooks directly.
            </p>
          </aside>
        </div>
      </section>

      <div className="ldcContainer" id="ldc-resources-section">
        <section className="ldcSection">
          {/* LOADING */}
          {loading && (
            <div className="ldcLoading">
              <Spinner animation="border" />
              <p>Loading documents...</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="ldcError">
              <FaBookOpen />
              <h3>Unable to Load Documents</h3>
              <p>{error}</p>
              <button
                type="button"
                className="ldcRetryBtn"
                onClick={loadDocuments}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* EMPTY */}
          {!loading && !error && documents.length === 0 && (
            <div className="ldcEmpty">
              <div className="ldcEmptyIcon">
                <FaBookOpen />
              </div>

              <h3>No Documents Available</h3>

              <p>
                Learning Development Centre documents will be available here when
                published.
              </p>
            </div>
          )}

          {/* TOOLBAR & DOCUMENTS */}
          {!loading && !error && documents.length > 0 && (
            <>
              <div className="ldcToolbar">
                <div className="ldcSearchBox">
                  <FaSearch className="ldcSearchIcon" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search Learning Development Centre documents..."
                    aria-label="Search Learning Development Centre documents"
                  />
                  {searchText && (
                    <button
                      type="button"
                      className="ldcClearBtn"
                      onClick={() => setSearchText("")}
                      aria-label="Clear search"
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>

                <div className="ldcCountChip">
                  <strong>{filteredDocuments.length}</strong>
                  <span>
                    {filteredDocuments.length === 1 ? "Document" : "Documents"}
                  </span>
                </div>
              </div>

              {filteredDocuments.length === 0 ? (
                <div className="ldcEmpty">
                  <div className="ldcEmptyIcon">
                    <FaSearch />
                  </div>
                  <h3>No Matching Documents Found</h3>
                  <p>No document matches "{searchText}".</p>
                  <button
                    type="button"
                    className="ldcRetryBtn"
                    onClick={() => setSearchText("")}
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                <div className="ldcDocumentList">
                  {filteredDocuments.map((item, index) => {
                    const docId = item._id || `${item.title}-${index}`;

                    return (
                      <article className="ldcDocumentCard" key={docId}>
                        <div className="ldcDocumentRow">
                          <div className="ldcDocumentLeft">
                            <div className="ldcDocumentNumber">
                              {String(index + 1).padStart(2, "0")}
                            </div>

                            <div className="ldcDocumentIcon" aria-hidden="true">
                              <FaBookOpen />
                            </div>

                            <div className="ldcDocumentInfo">
                              <span>LEARNING DEVELOPMENT CENTRE</span>
                              <h3>{item.title}</h3>
                            </div>
                          </div>

                          {item.pdfLink && (
                            <div className="ldcDocumentActions">
                              <a
                                href={item.pdfLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ldcViewButton"
                              >
                                <FaExternalLinkAlt />
                                Open PDF
                              </a>

                              <a
                                href={item.pdfLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                download
                                className="ldcDownloadButton"
                                aria-label={`Download ${item.title}`}
                              >
                                <FaDownload />
                                Download
                              </a>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
};

export default LearningDevelopmentCentre;

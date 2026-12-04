import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Spinner } from "react-bootstrap";
import {
  FaBookOpen,
  FaChevronUp,
  FaDownload,
  FaExternalLinkAlt,
  FaEye,
  FaFilePdf,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";

import { getLearningDevelopmentCentres } from "../../services/learningDevelopmentCentreService";

import "./LearningDevelopmentCentre.css";

const LearningDevelopmentCentre = () => {
  const [documents, setDocuments] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [previewId, setPreviewId] = useState(null);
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

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="publicLearningDevelopmentCentre">
      {/* =====================================================
          HERO (90% WIDTH)
      ===================================================== */}

      <section className="ldcHero">
        <div className="ldcHeroContainer text-center">
          <span className="ldcEyebrow">ACADEMICS</span>

          <h1 className="text-center">Learning Development Centre</h1>

          <p className="text-center">
            Access important Learning Development Centre documents, guidelines,
            and academic resources provided by IMSEC.
          </p>

          {documents.length > 0 && (
            <div className="ldcHeroMeta">
              <span>
                <FaFilePdf aria-hidden="true" />
                <strong>{documents.length}</strong>{" "}
                {documents.length === 1 ? "Document" : "Documents"} Published
              </span>
            </div>
          )}
        </div>
      </section>

      <div className="ldcContainer">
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
                    const isPreviewOpen = previewId === docId;

                    return (
                      <article
                        className={`ldcDocumentCard ${
                          isPreviewOpen ? "is-preview-open" : ""
                        }`}
                        key={docId}
                      >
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
                              <button
                                type="button"
                                className={`ldcPreviewButton ${
                                  isPreviewOpen ? "is-open" : ""
                                }`}
                                onClick={() =>
                                  setPreviewId((prev) =>
                                    prev === docId ? null : docId,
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

                        {isPreviewOpen && item.pdfLink && (
                          <div className="ldcPreviewFrame">
                            <iframe
                              src={item.pdfLink}
                              title={item.title || "Learning Development Centre PDF"}
                            />
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default LearningDevelopmentCentre;

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Spinner } from "react-bootstrap";
import {
  FaBook,
  FaChevronUp,
  FaDownload,
  FaExternalLinkAlt,
  FaEye,
  FaFilePdf,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";

import { getStudentHandbooks } from "../../services/studentHandbookService";

import "./StudentHandbook.css";

const StudentHandbook = () => {
  const [handbooks, setHandbooks] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [previewId, setPreviewId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =========================================================
     LOAD HANDBOOKS
  ========================================================= */

  const loadHandbooks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getStudentHandbooks();
      const data = Array.isArray(response?.data) ? response.data : [];

      const sortedData = [...data].sort(
        (a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0),
      );

      setHandbooks(sortedData);
    } catch (err) {
      console.error("Student handbook public loading error:", err);
      setError(
        err?.response?.data?.message || "Unable to load student handbooks.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHandbooks();
  }, [loadHandbooks]);

  const filteredHandbooks = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return handbooks;
    return handbooks.filter((item) =>
      String(item?.title || "")
        .toLowerCase()
        .includes(query),
    );
  }, [handbooks, searchText]);

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="publicStudentHandbookPage">
      {/* =====================================================
          HERO (90% WIDTH)
      ===================================================== */}

      <section className="publicStudentHandbookHero">
        <div className="publicStudentHandbookHeroContainer text-center">
          <span className="publicStudentHandbookEyebrow">ACADEMICS</span>

          <h1 className="text-center">Student Handbook</h1>

          <p className="text-center">
            Access the official student handbook, academic guidelines, and
            campus policies provided by IMSEC.
          </p>

          {handbooks.length > 0 && (
            <div className="publicStudentHandbookHeroMeta">
              <span>
                <FaFilePdf aria-hidden="true" />
                <strong>{handbooks.length}</strong>{" "}
                {handbooks.length === 1 ? "Handbook" : "Handbooks"} Published
              </span>
            </div>
          )}
        </div>
      </section>

      <div className="publicStudentHandbookContainer">
        <section className="publicStudentHandbookSection">
          {/* LOADING */}
          {loading && (
            <div className="publicStudentHandbookLoading">
              <Spinner animation="border" />
              <p>Loading student handbooks...</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="publicStudentHandbookError">
              <FaBook />
              <h3>Unable to Load Handbooks</h3>
              <p>{error}</p>
              <button
                type="button"
                className="publicStudentHandbookRetryBtn"
                onClick={loadHandbooks}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* EMPTY */}
          {!loading && !error && handbooks.length === 0 && (
            <div className="publicStudentHandbookEmpty">
              <div className="publicStudentHandbookEmptyIcon">
                <FaBook />
              </div>

              <h3>No Student Handbook Available</h3>

              <p>The student handbook will be available here when published.</p>
            </div>
          )}

          {/* TOOLBAR & HANDBOOK LIST */}
          {!loading && !error && handbooks.length > 0 && (
            <>
              <div className="publicStudentHandbookToolbar">
                <div className="publicStudentHandbookSearchBox">
                  <FaSearch
                    className="publicStudentHandbookSearchIcon"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search student handbooks by title..."
                    aria-label="Search Student Handbooks"
                  />
                  {searchText && (
                    <button
                      type="button"
                      className="publicStudentHandbookClearBtn"
                      onClick={() => setSearchText("")}
                      aria-label="Clear search"
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>

                <div className="publicStudentHandbookCountChip">
                  <strong>{filteredHandbooks.length}</strong>
                  <span>
                    {filteredHandbooks.length === 1
                      ? "Handbook"
                      : "Handbooks"}
                  </span>
                </div>
              </div>

              {filteredHandbooks.length === 0 ? (
                <div className="publicStudentHandbookEmpty">
                  <div className="publicStudentHandbookEmptyIcon">
                    <FaSearch />
                  </div>
                  <h3>No Matching Handbooks Found</h3>
                  <p>No handbook matches "{searchText}".</p>
                  <button
                    type="button"
                    className="publicStudentHandbookRetryBtn"
                    onClick={() => setSearchText("")}
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                <div className="publicStudentHandbookList">
                  {filteredHandbooks.map((item, index) => {
                    const docId = item._id || `${item.title}-${index}`;
                    const isPreviewOpen = previewId === docId;

                    return (
                      <article
                        className={`publicStudentHandbookCard ${
                          isPreviewOpen ? "is-preview-open" : ""
                        }`}
                        key={docId}
                      >
                        <div className="publicStudentHandbookRow">
                          <div className="publicStudentHandbookLeft">
                            <div className="publicStudentHandbookNumber">
                              {String(index + 1).padStart(2, "0")}
                            </div>

                            <div
                              className="publicStudentHandbookIcon"
                              aria-hidden="true"
                            >
                              <FaBook />
                            </div>

                            <div className="publicStudentHandbookInfo">
                              <span>STUDENT HANDBOOK</span>
                              <h3>{item.title}</h3>
                            </div>
                          </div>

                          {item.pdfLink && (
                            <div className="publicStudentHandbookActions">
                              <button
                                type="button"
                                className={`publicStudentHandbookPreview ${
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
                                className="publicStudentHandbookView"
                              >
                                <FaExternalLinkAlt />
                                Open PDF
                              </a>

                              <a
                                href={item.pdfLink}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                className="publicStudentHandbookDownload"
                                aria-label={`Download ${item.title}`}
                              >
                                <FaDownload />
                                Download
                              </a>
                            </div>
                          )}
                        </div>

                        {isPreviewOpen && item.pdfLink && (
                          <div className="publicStudentHandbookPreviewFrame">
                            <iframe
                              src={item.pdfLink}
                              title={item.title || "Student Handbook PDF"}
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

export default StudentHandbook;

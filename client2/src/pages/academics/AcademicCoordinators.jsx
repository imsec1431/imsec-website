import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Spinner } from "react-bootstrap";
import {
  FaClipboardList,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaUserTie,
} from "react-icons/fa";
import { getPublishedAcademicCoordinators } from "../../services/academicCoordinatorPublicService";

import "./AcademicCoordinators.css";

const AcademicCoordinators = () => {
  const [coordinators, setCoordinators] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [failedImages, setFailedImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCoordinators = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublishedAcademicCoordinators();
      setCoordinators(response?.data?.data || []);
    } catch (err) {
      console.error("Fetch Academic Coordinators Error:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load academic coordinators.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCoordinators();
  }, [fetchCoordinators]);

  const filteredCoordinators = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return coordinators;
    return coordinators.filter((item) => {
      const name = String(item?.name || "").toLowerCase();
      const resp = String(item?.responsibilities || "").toLowerCase();
      return name.includes(query) || resp.includes(query);
    });
  }, [coordinators, searchText]);

  const handleImageError = (id) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  if (loading) {
    return (
      <div className="academic-coordinators-page">
        <div className="academic-coordinators-loading">
          <Spinner animation="border" />
          <p>Loading Academic Coordinators...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="academic-coordinators-page">
        <div className="academic-coordinators-error">
          <Alert variant="danger">{error}</Alert>
          <button
            type="button"
            className="academic-coordinators-retry-btn"
            onClick={fetchCoordinators}
          >
            <FaSyncAlt /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="academic-coordinators-page">
      {/* HERO HEADER */}
      <section className="academic-coordinators-header">
        <div className="academic-coordinators-header-container text-center">
          <span className="academic-coordinators-eyebrow">ACADEMICS</span>

          <h1 className="text-center">Academic Coordinators</h1>

          <p className="text-center">
            Meet our academic coordinators and learn about their academic
            leadership and responsibilities.
          </p>
        </div>
      </section>

      <div className="academic-coordinators-container">
        {coordinators.length === 0 ? (
          <div className="academic-coordinators-empty">
            <div className="academic-coordinators-empty-icon">
              <FaUserTie />
            </div>
            <h2>Academic Coordinators</h2>
            <p>No Academic Coordinators available at the moment.</p>
          </div>
        ) : (
          <>
            {/* SEARCH & COUNT TOOLBAR */}
            <div className="academic-coordinators-toolbar">
              <div className="academic-coordinators-search">
                <FaSearch
                  className="academic-coordinators-search-icon"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search by coordinator name or responsibility..."
                  aria-label="Search Academic Coordinators"
                />
                {searchText && (
                  <button
                    type="button"
                    className="academic-coordinators-clear-btn"
                    onClick={() => setSearchText("")}
                    aria-label="Clear search"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>

              <div className="academic-coordinators-count">
                <strong>{filteredCoordinators.length}</strong>
                <span>
                  {filteredCoordinators.length === 1
                    ? "Coordinator"
                    : "Coordinators"}
                </span>
              </div>
            </div>

            {filteredCoordinators.length === 0 ? (
              <div className="academic-coordinators-empty">
                <div className="academic-coordinators-empty-icon">
                  <FaSearch />
                </div>
                <h3>No Matching Coordinators Found</h3>
                <p>No coordinator matches "{searchText}".</p>
                <button
                  type="button"
                  className="academic-coordinators-reset-btn"
                  onClick={() => setSearchText("")}
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <div className="academic-coordinators-grid">
                {filteredCoordinators.map((coordinator, idx) => {
                  const keyId = coordinator._id || `${coordinator.name}-${idx}`;
                  const showPlaceholder =
                    !coordinator.photo || failedImages[keyId];

                  return (
                    <article className="academic-coordinator-card" key={keyId}>
                      <div className="academic-coordinator-photo">
                        {showPlaceholder ? (
                          <div className="academic-coordinator-photo-fallback">
                            <FaUserTie />
                          </div>
                        ) : (
                          <img
                            src={coordinator.photo}
                            alt={coordinator.name}
                            onError={() => handleImageError(keyId)}
                          />
                        )}
                      </div>

                      <div className="academic-coordinator-content">
                        <div className="academic-coordinator-meta">
                          <span className="academic-coordinator-badge">
                            ACADEMIC COORDINATOR
                          </span>
                          <span className="academic-coordinator-index">
                            #{String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <h2>{coordinator.name}</h2>

                        <div className="academic-coordinator-resp-box">
                          <h4>
                            <FaClipboardList /> Responsibilities
                          </h4>

                          <p>{coordinator.responsibilities}</p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AcademicCoordinators;

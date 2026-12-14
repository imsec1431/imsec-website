import React, { useMemo, useState } from "react";
import {
  FaBriefcase,
  FaBuilding,
  FaExternalLinkAlt,
  FaList,
  FaSearch,
  FaTh,
  FaUserGraduate,
  FaUsers,
} from "react-icons/fa";
import "../CSS/DepartmentAlumni.css";
import DepartmentSubHero from "./DepartmentSubHero";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

/* Images uploaded to our server are stored as "/uploads/..." paths. */
const resolveImage = (src) =>
  src && src.startsWith("/uploads/") ? `${API_BASE_URL}${src}` : src;

/* Only allow http(s) profile links. */
const safeLink = (url) => {
  const value = String(url || "").trim();
  if (!value) return "";
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const parsed = new URL(withScheme);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.href
      : "";
  } catch {
    return "";
  }
};

const AlumniHero = ({ departmentName, shortLabel }) => (
  <DepartmentSubHero
    eyebrow="ALUMNI NETWORK"
    title={departmentName}
    subtitle={`Department of ${shortLabel} at IMS Engineering College, Ghaziabad`}
  />
);

export default function DepartmentAlumniView({
  departmentName,
  shortLabel,
  loading,
  error,
  alumni = [],
}) {
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("grid");

  const filteredAlumni = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return alumni;
    return alumni.filter(
      (item) =>
        item.name?.toLowerCase().includes(q) ||
        item.company?.toLowerCase().includes(q) ||
        item.course?.toLowerCase().includes(q) ||
        item.designation?.toLowerCase().includes(q) ||
        item.role?.toLowerCase().includes(q),
    );
  }, [alumni, search]);

  if (loading) {
    return (
      <div className="csdAlumPage">
        <AlumniHero departmentName={departmentName} shortLabel={shortLabel} />
        <div className="csdAlumStateBox">Loading Alumni...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="csdAlumPage">
        <AlumniHero departmentName={departmentName} shortLabel={shortLabel} />
        <div className="csdAlumStateBox is-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="csdAlumPage">
      <AlumniHero departmentName={departmentName} shortLabel={shortLabel} />

      <div className="csdAlumIntroBar">
        <span className="csdAlumIntroIcon" aria-hidden="true">
          <FaUsers />
        </span>
        <div>
          <h2>Our Alumni</h2>
          <p>
            Proud alumni of {shortLabel} making an impact in top organizations
            across the globe.
          </p>
        </div>
      </div>

      <div className="csdAlumToolbar">
        <div className="csdAlumSearchBox">
          <FaSearch aria-hidden="true" />
          <input
            type="text"
            placeholder="Search alumni by name, company or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search Alumni"
          />
        </div>

        <div className="csdAlumToolbarRight">
          <div className="csdAlumViewToggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`csdAlumViewItem ${viewMode === "grid" ? "is-active" : ""}`}
              onClick={() => setViewMode("grid")}
              aria-label="Grid View"
            >
              <FaTh aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`csdAlumViewItem ${viewMode === "list" ? "is-active" : ""}`}
              onClick={() => setViewMode("list")}
              aria-label="List View"
            >
              <FaList aria-hidden="true" />
            </button>
          </div>
          <span className="csdAlumTotalMark">
            Total Alumni: {filteredAlumni.length}
          </span>
        </div>
      </div>

      {filteredAlumni.length > 0 ? (
        <div
          className={`csdAlumCards ${viewMode === "list" ? "is-list" : "is-grid"}`}
        >
          {filteredAlumni.map((item, idx) => {
            const roleText = item.designation || item.role || "";
            const profileLink = safeLink(item.profileUrl);
            const logo = resolveImage(item.companyLogo);

            const content = (
              <>
                <div className="csdAlumPhoto">
                  {item.image ? (
                    <img
                      src={resolveImage(item.image)}
                      alt={item.name || "Alumni"}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <FaUserGraduate className="csdAlumPhotoFallback" aria-hidden="true" />
                  )}
                </div>

                <div className="csdAlumBody">
                  <div className="csdAlumTopRow">
                    <div className="csdAlumNameBox">
                      <h3 className="csdAlumName">{item.name || "Alumni"}</h3>
                      {item.course && (
                        <div className="csdAlumCourse">{item.course}</div>
                      )}
                    </div>
                    {logo && (
                      <img
                        className="csdAlumLogo"
                        src={logo}
                        alt={item.company ? `${item.company} logo` : "Company logo"}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                  </div>

                  {roleText && (
                    <div className="csdAlumMetaRow">
                      <FaBriefcase aria-hidden="true" />
                      <span>{roleText}</span>
                    </div>
                  )}
                  {item.company && (
                    <div className="csdAlumMetaRow">
                      <FaBuilding aria-hidden="true" />
                      <span>{item.company}</span>
                    </div>
                  )}
                </div>

                {profileLink && (
                  <FaExternalLinkAlt className="csdAlumOpenIcon" aria-hidden="true" />
                )}
              </>
            );

            return profileLink ? (
              <a
                className="csdAlumCard is-link"
                key={item._id || idx}
                href={profileLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View profile of ${item.name || "alumni"}`}
              >
                {content}
              </a>
            ) : (
              <article className="csdAlumCard" key={item._id || idx}>
                {content}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="csdAlumStateBox">
          <h3>Alumni Information Coming Soon</h3>
          <p>
            No alumni profiles match your search or records will be updated soon.
          </p>
        </div>
      )}
    </div>
  );
}

import React, { useMemo, useState } from "react";
import {
  FaBriefcase,
  FaBuilding,
  FaExternalLinkAlt,
  FaGraduationCap,
  FaList,
  FaSearch,
  FaTh,
  FaUserGraduate,
  FaUsers,
} from "react-icons/fa";
import csdCampusBanner from "../CSD/csd-campus-banner.jpg";
import "../CSS/DepartmentAlumni.css";

const AlumniHero = ({ departmentName, shortLabel }) => (
  <section className="csdAlumHero">
    <div className="csdAlumHeroMedia">
      <img
        src={csdCampusBanner}
        alt="IMS Engineering College Campus"
        className="csdAlumHeroImg"
      />
    </div>
    <div className="csdAlumHeroSlash" aria-hidden="true" />
    <div className="csdAlumHeroPanel">
      <div className="csdAlumHeroText">
        <h1>{departmentName}</h1>
        <p>Department of {shortLabel} at IMS Engineering College, Ghaziabad</p>
      </div>
    </div>
  </section>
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
            return (
              <article className="csdAlumCard" key={item._id || idx}>
                <div className="csdAlumPhoto">
                  {item.image ? (
                    <img
                      src={item.image}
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
                  <h3 className="csdAlumName">{item.name || "Alumni"}</h3>
                  {item.course && (
                    <div className="csdAlumCourse">
                      <FaGraduationCap style={{ marginRight: 5 }} aria-hidden="true" />
                      {item.course}
                    </div>
                  )}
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

                <FaExternalLinkAlt className="csdAlumOpenIcon" aria-hidden="true" />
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

import React, { useState } from "react";
import {
  FaArrowRight,
  FaBell,
  FaBookOpen,
  FaBullhorn,
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaClipboardCheck,
  FaDownload,
  FaFileAlt,
  FaGoogleDrive,
  FaLayerGroup,
  FaLink,
  FaUsers,
} from "react-icons/fa";
import csdCampusBanner from "../CSD/csd-campus-banner.jpg";
import "../CSS/StudentCorner.css";

const formatDate = (date) => {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const StudentCornerHero = () => (
  <section className="csdScHero">
    <div className="csdScHeroMedia">
      <img
        src={csdCampusBanner}
        alt="IMS Engineering College Campus"
        className="csdScHeroImg"
      />
    </div>
    <div className="csdScHeroSlash" aria-hidden="true" />
    <div className="csdScHeroPanel">
      <div className="csdScHeroText">
        <h1 className="csdScHeroTitle">Student Corner</h1>
        <p className="csdScHeroSubtitle">
          Your one-stop section for timetable, notices and important academic
          updates.
        </p>
        <div className="csdScHeroRule" aria-hidden="true" />
      </div>
    </div>
  </section>
);

export default function DepartmentStudentCornerView({
  loading,
  error,
  notices = [],
  timeTables = [],
  syllabus = [],
  currentNoticePage = 1,
  totalNoticePages = 1,
  onNoticePageChange,
  currentNotices = [],
}) {
  const [activeView, setActiveView] = useState("overview");

  if (loading) {
    return (
      <div className="csdScPage">
        <StudentCornerHero />
        <div className="csdScStateBox">Loading Student Corner...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="csdScPage">
        <StudentCornerHero />
        <div className="csdScStateBox is-error">{error}</div>
      </div>
    );
  }

  const quickLinks = [
    {
      label: "Academic Calendar",
      icon: FaCalendarAlt,
      href: "/Academics/AcademicCalendar",
    },
    {
      label: "Syllabus",
      icon: FaBookOpen,
      onClick: () => setActiveView("syllabus"),
    },
    {
      label: "Examination",
      icon: FaClipboardCheck,
      href: "/Academics/circular-notices",
    },
    {
      label: "Result",
      icon: FaBell,
      href: "/Academics/student-handbook",
    },
    {
      label: "Guidelines",
      icon: FaLayerGroup,
      href: "/Academics/RulesRegulations",
    },
    {
      label: "Student Clubs",
      icon: FaUsers,
      href: "/StudentWelfare/StudentClubs",
    },
  ];

  const renderTimetableCard = (rows, showViewAll) => (
    <section className="csdScCard">
      <div className="csdScCardHead">
        <div className="csdScCardHeadLeft">
          <FaCalendarAlt aria-hidden="true" />
          <h2>Timetable</h2>
        </div>
        {showViewAll ? (
          <button
            type="button"
            className="csdScViewAll"
            onClick={() => setActiveView("timetable")}
          >
            <span>View All</span>
            <FaArrowRight aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            className="csdScViewAll"
            onClick={() => setActiveView("overview")}
          >
            <FaChevronLeft aria-hidden="true" />
            <span>Back</span>
          </button>
        )}
      </div>

      <div className="csdScTableWrap">
        <table className="csdScTable">
          <thead>
            <tr>
              <th>Semester</th>
              <th>Title</th>
              <th>Subtitle</th>
              <th>Google Drive Link</th>
            </tr>
          </thead>
          <tbody>
            {rows.length > 0 ? (
              rows.map((table, idx) => (
                <tr key={table._id || idx}>
                  <td>
                    <span className="csdScSemMark">
                      {table.semester || idx + 1}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700, color: "#002147" }}>
                    {table.title}
                  </td>
                  <td>{table.subtitle || "Academic Schedule"}</td>
                  <td>
                    {table.driveLink ? (
                      <a
                        href={table.driveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="csdScDriveLink"
                      >
                        <FaGoogleDrive aria-hidden="true" />
                        <span>Open in Drive</span>
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="csdScEmptyCell">
                  No timetable records available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  const renderNoticesCard = (rows, showViewAll) => (
    <section className="csdScCard">
      <div className="csdScCardHead">
        <div className="csdScCardHeadLeft">
          <FaBullhorn aria-hidden="true" />
          <h2>Notices</h2>
        </div>
        {showViewAll ? (
          <button
            type="button"
            className="csdScViewAll"
            onClick={() => setActiveView("notices")}
          >
            <span>View All</span>
            <FaArrowRight aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            className="csdScViewAll"
            onClick={() => setActiveView("overview")}
          >
            <FaChevronLeft aria-hidden="true" />
            <span>Back</span>
          </button>
        )}
      </div>

      {rows.length > 0 ? (
        <div className="csdScNoticeList">
          {rows.map((notice, idx) => (
            <div className="csdScNoticeRow" key={notice._id || idx}>
              <div className="csdScNoticeLeft">
                <span className="csdScNoticeDocIcon" aria-hidden="true">
                  <FaFileAlt />
                </span>
                <div>
                  <div className="csdScNoticeTitle">
                    {notice.title}
                    {idx < 2 && showViewAll && (
                      <span className="csdScNewMark">New</span>
                    )}
                  </div>
                  {notice.date && (
                    <div className="csdScNoticeDate">
                      <FaCalendarAlt aria-hidden="true" />
                      <span>{formatDate(notice.date)}</span>
                    </div>
                  )}
                </div>
              </div>

              {notice.driveLink && (
                <a
                  href={notice.driveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="csdScDownloadBox"
                  title="Open / Download Notice"
                  aria-label={`Open ${notice.title}`}
                >
                  <FaDownload aria-hidden="true" />
                </a>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="csdScEmptyCell">No notices available.</div>
      )}

      {!showViewAll && totalNoticePages > 1 && onNoticePageChange && (
        <div className="csdScPagination">
          <button
            type="button"
            className="csdScPageAction"
            disabled={currentNoticePage === 1}
            onClick={() => onNoticePageChange(currentNoticePage - 1)}
          >
            <FaChevronLeft aria-hidden="true" />
            <span>Previous</span>
          </button>
          <span style={{ fontSize: "0.84rem", fontWeight: 600 }}>
            Page {currentNoticePage} of {totalNoticePages}
          </span>
          <button
            type="button"
            className="csdScPageAction"
            disabled={currentNoticePage === totalNoticePages}
            onClick={() => onNoticePageChange(currentNoticePage + 1)}
          >
            <span>Next</span>
            <FaChevronRight aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );

  const renderSyllabusCard = () => (
    <section className="csdScCard" style={{ marginBottom: 20 }}>
      <div className="csdScCardHead">
        <div className="csdScCardHeadLeft">
          <FaBookOpen aria-hidden="true" />
          <h2>Department Syllabus</h2>
        </div>
        <button
          type="button"
          className="csdScViewAll"
          onClick={() => setActiveView("overview")}
        >
          <FaChevronLeft aria-hidden="true" />
          <span>Back</span>
        </button>
      </div>

      <div className="csdScTableWrap">
        <table className="csdScTable">
          <thead>
            <tr>
              <th>Semester</th>
              <th>Title</th>
              <th>Description</th>
              <th>Document</th>
            </tr>
          </thead>
          <tbody>
            {syllabus.length > 0 ? (
              syllabus.map((item, idx) => (
                <tr key={item._id || idx}>
                  <td>
                    <span className="csdScSemMark">
                      {item.semester || idx + 1}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700, color: "#002147" }}>
                    {item.title}
                  </td>
                  <td>{item.description || "-"}</td>
                  <td>
                    {item.driveLink ? (
                      <a
                        href={item.driveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="csdScDriveLink"
                      >
                        <FaGoogleDrive aria-hidden="true" />
                        <span>Open in Drive</span>
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="csdScEmptyCell">
                  No syllabus documents available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <div className="csdScPage">
      <StudentCornerHero />

      {activeView === "overview" && (
        <div className="csdScBentoGrid">
          {renderTimetableCard(timeTables.slice(0, 4), true)}
          {renderNoticesCard(notices.slice(0, 4), true)}
        </div>
      )}

      {activeView === "timetable" && renderTimetableCard(timeTables, false)}
      {activeView === "notices" && renderNoticesCard(currentNotices, false)}
      {activeView === "syllabus" && renderSyllabusCard()}

      <div className="csdScQuickBar">
        <div className="csdScQuickTitle">
          <span className="csdScQuickTitleIcon" aria-hidden="true">
            <FaLink />
          </span>
          <span>Quick Links</span>
        </div>

        <div className="csdScQuickGrid">
          {quickLinks.map((item) => {
            const IconComp = item.icon;
            if (item.onClick) {
              return (
                <button
                  key={item.label}
                  type="button"
                  className="csdScQuickCard"
                  onClick={item.onClick}
                >
                  <IconComp aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            }
            return (
              <a key={item.label} href={item.href} className="csdScQuickCard">
                <IconComp aria-hidden="true" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}

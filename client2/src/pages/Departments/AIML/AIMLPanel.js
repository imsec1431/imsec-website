import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import "../CSS/McaPanel.css";

import DeptOverview from "./AIMLOverview";
import Faculty from "./Faculty";
import DepartmentEvents from "./DepartmentEvents";
import AcademicResults from "./AcademicResults";
import DepartmentAchievements from "./DepartmentAchievements";
import DepartmentPlacement from "./DepartmentPlacement";
import Infrastructure from "./Infrastructure";
import StudentCorner from "./StudentCorner";
import DepartmentResearch from "./DepartmentResearch";
import DepartmentAlumni from "./DepartmentAlumni";
import DepartmentVisionMission from "../shared/DepartmentVisionMission";
import DepartmentHodMessage from "../shared/DepartmentHodMessage";
import DepartmentPeosPsos from "../shared/DepartmentPeosPsos";
import DepartmentTeachingLearning from "../shared/DepartmentTeachingLearning";
import DepartmentSyllabus from "../shared/DepartmentSyllabus";
import DepartmentLabsCoe from "../shared/DepartmentLabsCoe";
import DepartmentLibraryTab from "../shared/DepartmentLibraryTab";
import DepartmentMOUsTab from "../shared/DepartmentMOUsTab";
import DepartmentNewsletterTab from "../shared/DepartmentNewsletterTab";
import DepartmentContactTab from "../shared/DepartmentContactTab";

import {
  FaInfoCircle,
  FaBullseye,
  FaUserGraduate,
  FaUserTie,
  FaChalkboardTeacher,
  FaLightbulb,
  FaBookOpen,
  FaAward,
  FaFlask,
  FaBriefcase,
  FaGraduationCap,
  FaLaptopCode,
  FaCalendarAlt,
  FaBuilding,
  FaUsers,
  FaUserFriends,
  FaBook,
  FaHandshake,
  FaNewspaper,
  FaPhoneAlt,
  FaChevronRight,
} from "react-icons/fa";

const DEPARTMENT_SLUG = "computer-science-and-engineering-ai-and-ml";
const DEPARTMENT_NAME = "Computer Science & Engineering (AI & ML)";
const COURSE_CATEGORY = "UG";

// Single source of truth for the tabs - add/remove/reorder tabs here only.
const TABS = [
  { key: "profile", label: "About Us", icon: FaInfoCircle },
  { key: "VisionMission", label: "Vision & Mission", icon: FaBullseye },
  { key: "PEOsPSOs", label: "PEOs & PSOs", icon: FaUserGraduate },
  { key: "HODMessage", label: "HoD Desk", icon: FaUserTie },
  { key: "faculty", label: "Faculty & Staff", icon: FaChalkboardTeacher },
  {
    key: "InnovativeTeachinfLearning",
    label: "Innovative Teaching & Learning",
    icon: FaLightbulb,
  },
  { key: "Syllabus", label: "Syllabus", icon: FaBookOpen },
  { key: "DepartmentAchievements", label: "Achievements", icon: FaAward },
  { key: "Research", label: "Research", icon: FaFlask },
  { key: "DepartmentPlacement", label: "Placement", icon: FaBriefcase },
  { key: "AcademicResults", label: "Result", icon: FaGraduationCap },
  { key: "LaBsCOE", label: "Labs & COEs", icon: FaLaptopCode },
  { key: "DepartmentEvents", label: "Department Events", icon: FaCalendarAlt },
  { key: "Infrastructure", label: "Infrastructure", icon: FaBuilding },
  { key: "StudentCorner", label: "Student Corner", icon: FaUsers },
  { key: "Alumni", label: "Alumni", icon: FaUserFriends },
  { key: "Department Library", label: "Library", icon: FaBook },
  { key: "MOUs ", label: "MOUs", icon: FaHandshake },
  { key: "NewsLetter", label: "Newsletter", icon: FaNewspaper },
  { key: "ContactUs", label: "Contact Us", icon: FaPhoneAlt },
];

const AIMLPanel = () => {
  const [show, setShow] = useState("profile");

  const changePage = (page) => {
    setShow(page);
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  };

  return (
    <div className="mcaPanel">
      <div className="tabBarWrapper">
        <nav className="tabBar">
          <div className="mcaPanelHeader">
            <h2>AIML</h2>
          </div>
          {TABS.map(({ key, label, icon: Icon }) => (
            <React.Fragment key={key}>
              {key === "InnovativeTeachinfLearning" && (
                <div className="tabGroupHeading">
                  <FaBookOpen className="tabGroupIcon" aria-hidden="true" />
                  <span className="tabGroupTitle">Academics</span>
                  <FaChevronRight className="tabGroupArrow" aria-hidden="true" />
                </div>
              )}
              <button
                type="button"
                className={`tabItem ${show === key ? "active" : ""}`}
                onClick={() => changePage(key)}
              >
                <Icon className="tabIcon" />
                <span className="tabLabel">{label}</span>
              </button>
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Optional nested routes (kept from original sidebar version) */}
      <Outlet />

      {/* Main Content Area */}
      <main className="contentPanel">
        {show === "profile" && <DeptOverview />}
        {show === "VisionMission" && <DepartmentVisionMission slug={DEPARTMENT_SLUG} departmentName={DEPARTMENT_NAME} />}
        {show === "PEOsPSOs" && (
          <DepartmentPeosPsos
            slug={DEPARTMENT_SLUG}
            departmentName={DEPARTMENT_NAME}
          />
        )}
        {show === "HODMessage" && <DepartmentHodMessage slug={DEPARTMENT_SLUG} departmentName={DEPARTMENT_NAME} />}
        {show === "faculty" && <Faculty />}
        {show === "InnovativeTeachinfLearning" && (
          <DepartmentTeachingLearning departmentName={DEPARTMENT_NAME} />
        )}
        {show === "Syllabus" && (
          <DepartmentSyllabus
            slug={DEPARTMENT_SLUG}
            departmentName={DEPARTMENT_NAME}
            courseCategory={COURSE_CATEGORY}
          />
        )}
        {show === "DepartmentAchievements" && <DepartmentAchievements />}
        {show === "Research" && <DepartmentResearch />}
        {show === "DepartmentPlacement" && <DepartmentPlacement />}
        {show === "AcademicResults" && <AcademicResults />}
        {show === "LaBsCOE" && (
          <DepartmentLabsCoe
            slug={DEPARTMENT_SLUG}
            departmentName={DEPARTMENT_NAME}
          />
        )}
        {show === "DepartmentEvents" && <DepartmentEvents />}
        {show === "Infrastructure" && <Infrastructure />}
        {show === "StudentCorner" && <StudentCorner />}
        {show === "Alumni" && <DepartmentAlumni />}
        {show === "Department Library" && (
          <DepartmentLibraryTab departmentName={DEPARTMENT_NAME} />
        )}
        {show === "MOUs " && (
          <DepartmentMOUsTab departmentName={DEPARTMENT_NAME} />
        )}
        {show === "NewsLetter" && (
          <DepartmentNewsletterTab departmentName={DEPARTMENT_NAME} />
        )}
        {show === "ContactUs" && (
          <DepartmentContactTab
            slug={DEPARTMENT_SLUG}
            departmentName={DEPARTMENT_NAME}
          />
        )}
      </main>
    </div>
  );
};

export default AIMLPanel;

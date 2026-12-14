import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import "../CSS/McaPanel.css";

import DeptOverview from "./BTOverview";
import Faculty from "./Faculty";
import DepartmentEvents from "./DepartmentEvents";
import AcademicResults from "./AcademicResults";
import DepartmentAchievements from "./DepartmentAchievements";
import DepartmentPlacement from "./DepartmentPlacement";
import Infrastructure from "./Infrastructure";
import StudentCorner from "./StudentCorner";
import DepartmentResearch from "./DepartmentResearch";
import DepartmentAlumni from "./DepartmentAlumni";
import VisionMission from "./VisionMission";
import HodMessage from "./HodMessage";
import DepartmentSidebar from "../shared/DepartmentSidebar";
import DepartmentPeosPsos from "../shared/DepartmentPeosPsos";
import DepartmentTeachingLearning from "../shared/DepartmentTeachingLearning";
import DepartmentSyllabus from "../shared/DepartmentSyllabus";
import DepartmentLabsCoe from "../shared/DepartmentLabsCoe";
import DepartmentLibraryTab from "../shared/DepartmentLibraryTab";
import DepartmentMOUsTab from "../shared/DepartmentMOUsTab";
import DepartmentNewsletterTab from "../shared/DepartmentNewsletterTab";
import DepartmentContactTab from "../shared/DepartmentContactTab";

const DEPARTMENT_SLUG = "computer-science-and-design";
const DEPARTMENT_NAME = "Computer Science & Design";
const COURSE_CATEGORY = "UG";

const CSDPanel = () => {
  const [show, setShow] = useState("profile");

  const changePage = (page) => {
    setShow(page);
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  };

  return (
    <div className="mcaPanel">
      <DepartmentSidebar activeKey={show} onSelect={changePage} />

      <Outlet />

      <main className="contentPanel">
        {show === "profile" && <DeptOverview />}
        {show === "VisionMission" && <VisionMission />}
        {show === "PEOsPSOs" && (
          <DepartmentPeosPsos
            slug={DEPARTMENT_SLUG}
            departmentName={DEPARTMENT_NAME}
          />
        )}
        {show === "HODMessage" && <HodMessage />}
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
        {show.startsWith("Research:") && (
          <DepartmentResearch key={show} section={show.split(":")[1]} />
        )}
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
          <DepartmentLibraryTab slug={DEPARTMENT_SLUG} departmentName={DEPARTMENT_NAME} />
        )}
        {show === "MOUs " && (
          <DepartmentMOUsTab slug={DEPARTMENT_SLUG} departmentName={DEPARTMENT_NAME} />
        )}
        {show === "NewsLetter" && (
          <DepartmentNewsletterTab slug={DEPARTMENT_SLUG} departmentName={DEPARTMENT_NAME} />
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

export default CSDPanel;

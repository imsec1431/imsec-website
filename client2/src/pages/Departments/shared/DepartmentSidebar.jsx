import React, { useState } from "react";
import {
  FaAward,
  FaBook,
  FaBookOpen,
  FaBriefcase,
  FaBuilding,
  FaBullseye,
  FaCalendarAlt,
  FaChalkboardTeacher,
  FaChevronRight,
  FaClipboardList,
  FaDesktop,
  FaEnvelope,
  FaFileAlt,
  FaFlask,
  FaGraduationCap,
  FaHandshake,
  FaHome,
  FaInfoCircle,
  FaLightbulb,
  FaPhoneAlt,
  FaStar,
  FaTrophy,
  FaUserFriends,
  FaUserGraduate,
  FaUserTie,
  FaUsers,
} from "react-icons/fa";
import { trackEvent } from "../../../analytics/tracker";

const SIDEBAR_GROUPS = [
  {
    id: "about",
    title: "About Us",
    icon: FaHome,
    isPrimary: true,
    items: [
      { key: "profile", label: "About Department", icon: FaBullseye },
      { key: "VisionMission", label: "Vision & Mission", icon: FaGraduationCap },
      { key: "PEOsPSOs", label: "OBE", icon: FaUserGraduate },
      { key: "HODMessage", label: "HoD's Desk", icon: FaUserTie },
      { key: "faculty", label: "Faculty & Staff", icon: FaChalkboardTeacher },
    ],
  },
  {
    id: "academics",
    title: "Academics",
    icon: FaBookOpen,
    items: [
      {
        key: "InnovativeTeachinfLearning",
        label: "Innovative Teaching & Learning",
        icon: FaLightbulb,
      },
      { key: "Syllabus", label: "Syllabus", icon: FaClipboardList },
      { key: "AcademicResults", label: "Result", icon: FaAward },
    ],
  },
  {
    id: "research",
    title: "Research",
    icon: FaFlask,
    items: [
      { key: "Research:about", label: "About", icon: FaInfoCircle },
      { key: "Research:policy", label: "Research Policy", icon: FaFileAlt },
      { key: "Research:journals", label: "Journals", icon: FaBook },
      { key: "Research:conferences", label: "Conference Papers", icon: FaUsers },
      { key: "Research:books", label: "Books / Chapters", icon: FaBookOpen },
      { key: "Research:patents", label: "Patents", icon: FaLightbulb },
      { key: "Research:fdps", label: "FDPs", icon: FaChalkboardTeacher },
    ],
  },
  {
    id: "activities",
    title: "Student Activities",
    icon: FaStar,
    items: [
      { key: "DepartmentEvents", label: "Department Events", icon: FaCalendarAlt },
      {
        key: "DepartmentAchievements",
        label: "Achievements & Awards",
        icon: FaTrophy,
      },
      { key: "StudentCorner", label: "Student Corner", icon: FaUsers },
      { key: "NewsLetter", label: "Newsletter", icon: FaEnvelope },
    ],
  },
  {
    id: "placements",
    title: "Placements & Alumni",
    icon: FaBriefcase,
    items: [
      { key: "DepartmentPlacement", label: "Placement", icon: FaBriefcase },
      { key: "Alumni", label: "Alumni", icon: FaUserFriends },
    ],
  },
  {
    id: "facilities",
    title: "Department Facilities",
    icon: FaBuilding,
    items: [
      { key: "LaBsCOE", label: "Labs & COEs", icon: FaDesktop },
      // Temporarily hidden: Infrastructure tab
      // { key: "Infrastructure", label: "Infrastructure", icon: FaBuilding },
      { key: "Department Library", label: "Library", icon: FaBook },
    ],
  },
  {
    id: "other",
    title: "Other Information",
    icon: FaHandshake,
    items: [
      { key: "MOUs ", label: "MOUs", icon: FaHandshake },
      { key: "ContactUs", label: "Contact Us", icon: FaPhoneAlt },
    ],
  },
];

export default function DepartmentSidebar({ activeKey, onSelect }) {
  const [collapsed, setCollapsed] = useState({});
  const toggleGroup = (id) =>
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="tabBarWrapper">
      <nav className="tabBar" aria-label="Department Navigation" data-analytics-ignore>
        {SIDEBAR_GROUPS.map((group) => {
          const GroupIcon = group.icon;
          const isOpen = !collapsed[group.id];
          return (
            <React.Fragment key={group.id}>
              <button
                type="button"
                className={`tabGroupBar ${isOpen ? "open" : ""}`}
                onClick={() => toggleGroup(group.id)}
                aria-expanded={isOpen}
              >
                <GroupIcon className="tabGroupIcon" aria-hidden="true" />
                <span className="tabGroupTitle">{group.title}</span>
                <FaChevronRight
                  className="tabGroupArrow"
                  aria-hidden="true"
                />
              </button>

              {isOpen && group.items.map(({ key, label, icon: ItemIcon }) => (
                <button
                  key={key}
                  type="button"
                  className={`tabItem ${activeKey === key ? "active" : ""}`}
                  onClick={() => {
                    trackEvent("department_tab", label);
                    onSelect(key);
                  }}
                >
                  <ItemIcon className="tabIcon" aria-hidden="true" />
                  <span className="tabLabel">{label}</span>
                </button>
              ))}
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );
}

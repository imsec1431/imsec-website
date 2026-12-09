import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaChevronRight, FaTimes } from "react-icons/fa";
import "./ImportantLinksWidget.css";

const IMPORTANT_LINKS = [
  { label: "Apply Now", to: "/Admissions/ApplyforAdmission" },
  { label: "Admissions Process", to: "/Admissions/AdmissionsProcess" },
  { label: "UPTAC Counselling", to: "/Admission/UPTACCounselling" },
  { label: "Fee Structure", to: "/Admissions/FeeStructure" },
  { label: "Courses Offered", to: "/Academics/courses" },
  { label: "Events @ IMSEC", to: "/Life@IMSEC/Events" },
  { label: "Announcements", to: "/Announcements" },
  { label: "Circulars & Notices", to: "/Academics/circular-notices" },
  { label: "Placement Records", to: "/Placements/PlacementsRecords" },
  { label: "Mandatory Disclosure", to: "/mandatory-disclosure" },
  { label: "Contact Us", to: "/about/ContactUs" },
];

/**
 * Fixed left-edge "Important Links" vertical tab with slide-out drawer on public routes.
 */
const ImportantLinksWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <>
      {isOpen && (
        <div
          className="imp-links-backdrop"
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`imp-links-dock ${isOpen ? "is-open" : ""}`}
        aria-label="Important Links"
      >
        <div
          id="important-links-drawer"
          className="imp-links-drawer"
          aria-hidden={!isOpen}
        >
          <div className="imp-links-header">
            <span className="imp-links-title">Important Links</span>
            <button
              type="button"
              className="imp-links-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close Important Links"
            >
              <FaTimes />
            </button>
          </div>

          <nav className="imp-links-list" aria-label="IMSEC Quick Links">
            {IMPORTANT_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="imp-links-item"
                tabIndex={isOpen ? 0 : -1}
                onClick={() => setIsOpen(false)}
              >
                <span className="imp-links-item-text">{item.label}</span>
                <FaChevronRight
                  className="imp-links-item-arrow"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </nav>
        </div>

        <button
          type="button"
          className="imp-links-tab"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls="important-links-drawer"
          aria-label={isOpen ? "Close Important Links" : "Open Important Links"}
        >
          <FaChevronRight className="imp-links-tab-arrow" aria-hidden="true" />
          <span className="imp-links-tab-text">Important Links</span>
        </button>
      </aside>
    </>
  );
};

export default ImportantLinksWidget;

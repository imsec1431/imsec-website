import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaChevronLeft,
  FaChevronRight,
  FaEnvelope,
  FaPhoneAlt,
  FaTimes,
  FaWhatsapp,
} from "react-icons/fa";
import "./EnquireNowWidget.css";

const ENQUIRY_LINKS = [
  { label: "Apply for Admission", to: "/Admissions/ApplyforAdmission" },
  { label: "Admissions Process", to: "/Admissions/AdmissionsProcess" },
  { label: "UPTAC Counselling", to: "/Admission/UPTACCounselling" },
  { label: "Fee Structure", to: "/Admissions/FeeStructure" },
  { label: "Admissions FAQ", to: "/Admissions/FAQ" },
];

/**
 * Fixed right-edge "Enquire Now" vertical tab opposite ImportantLinksWidget on public routes.
 */
const EnquireNowWidget = () => {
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
          className="enq-backdrop"
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`enq-dock ${isOpen ? "is-open" : ""}`}
        aria-label="Admission Enquiry"
      >
        <button
          type="button"
          className="enq-tab"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls="enquire-now-drawer"
          aria-label={isOpen ? "Close Enquire Now" : "Open Enquire Now"}
        >
          <FaChevronLeft className="enq-tab-arrow" aria-hidden="true" />
          <span className="enq-tab-text">Enquire Now</span>
        </button>

        <div
          id="enquire-now-drawer"
          className="enq-drawer"
          aria-hidden={!isOpen}
        >
          <div className="enq-header">
            <span className="enq-title">Admission Enquiry</span>
            <button
              type="button"
              className="enq-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close Enquiry Panel"
            >
              <FaTimes />
            </button>
          </div>

          <div className="enq-body">
            <Link
              to="/Admissions/ApplyforAdmission"
              className="enq-primary-cta"
              tabIndex={isOpen ? 0 : -1}
              onClick={() => setIsOpen(false)}
            >
              <span>Fill Admission Form</span>
              <FaChevronRight aria-hidden="true" />
            </Link>

            <div className="enq-contact-box">
              <a
                href="tel:01204940000"
                className="enq-contact-row"
                tabIndex={isOpen ? 0 : -1}
              >
                <FaPhoneAlt className="enq-contact-icon" aria-hidden="true" />
                <span>0120-4940000</span>
              </a>

              <a
                href="https://wa.me/919821396582?text=Hello%20IMSEC%2C%20I%20would%20like%20to%20enquire%20about%20admissions."
                target="_blank"
                rel="noopener noreferrer"
                className="enq-contact-row is-whatsapp"
                tabIndex={isOpen ? 0 : -1}
              >
                <FaWhatsapp className="enq-contact-icon" aria-hidden="true" />
                <span>+91 98213 96582</span>
              </a>

              <a
                href="mailto:imsec@imsec.ac.in"
                className="enq-contact-row"
                tabIndex={isOpen ? 0 : -1}
              >
                <FaEnvelope className="enq-contact-icon" aria-hidden="true" />
                <span>imsec@imsec.ac.in</span>
              </a>
            </div>

            <nav className="enq-links-list" aria-label="Admission Quick Links">
              {ENQUIRY_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="enq-link-item"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={() => setIsOpen(false)}
                >
                  <span>{item.label}</span>
                  <FaChevronRight
                    className="enq-link-arrow"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </aside>
    </>
  );
};

export default EnquireNowWidget;

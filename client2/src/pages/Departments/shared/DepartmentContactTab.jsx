import React, { useEffect, useState } from "react";
import {
  FaArrowRight,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaUserTie,
} from "react-icons/fa";
import DepartmentSubHero from "./DepartmentSubHero";
import "../CSS/DepartmentSubSections.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api`;

export default function DepartmentContactTab({ slug, departmentName }) {
  const [overview, setOverview] = useState(null);
  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadContact = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${API_URL}/department-overview/slug/${encodeURIComponent(slug)}`,
        );
        const result = await response.json();
        if (response.ok && result?.data) {
          setOverview(result.data);
          setDepartment(result.department || result.data.departmentId || null);
        }
      } catch (err) {
        console.error("Department Contact Error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadContact();
  }, [slug]);

  const displayName = department?.name || departmentName || "Department";
  const hod = overview?.headOfDepartment || null;

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="GET IN TOUCH"
        title={`Contact ${displayName}`}
        subtitle="Connect with our department office, Head of Department, and admissions helpdesk."
      />

      {loading ? (
        <div className="csdSubStateBox">
          <div className="csdSubSpinner" />
          <p>Loading contact details...</p>
        </div>
      ) : (
        <section className="csdSubCard">
          <div className="csdSubHead">
            <div className="csdSubHeadLeft">
              <span className="csdSubIconBox" aria-hidden="true">
                <FaPhoneAlt />
              </span>
              <h2 className="csdSubHeading">Department &amp; Campus Contact</h2>
            </div>
            <a href="/about/ContactUs" className="csdSubActionLink is-gold">
              <span>Inquiry Form</span>
              <FaArrowRight aria-hidden="true" />
            </a>
          </div>

          <div className="csdSubItemsGrid">
            <div className="csdSubItemBox">
              <span className="csdSubItemNum" aria-hidden="true">
                <FaMapMarkerAlt />
              </span>
              <p className="csdSubItemText">
                <strong>Campus Address:</strong> NH-09 (formerly NH-24), Adhyatmik
                Nagar, Ghaziabad - 201015, Uttar Pradesh, India
              </p>
            </div>

            <div className="csdSubItemBox">
              <span className="csdSubItemNum" aria-hidden="true">
                <FaPhoneAlt />
              </span>
              <p className="csdSubItemText">
                <strong>Admission &amp; General Helpline:</strong> +91 78400 90830 /
                +91 98213 96582
              </p>
            </div>

            {hod && (
              <div className="csdSubItemBox">
                <span className="csdSubItemNum" aria-hidden="true">
                  <FaUserTie />
                </span>
                <p className="csdSubItemText">
                  <strong>Head of Department:</strong> {hod.name}
                  {hod.designation ? ` (${hod.designation})` : ""}
                </p>
              </div>
            )}

            {hod?.email && (
              <div className="csdSubItemBox">
                <span className="csdSubItemNum" aria-hidden="true">
                  <FaEnvelope />
                </span>
                <p className="csdSubItemText">
                  <strong>Department HoD Email:</strong>{" "}
                  <a href={`mailto:${hod.email}`}>{hod.email}</a>
                </p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

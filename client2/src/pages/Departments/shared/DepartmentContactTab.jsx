import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  FaAddressCard,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaUserTie,
} from "react-icons/fa";
import DepartmentSubHero from "./DepartmentSubHero";
import { getDepartmentInfo } from "./departmentInfo";
import "../CSS/DepartmentSubSections.css";
import "../CSS/DepartmentContact.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api`;

const OFFICE_PHONE = "0120-4940000";
const CAMPUS_LOCATION =
  "NH-09 (formerly NH-24), Adhyatmik Nagar, Ghaziabad - 201015, Uttar Pradesh";

export default function DepartmentContactTab({ slug, departmentName }) {
  const [overview, setOverview] = useState(null);
  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const info = getDepartmentInfo(useLocation().pathname);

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
  const fullName = info?.title || `Department of ${displayName}`;
  const hod = overview?.headOfDepartment || null;
  const hodPhoto = hod?.photo?.url || hod?.photo || "";

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="GET IN TOUCH"
        title={`Contact ${displayName}`}
        subtitle="Connect with our department office, Head of Department, and admissions helpdesk."
      />

      <div className="dcTitleRow">
        <span className="dcTitleIcon" aria-hidden="true">
          <FaEnvelope />
        </span>
        <div>
          <h2 className="dcTitle">Contact Us</h2>
          <p className="dcTitleSub">Get in touch with the {fullName}</p>
          <span className="dcTitleRule" aria-hidden="true" />
        </div>
      </div>

      {loading ? (
        <div className="csdSubStateBox">
          <div className="csdSubSpinner" />
          <p>Loading contact details...</p>
        </div>
      ) : (
        <div className="dcGrid">
          {/* Head of the Department */}
          <section className="dcCard">
            <div className="dcCardHead">
              <span className="dcCardIcon" aria-hidden="true">
                <FaUserTie />
              </span>
              <h3>Head of the Department</h3>
            </div>

            {hod ? (
              <div className="dcHodBox">
                <div className="dcHodPhoto">
                  {hodPhoto ? (
                    <img src={hodPhoto} alt={hod.name} />
                  ) : (
                    <FaUserTie className="dcHodFallback" aria-hidden="true" />
                  )}
                </div>
                <div className="dcHodInfo">
                  <h4>{hod.name}</h4>
                  <p className="dcHodRole">Head of the Department</p>
                  <p className="dcHodDept">{fullName}</p>
                  {hod.email && (
                    <a className="dcHodLine" href={`mailto:${hod.email}`}>
                      <span className="dcMiniIcon" aria-hidden="true">
                        <FaEnvelope />
                      </span>
                      <span>{hod.email}</span>
                    </a>
                  )}
                  {hod.phone && (
                    <a className="dcHodLine is-strong" href={`tel:${hod.phone}`}>
                      <span className="dcMiniIcon" aria-hidden="true">
                        <FaPhoneAlt />
                      </span>
                      <span>{hod.phone}</span>
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <p className="dcEmpty">HoD details will be updated soon.</p>
            )}
          </section>

          {/* Department Contact Details */}
          <section className="dcCard">
            <div className="dcCardHead">
              <span className="dcCardIcon" aria-hidden="true">
                <FaAddressCard />
              </span>
              <h3>Department Contact Details</h3>
            </div>

            <div className="dcRows">
              <div className="dcRow">
                <span className="dcRowIcon" aria-hidden="true">
                  <FaPhoneAlt />
                </span>
                <div>
                  <strong>Department Office (Official)</strong>
                  <a href={`tel:${OFFICE_PHONE}`}>{OFFICE_PHONE}</a>
                </div>
              </div>

              {info?.email && (
                <div className="dcRow">
                  <span className="dcRowIcon" aria-hidden="true">
                    <FaEnvelope />
                  </span>
                  <div>
                    <strong>Department Email</strong>
                    <a href={`mailto:${info.email}`}>{info.email}</a>
                  </div>
                </div>
              )}

              <div className="dcRow">
                <span className="dcRowIcon" aria-hidden="true">
                  <FaMapMarkerAlt />
                </span>
                <div>
                  <strong>Department Location</strong>
                  <span>{CAMPUS_LOCATION}</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

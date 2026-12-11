import React, { useEffect, useState } from "react";
import { FaArrowRight, FaEnvelope, FaPhoneAlt, FaUserTie } from "react-icons/fa";
import DepartmentSubHero from "./DepartmentSubHero";
import "../CSS/DepartmentSubSections.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api`;

export default function DepartmentHodMessage({ slug, departmentName }) {
  const [hodData, setHodData] = useState(null);
  const [fallbackOverview, setFallbackOverview] = useState(null);
  const [deptMeta, setDeptMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHod = async () => {
      try {
        setLoading(true);
        setError("");

        const hodRes = await fetch(
          `${API_URL}/department-hod-message/slug/${encodeURIComponent(slug)}`,
        );

        if (hodRes.ok) {
          const hodJson = await hodRes.json();
          if (hodJson?.success && hodJson?.data) {
            setHodData(hodJson.data);
            setDeptMeta(hodJson.data.departmentId || null);
            return;
          }
        }

        const ovRes = await fetch(
          `${API_URL}/department-overview/slug/${encodeURIComponent(slug)}`,
        );
        const ovJson = await ovRes.json();
        if (ovRes.ok && ovJson?.data) {
          setFallbackOverview(ovJson.data);
          setDeptMeta(ovJson.department || ovJson.data.departmentId || null);
        } else {
          throw new Error("HoD Desk details are currently unavailable.");
        }
      } catch (err) {
        console.error("HoD Desk Error:", err);
        setError(err.message || "Unable to load HoD Desk.");
      } finally {
        setLoading(false);
      }
    };

    loadHod();
  }, [slug]);

  const displayName = deptMeta?.name || departmentName || "Department";

  if (loading) {
    return (
      <div className="csdSubPage">
        <DepartmentSubHero
          eyebrow="HOD DESK"
          title={`${displayName}`}
          subtitle="Leadership message and academic mentorship from the Head of Department."
        />
        <div className="csdSubStateBox">
          <div className="csdSubSpinner" />
          <p>Loading HoD Desk...</p>
        </div>
      </div>
    );
  }

  const faculty = hodData?.facultyId || fallbackOverview?.headOfDepartment || null;
  const messageTitle =
    hodData?.title || "Message from the Head of Department";
  const messageBody =
    hodData?.message ||
    fallbackOverview?.aboutDepartment ||
    "Committed to fostering academic rigor, practical innovation, and holistic student growth.";
  const photoSrc = faculty?.photo?.url || faculty?.photo || "";

  if (error && !faculty) {
    return (
      <div className="csdSubPage">
        <DepartmentSubHero
          eyebrow="HOD DESK"
          title={`${displayName}`}
          subtitle="Leadership message and academic mentorship from the Head of Department."
        />
        <div className="csdSubStateBox is-error">
          <h3>HoD Desk</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="HOD DESK"
        title={displayName}
        subtitle="Academic leadership, departmental mentorship, and our vision for student success."
      />

      <section className="csdSubCard">
        <div className="csdSubHead">
          <div className="csdSubHeadLeft">
            <span className="csdSubIconBox" aria-hidden="true">
              <FaUserTie />
            </span>
            <h2 className="csdSubHeading">Head of Department</h2>
          </div>
          <span className="csdSubCountMark">Leadership Desk</span>
        </div>

        <div className="csdSubHodLayout">
          <aside className="csdSubHodPhotoCard">
            <div className="csdSubHodAvatarWrap">
              {photoSrc ? (
                <img
                  src={photoSrc}
                  alt={faculty?.name || "Head of Department"}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <FaUserTie className="csdSubHodFallback" aria-hidden="true" />
              )}
            </div>
            <h3 className="csdSubHodName">
              {faculty?.name || "Head of Department"}
            </h3>
            <p className="csdSubHodRole">
              {faculty?.designation || "Professor & Head of Department"}
            </p>
            {faculty?.qualification && (
              <p className="csdSubHodQual">{faculty.qualification}</p>
            )}
            {faculty?.email && (
              <div className="csdSubMetaLine" style={{ justifyContent: "center" }}>
                <a href={`mailto:${faculty.email}`} className="csdSubActionLink">
                  <FaEnvelope aria-hidden="true" />
                  <span>Email HoD</span>
                </a>
              </div>
            )}
            {faculty?.phone && (
              <p className="csdSubHodQual" style={{ marginTop: 10, marginBottom: 0 }}>
                <FaPhoneAlt style={{ marginRight: 6 }} aria-hidden="true" />
                {faculty.phone}
              </p>
            )}
            {faculty?.linkedinUrl && (
              <div style={{ marginTop: 10 }}>
                <a
                  href={faculty.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="csdSubActionLink is-gold"
                >
                  <span>LinkedIn</span>
                  <FaArrowRight aria-hidden="true" />
                </a>
              </div>
            )}
          </aside>

          <article className="csdSubHodMessageBox">
            <h3 className="csdSubHodQuoteTitle">{messageTitle}</h3>
            <div className="csdSubHodMessageBody">{messageBody}</div>
          </article>
        </div>
      </section>
    </div>
  );
}

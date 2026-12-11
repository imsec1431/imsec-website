import React, { useEffect, useMemo, useState } from "react";
import {
  FaCalendarAlt,
  FaExternalLinkAlt,
  FaFilePdf,
  FaHandshake,
  FaMapMarkerAlt,
  FaSearch,
} from "react-icons/fa";
import { getMOUs } from "../../../services/mouService";
import DepartmentSubHero from "./DepartmentSubHero";
import "../CSS/DepartmentSubSections.css";

const formatDate = (dateValue) => {
  if (!dateValue) return "Available in record";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "Available in record";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function DepartmentMOUsTab({ departmentName }) {
  const [mous, setMous] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadMOUs = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await getMOUs();
        const rawList = Array.isArray(res?.data?.data) ? res.data.data : [];
        const activeMOUs = rawList
          .filter((item) => item && item.active !== false)
          .sort(
            (a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0),
          );
        setMous(activeMOUs);
      } catch (err) {
        console.error("MOUs Error:", err);
        setError(err.message || "Unable to load MOUs.");
      } finally {
        setLoading(false);
      }
    };

    loadMOUs();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return mous;
    return mous.filter(
      (item) =>
        item.organization?.toLowerCase().includes(q) ||
        item.representative?.toLowerCase().includes(q) ||
        item.venue?.toLowerCase().includes(q),
    );
  }, [mous, search]);

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="INDUSTRY COLLABORATIONS"
        title="Memoranda of Understanding (MOUs)"
        subtitle={`Strategic industry & academic partnerships empowering ${departmentName || "our students"}.`}
      />

      <div className="csdSubToolbar">
        <div className="csdSubSearchBox">
          <FaSearch aria-hidden="true" />
          <input
            type="text"
            placeholder="Search MOUs by organization, representative or venue..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search MOUs"
          />
        </div>

        <a href="/Academics/MOUs" className="csdSubActionLink is-gold">
          <span>View All MOUs</span>
          <FaExternalLinkAlt aria-hidden="true" />
        </a>
      </div>

      <section className="csdSubCard">
        <div className="csdSubHead">
          <div className="csdSubHeadLeft">
            <span className="csdSubIconBox" aria-hidden="true">
              <FaHandshake />
            </span>
            <h2 className="csdSubHeading">Active MOUs &amp; Collaborations</h2>
          </div>
          <span className="csdSubCountMark">{filtered.length} MOUs</span>
        </div>

        {loading ? (
          <div className="csdSubStateBox">
            <div className="csdSubSpinner" />
            <p>Loading MOUs...</p>
          </div>
        ) : error ? (
          <div className="csdSubStateBox is-error">
            <p>{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="csdSubStateBox">
            <p>No active MOUs found.</p>
          </div>
        ) : (
          <div className="csdSubCardsGrid">
            {filtered.map((item, idx) => (
              <article className="csdSubCardItem" key={item._id || idx}>
                <div>
                  {item.signingPhoto && (
                    <div className="csdSubThumb" style={{ marginBottom: 12 }}>
                      <img src={item.signingPhoto} alt={item.organization} />
                    </div>
                  )}
                  <h3 className="csdSubCardTitle">{item.organization}</h3>
                  {item.representative && (
                    <p className="csdSubCardDesc">
                      <strong>Representative:</strong> {item.representative}
                    </p>
                  )}
                  <div className="csdSubMetaLine">
                    <span>
                      <FaCalendarAlt style={{ marginRight: 5 }} aria-hidden="true" />
                      {formatDate(item.signedDate)}
                    </span>
                    {item.venue && (
                      <span>
                        <FaMapMarkerAlt style={{ marginRight: 5 }} aria-hidden="true" />
                        {item.venue}
                      </span>
                    )}
                  </div>
                </div>

                <div className="csdSubMetaLine">
                  {item.pdfLink && (
                    <a
                      href={item.pdfLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="csdSubActionLink"
                    >
                      <FaFilePdf aria-hidden="true" />
                      <span>MOU Document</span>
                    </a>
                  )}
                  {item.website && (
                    <a
                      href={item.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="csdSubActionLink is-gold"
                    >
                      <span>Website</span>
                      <FaExternalLinkAlt aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

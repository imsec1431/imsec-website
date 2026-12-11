import React, { useEffect, useState } from "react";
import { FaArrowRight, FaBook, FaClock } from "react-icons/fa";
import { getLibraryStatistics } from "../../../services/libraryStatisticPublicService";
import { getLibraryTiming } from "../../../services/libraryTimingPublicService";
import DepartmentSubHero from "./DepartmentSubHero";
import "../CSS/DepartmentSubSections.css";

export default function DepartmentLibraryTab({ departmentName }) {
  const [stats, setStats] = useState([]);
  const [timing, setTiming] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadLibrary = async () => {
      try {
        setLoading(true);
        setError("");
        const [statsRes, timingRes] = await Promise.all([
          getLibraryStatistics(),
          getLibraryTiming(),
        ]);

        const rawStats = Array.isArray(statsRes?.data?.data)
          ? statsRes.data.data
          : Array.isArray(statsRes?.data)
            ? statsRes.data
            : [];
        setStats(
          rawStats
            .filter((item) => item && item.active !== false)
            .sort(
              (a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0),
            ),
        );

        const rawTiming = timingRes?.data?.data || timingRes?.data || null;
        setTiming(Array.isArray(rawTiming) ? rawTiming[0] || null : rawTiming);
      } catch (err) {
        console.error("Library Tab Error:", err);
        setError(err.message || "Unable to load library details.");
      } finally {
        setLoading(false);
      }
    };

    loadLibrary();
  }, []);

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="CENTRAL & DEPARTMENTAL LIBRARY"
        title={`${departmentName || "Department"} Library`}
        subtitle="Extensive collection of textbooks, reference journals, e-resources, and digital learning portals."
      />

      {loading ? (
        <div className="csdSubStateBox">
          <div className="csdSubSpinner" />
          <p>Loading library details...</p>
        </div>
      ) : error ? (
        <div className="csdSubStateBox is-error">
          <p>{error}</p>
        </div>
      ) : (
        <>
          <section className="csdSubCard">
            <div className="csdSubHead">
              <div className="csdSubHeadLeft">
                <span className="csdSubIconBox" aria-hidden="true">
                  <FaBook />
                </span>
                <h2 className="csdSubHeading">Library Resources &amp; Statistics</h2>
              </div>
              <a href="/Library" className="csdSubActionLink is-gold">
                <span>Open Full Library</span>
                <FaArrowRight aria-hidden="true" />
              </a>
            </div>

            {stats.length > 0 ? (
              <div className="csdSubCardsGrid">
                {stats.map((stat, idx) => (
                  <article className="csdSubCardItem" key={stat._id || idx}>
                    <div>
                      <div
                        style={{
                          fontSize: "1.6rem",
                          fontWeight: 800,
                          color: "#002147",
                          marginBottom: 4,
                        }}
                      >
                        {stat.value}
                      </div>
                      <h3 className="csdSubCardTitle">{stat.title}</h3>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="csdSubStateBox">
                <p>Library resource statistics will be updated soon.</p>
              </div>
            )}
          </section>

          {timing && (
            <section className="csdSubCard">
              <div className="csdSubHead">
                <div className="csdSubHeadLeft">
                  <span className="csdSubIconBox" aria-hidden="true">
                    <FaClock />
                  </span>
                  <h2 className="csdSubHeading">Library Hours</h2>
                </div>
              </div>

              <div className="csdSubItemsGrid">
                {timing.mondayFriday && (
                  <div className="csdSubItemBox">
                    <span className="csdSubItemNum">Mon–Fri</span>
                    <p className="csdSubItemText">{timing.mondayFriday}</p>
                  </div>
                )}
                {timing.saturday && (
                  <div className="csdSubItemBox">
                    <span className="csdSubItemNum">Saturday</span>
                    <p className="csdSubItemText">{timing.saturday}</p>
                  </div>
                )}
                {timing.sunday && (
                  <div className="csdSubItemBox">
                    <span className="csdSubItemNum">Sunday</span>
                    <p className="csdSubItemText">{timing.sunday}</p>
                  </div>
                )}
                {timing.holidayNote && (
                  <div className="csdSubItemBox">
                    <span className="csdSubItemNum">Note</span>
                    <p className="csdSubItemText">{timing.holidayNote}</p>
                  </div>
                )}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

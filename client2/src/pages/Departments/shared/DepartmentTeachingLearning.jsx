import React, { useEffect, useState } from "react";
import { FaArrowRight, FaChalkboardTeacher, FaLightbulb } from "react-icons/fa";
import { getTeachingLearningProcesses } from "../../../services/teachingLearningProcessService";
import DepartmentSubHero from "./DepartmentSubHero";
import "../CSS/DepartmentSubSections.css";

const PEDAGOGY_HIGHLIGHTS = [
  "Project-Based & Experiential Learning",
  "Outcome-Based Education (OBE) Framework",
  "Smart Classrooms & Interactive Coding Labs",
  "Industry Expert Sessions & Hackathons",
];

export default function DepartmentTeachingLearning({ departmentName }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");
        const result = await getTeachingLearningProcesses();
        const raw = Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result)
            ? result
            : [];
        const published = raw
          .filter((item) => item && item.isPublished !== false)
          .sort(
            (a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0),
          );
        setItems(published);
      } catch (err) {
        console.error("Teaching Learning Error:", err);
        setError(err.message || "Unable to load teaching-learning visuals.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="INNOVATIVE TEACHING & LEARNING"
        title={departmentName || "Department"}
        subtitle="Modern pedagogical practices, active learning labs, and outcome-driven instruction."
      />

      <section className="csdSubCard">
        <div className="csdSubHead">
          <div className="csdSubHeadLeft">
            <span className="csdSubIconBox" aria-hidden="true">
              <FaLightbulb />
            </span>
            <h2 className="csdSubHeading">Pedagogical Pillars</h2>
          </div>
          <a
            href="/Academics/teaching-learning-process"
            className="csdSubActionLink is-gold"
          >
            <span>Explore Institute Process</span>
            <FaArrowRight aria-hidden="true" />
          </a>
        </div>

        <div className="csdSubItemsGrid">
          {PEDAGOGY_HIGHLIGHTS.map((text, idx) => (
            <div className="csdSubItemBox" key={idx}>
              <span className="csdSubItemNum">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <p className="csdSubItemText">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="csdSubCard">
        <div className="csdSubHead">
          <div className="csdSubHeadLeft">
            <span className="csdSubIconBox" aria-hidden="true">
              <FaChalkboardTeacher />
            </span>
            <h2 className="csdSubHeading">Teaching &amp; Learning Gallery</h2>
          </div>
          <span className="csdSubCountMark">{items.length} Records</span>
        </div>

        {loading ? (
          <div className="csdSubStateBox">
            <div className="csdSubSpinner" />
            <p>Loading teaching &amp; learning records...</p>
          </div>
        ) : error ? (
          <div className="csdSubStateBox is-error">
            <p>{error}</p>
          </div>
        ) : items.length === 0 ? (
          <div className="csdSubStateBox">
            <p>No teaching-learning process visuals published yet.</p>
          </div>
        ) : (
          <div className="csdSubGalleryGrid">
            {items.map((item, idx) => (
              <div className="csdSubGalleryCard" key={item._id || idx}>
                <img
                  src={item.image}
                  alt={`Teaching & Learning Process ${idx + 1}`}
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

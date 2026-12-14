import React from "react";
import { FaHome } from "react-icons/fa";
import facultyHeroBanner from "./faculty-hero-banner.jpg";
import "../CSS/Faculty.css";

// Same hero design as the Faculty & Staff tab; text stays dynamic per tab.
export default function DepartmentSubHero({ eyebrow, title, subtitle }) {
  return (
    <section className="csdFacHero">
      <div className="csdFacHeroMedia">
        <img
          src={facultyHeroBanner}
          alt="IMS Engineering College Campus"
          className="csdFacHeroImg"
        />
      </div>
      <div className="csdFacHeroWave" aria-hidden="true" />
      <div className="csdFacHeroSlash" aria-hidden="true" />
      <div className="csdFacHeroPanel">
        <div className="csdFacHeroText">
          {eyebrow && (
            <span className="csdFacEyebrow">
              <FaHome style={{ fontSize: "11px" }} aria-hidden="true" />
              <span>{eyebrow}</span>
              <span className="csdFacEyebrowLine" aria-hidden="true" />
            </span>
          )}
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
    </section>
  );
}

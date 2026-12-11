import React from "react";
import csdCampusBanner from "../CSD/csd-campus-banner.jpg";

export default function DepartmentSubHero({ eyebrow, title, subtitle }) {
  return (
    <section className="csdSubHero">
      <div className="csdSubHeroMedia">
        <img
          src={csdCampusBanner}
          alt="IMS Engineering College Campus"
          className="csdSubHeroImg"
        />
      </div>
      <div className="csdSubHeroSlash" aria-hidden="true" />
      <div className="csdSubHeroPanel">
        <div className="csdSubHeroText">
          <span className="csdSubEyebrow">{eyebrow}</span>
          <h1 className="csdSubHeroTitle">{title}</h1>
          <p className="csdSubHeroSubtitle">{subtitle}</p>
        </div>
      </div>
    </section>
  );
}

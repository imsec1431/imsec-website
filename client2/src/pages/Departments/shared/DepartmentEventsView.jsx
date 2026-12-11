import React, { useEffect, useState } from "react";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaFacebookF,
  FaInstagram,
  FaLaptopCode,
  FaLinkedinIn,
  FaMapMarkerAlt,
  FaMicrophoneAlt,
  FaSearch,
  FaStar,
  FaTags,
  FaThLarge,
  FaTimes,
  FaTrophy,
  FaUserTie,
  FaWrench,
  FaYoutube,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import csdCampusBanner from "../CSD/csd-campus-banner.jpg";
import "../CSS/DepartmentEvents.css";

const formatDate = (date) => {
  if (!date) return "Date not available";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getCategoryIcon = (cat) => {
  const c = String(cat || "").toLowerCase();
  if (c === "all") return FaCalendarAlt;
  if (c.includes("tech")) return FaLaptopCode;
  if (c.includes("work")) return FaWrench;
  if (c.includes("sem") || c.includes("talk")) return FaMicrophoneAlt;
  if (c.includes("contest") || c.includes("comp")) return FaTrophy;
  return FaThLarge;
};

const EventHero = ({ departmentName, shortLabel }) => (
  <section className="csdEvHero">
    <div className="csdEvHeroMedia">
      <img
        src={csdCampusBanner}
        alt="IMS Engineering College Campus"
        className="csdEvHeroImg"
      />
    </div>
    <div className="csdEvHeroSlash" aria-hidden="true" />
    <div className="csdEvHeroPanel">
      <div className="csdEvHeroText">
        <h1>{departmentName}</h1>
        <p>
          Department of {shortLabel} at IMS Engineering College, Ghaziabad
        </p>
      </div>
    </div>
  </section>
);

const SocialLinksRow = ({ socialLinks }) => {
  if (!socialLinks) return null;
  const items = [
    { key: "linkedin", href: socialLinks.linkedin, icon: FaLinkedinIn, label: "LinkedIn" },
    { key: "instagram", href: socialLinks.instagram, icon: FaInstagram, label: "Instagram" },
    { key: "facebook", href: socialLinks.facebook, icon: FaFacebookF, label: "Facebook" },
    { key: "twitter", href: socialLinks.twitter, icon: FaXTwitter, label: "X" },
    { key: "youtube", href: socialLinks.youtube, icon: FaYoutube, label: "YouTube" },
  ].filter((x) => Boolean(x.href));

  if (items.length === 0) return null;

  return (
    <div className="csdEvLinksWrap">
      {items.map(({ key, href, icon: IconComp, label }) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
          title={label}
          className="csdEvSocialIcon"
          onClick={(e) => e.stopPropagation()}
        >
          <IconComp />
        </a>
      ))}
    </div>
  );
};

export default function DepartmentEventsView({
  departmentName,
  shortLabel,
  loading,
  error,
  categories = ["All"],
  selectedCategory,
  onCategoryChange,
  search,
  onSearchChange,
  events = [],
}) {
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    if (!selectedEvent) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setSelectedEvent(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedEvent]);

  if (loading) {
    return (
      <div className="csdEvPage">
        <EventHero departmentName={departmentName} shortLabel={shortLabel} />
        <div className="csdEvStateBox">Loading Department Events...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="csdEvPage">
        <EventHero departmentName={departmentName} shortLabel={shortLabel} />
        <div className="csdEvStateBox is-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="csdEvPage">
      <EventHero departmentName={departmentName} shortLabel={shortLabel} />

      <div className="csdEvIntroBar">
        <span className="csdEvIntroIcon" aria-hidden="true">
          <FaCalendarAlt />
        </span>
        <div>
          <h2>Department Events</h2>
          <p>
            Workshops, contests, seminars, expert talks and other academic
            activities organized by the {shortLabel} Department.
          </p>
        </div>
      </div>

      <div className="csdEvToolbar">
        <div className="csdEvFilterRow" role="tablist" aria-label="Event Categories">
          {categories.map((cat) => {
            const IconComp = getCategoryIcon(cat);
            return (
              <button
                key={cat}
                type="button"
                className={`csdEvFilterItem ${
                  selectedCategory === cat ? "is-active" : ""
                }`}
                onClick={() => onCategoryChange(cat)}
              >
                <IconComp aria-hidden="true" />
                <span>{cat === "All" ? "All Events" : cat}</span>
              </button>
            );
          })}
        </div>

        <div className="csdEvSearchBox">
          <FaSearch aria-hidden="true" />
          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search Department Events"
          />
        </div>
      </div>

      {events.length > 0 ? (
        <div className="csdEvGrid">
          {events.map((item, idx) => {
            const imgSrc = item.image?.url || item.image || "";
            const dateText = formatDate(item.eventDate || item.date);

            return (
              <article className="csdEvCard" key={item._id || idx}>
                <div className="csdEvThumb">
                  {imgSrc ? (
                    <img src={imgSrc} alt={item.title} />
                  ) : (
                    <div className="csdEvThumbFallback" aria-hidden="true">
                      <FaCalendarAlt />
                    </div>
                  )}
                  {item.featured && (
                    <span className="csdEvFeaturedMark">
                      <FaStar aria-hidden="true" />
                      <span>Featured Event</span>
                    </span>
                  )}
                </div>

                <div className="csdEvBody">
                  <h3 className="csdEvTitle">{item.title}</h3>

                  <div className="csdEvTagRow">
                    {item.category && (
                      <span className="csdEvCatMark">
                        <FaTags aria-hidden="true" />
                        <span>{item.category}</span>
                      </span>
                    )}
                    <span>
                      <FaCalendarAlt style={{ marginRight: 5 }} aria-hidden="true" />
                      {dateText}
                    </span>
                  </div>

                  {item.venue && (
                    <div className="csdEvMetaLine">
                      <FaMapMarkerAlt aria-hidden="true" />
                      <span>{item.venue}</span>
                    </div>
                  )}

                  {item.coordinator && (
                    <div className="csdEvMetaLine">
                      <FaUserTie aria-hidden="true" />
                      <span>{item.coordinator}</span>
                    </div>
                  )}

                  {item.description && (
                    <p className="csdEvDesc">{item.description}</p>
                  )}
                </div>

                <div className="csdEvFooter">
                  <SocialLinksRow socialLinks={item.socialLinks} />
                  <button
                    type="button"
                    className="csdEvDetailsAction"
                    onClick={() => setSelectedEvent(item)}
                  >
                    <span>View Details</span>
                    <FaArrowRight aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="csdEvStateBox">
          <h3>No Events Found</h3>
          <p>No department events match your search or selected category.</p>
        </div>
      )}

      {selectedEvent && (
        <div
          className="csdEvModalOverlay"
          role="dialog"
          aria-modal="true"
          aria-label={selectedEvent.title}
          onClick={() => setSelectedEvent(null)}
        >
          <div className="csdEvModalCard" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="csdEvModalClose"
              onClick={() => setSelectedEvent(null)}
              aria-label="Close details"
            >
              <FaTimes />
            </button>

            {(selectedEvent.image?.url || selectedEvent.image) && (
              <img
                src={selectedEvent.image?.url || selectedEvent.image}
                alt={selectedEvent.title}
                className="csdEvModalThumb"
              />
            )}

            <div className="csdEvModalBody">
              <h2>{selectedEvent.title}</h2>
              <div className="csdEvTagRow" style={{ marginBottom: 10 }}>
                {selectedEvent.category && (
                  <span className="csdEvCatMark">{selectedEvent.category}</span>
                )}
                <span>{formatDate(selectedEvent.eventDate || selectedEvent.date)}</span>
              </div>
              {selectedEvent.venue && (
                <div className="csdEvMetaLine">
                  <FaMapMarkerAlt aria-hidden="true" />
                  <span>{selectedEvent.venue}</span>
                </div>
              )}
              {selectedEvent.coordinator && (
                <div className="csdEvMetaLine" style={{ marginTop: 4 }}>
                  <FaUserTie aria-hidden="true" />
                  <span>{selectedEvent.coordinator}</span>
                </div>
              )}
              {selectedEvent.description && <p>{selectedEvent.description}</p>}
              <div style={{ marginTop: 14 }}>
                <SocialLinksRow socialLinks={selectedEvent.socialLinks} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

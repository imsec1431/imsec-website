import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Modal, Spinner } from "react-bootstrap";
import {
  FaArrowRight,
  FaAward,
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaExclamationCircle,
  FaExternalLinkAlt,
  FaEye,
  FaFacebookF,
  FaFilePdf,
  FaGlobe,
  FaGraduationCap,
  FaInfoCircle,
  FaInstagram,
  FaLinkedinIn,
  FaMapMarkerAlt,
  FaMicrophoneAlt,
  FaSearch,
  FaStar,
  FaSyncAlt,
  FaTimes,
  FaTwitter,
  FaUsers,
  FaYoutube,
} from "react-icons/fa";

import eventService, {
  getEventImageUrl,
  getEventSocialLinks,
  getPdfUrl,
} from "../../services/eventService";

import "./Events.css";

/* =========================================================
   CONSTANTS & HELPERS
========================================================= */

const EVENTS_PER_PAGE = 20;

const DEFAULT_DATA = {
  hero: {
    title: "Events",
    subtitle: "Discover events, activities and memorable moments at IMSEC",
    breadcrumb: "Home / Life @ IMSEC / Events",
  },
  about: {
    title: "Events at IMSEC",
    description1: "",
    description2: "",
    image: {},
  },
  featuredEvent: null,
  latestEvents: {
    displayCount: 6,
    totalCount: 0,
    events: [],
  },
  memorableEvents: {
    displayCount: 6,
    totalCount: 0,
    events: [],
  },
  signatureEvents: {
    displayCount: 8,
    totalCount: 0,
    events: [],
  },
  statistics: {
    eventsEveryYear: "200+",
    participants: "15,000+",
    industrySpeakers: "500+",
    studentClubs: "50+",
  },
  cta: {
    title: "Be a Part of IMSEC Events",
    description:
      "Participate in events, activities and experiences that make campus life memorable.",
    buttonText: "Explore Events",
    buttonLink: "/events",
  },
};

const cloneData = (value) => {
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return value;
  }
};

const safeHref = (url) => {
  if (!url || typeof url !== "string") {
    return "";
  }

  const trimmed = url.trim();
  if (!trimmed) {
    return "";
  }

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("#")
  ) {
    return trimmed;
  }

  return `https://${trimmed}`;
};

const formatDate = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateRange = (event) => {
  const start = event?.startDate;
  const end = event?.endDate;

  if (!start && !end) {
    return "";
  }

  if (start && end && start !== end) {
    return `${formatDate(start)} – ${formatDate(end)}`;
  }

  return formatDate(start || end);
};

const getSectionEvents = (section) => {
  if (!section || !Array.isArray(section.events)) {
    return [];
  }

  return section.events.filter((event) => event?.published !== false);
};

const matchesEventFilters = (
  event,
  searchQuery,
  selectedCategory,
  selectedStatus
) => {
  if (!event) {
    return false;
  }

  if (
    selectedCategory !== "all" &&
    String(event.category || "General")
      .trim()
      .toLowerCase() !== selectedCategory.toLowerCase()
  ) {
    return false;
  }

  if (
    selectedStatus !== "all" &&
    String(event.status || "")
      .trim()
      .toLowerCase() !== selectedStatus.toLowerCase()
  ) {
    return false;
  }

  if (!searchQuery) {
    return true;
  }

  const haystack = [
    event.title,
    event.shortDescription,
    event.description,
    event.category,
    event.eventType,
    event.department,
    event.program,
    event.organizer,
    event.venue,
    event.academicYear,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(searchQuery);
};

/* =========================================================
   DOCUMENT & SOCIAL SUBCOMPONENTS
========================================================= */

const EventDocuments = ({ event }) => {
  const photoPdf = safeHref(getPdfUrl(event?.photoPdf));
  const reportPdf = safeHref(getPdfUrl(event?.reportPdf));

  if (!photoPdf && !reportPdf) {
    return null;
  }

  return (
    <div className="ev-documents">
      {photoPdf && (
        <a
          href={photoPdf}
          target="_blank"
          rel="noopener noreferrer"
          className="ev-doc-btn"
        >
          <FaFilePdf />
          <span>Photo PDF</span>
        </a>
      )}

      {reportPdf && (
        <a
          href={reportPdf}
          target="_blank"
          rel="noopener noreferrer"
          className="ev-doc-btn"
        >
          <FaFilePdf />
          <span>Event Report</span>
        </a>
      )}
    </div>
  );
};

const EventSocialLinks = ({ socialLinks }) => {
  const links = getEventSocialLinks(socialLinks);

  const items = [
    {
      key: "facebook",
      url: safeHref(links.facebook),
      icon: <FaFacebookF />,
      label: "Facebook",
    },
    {
      key: "instagram",
      url: safeHref(links.instagram),
      icon: <FaInstagram />,
      label: "Instagram",
    },
    {
      key: "youtube",
      url: safeHref(links.youtube),
      icon: <FaYoutube />,
      label: "YouTube",
    },
    {
      key: "linkedin",
      url: safeHref(links.linkedin),
      icon: <FaLinkedinIn />,
      label: "LinkedIn",
    },
    {
      key: "twitter",
      url: safeHref(links.twitter),
      icon: <FaTwitter />,
      label: "Twitter",
    },
    {
      key: "website",
      url: safeHref(links.website),
      icon: <FaGlobe />,
      label: "Website",
    },
  ].filter((item) => item.url);

  if (!items.length) {
    return null;
  }

  return (
    <div className="ev-social-links">
      {items.map((item) => (
        <a
          key={item.key}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          title={item.label}
        >
          {item.icon}
        </a>
      ))}
    </div>
  );
};

/* =========================================================
   EVENT CARD
========================================================= */

const EventCard = ({ event, featured = false, onOpenDetails }) => {
  const imageUrl = getEventImageUrl(event?.image);
  const dateRange = formatDateRange(event);
  const registrationUrl = safeHref(event?.registrationLink);
  const summaryText = event?.shortDescription || event?.description || "";

  return (
    <article className={`ev-card ${featured ? "is-featured" : ""}`}>
      <div
        className="ev-card-media"
        onClick={() => onOpenDetails(event)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenDetails(event);
          }
        }}
        aria-label={`Inspect ${event?.title || "IMSEC Event"}`}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={event?.title || "IMSEC Event"}
            loading={featured ? "eager" : "lazy"}
          />
        ) : (
          <div className="ev-card-placeholder">
            <FaCalendarAlt />
            <span>IMSEC EVENT</span>
          </div>
        )}

        <div className="ev-card-badges">
          {event?.category && (
            <span className="ev-badge-category">{event.category}</span>
          )}
          {event?.featured && (
            <span className="ev-badge-featured">
              <FaStar /> Featured
            </span>
          )}
        </div>

        <span className="ev-card-quickview">
          <FaEye /> Quick View
        </span>
      </div>

      <div className="ev-card-body">
        {(event?.eventType || event?.status) && (
          <div className="ev-card-top">
            {event?.eventType && (
              <span className="ev-card-type">{event.eventType}</span>
            )}
            {event?.status && (
              <span
                className={`ev-card-status status-${String(event.status)
                  .toLowerCase()
                  .replace(/\s+/g, "-")}`}
              >
                {event.status}
              </span>
            )}
          </div>
        )}

        <h3 className="ev-card-title">{event?.title || "IMSEC Event"}</h3>

        {summaryText && <p className="ev-card-summary">{summaryText}</p>}

        {(dateRange ||
          event?.time ||
          event?.venue ||
          event?.participants ||
          event?.academicYear) && (
          <div className="ev-meta-list">
            {dateRange && (
              <div className="ev-meta-item">
                <FaCalendarAlt />
                <span>{dateRange}</span>
              </div>
            )}
            {event?.time && (
              <div className="ev-meta-item">
                <FaClock />
                <span>{event.time}</span>
              </div>
            )}
            {event?.venue && (
              <div className="ev-meta-item">
                <FaMapMarkerAlt />
                <span>{event.venue}</span>
              </div>
            )}
            {event?.participants && (
              <div className="ev-meta-item">
                <FaUsers />
                <span>{event.participants}</span>
              </div>
            )}
            {event?.academicYear && (
              <div className="ev-meta-item">
                <FaGraduationCap />
                <span>Academic Year: {event.academicYear}</span>
              </div>
            )}
          </div>
        )}

        {(event?.department || event?.program || event?.organizer) && (
          <div className="ev-org-details">
            {event?.department && (
              <div className="ev-org-row">
                <span>Department</span>
                <strong>{event.department}</strong>
              </div>
            )}
            {event?.program && (
              <div className="ev-org-row">
                <span>Program</span>
                <strong>{event.program}</strong>
              </div>
            )}
            {event?.organizer && (
              <div className="ev-org-row">
                <span>Organizer</span>
                <strong>{event.organizer}</strong>
              </div>
            )}
          </div>
        )}

        <div className="ev-card-footer">
          <EventDocuments event={event} />

          <div className="ev-card-actions">
            {registrationUrl && (
              <a
                href={registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ev-primary-btn"
              >
                <span>Register / Know More</span>
                <FaExternalLinkAlt />
              </a>
            )}

            <button
              type="button"
              className={`ev-details-btn ${
                registrationUrl ? "is-secondary" : ""
              }`}
              onClick={() => onOpenDetails(event)}
            >
              <FaInfoCircle />
              <span>View Details</span>
            </button>
          </div>

          <EventSocialLinks socialLinks={event?.socialLinks} />
        </div>
      </div>
    </article>
  );
};

/* =========================================================
   PAGINATION
========================================================= */

const EventsPagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) {
    return null;
  }

  const pages = [];
  const addPage = (page) => {
    if (page >= 1 && page <= totalPages && !pages.includes(page)) {
      pages.push(page);
    }
  };

  addPage(1);
  addPage(currentPage - 1);
  addPage(currentPage);
  addPage(currentPage + 1);
  addPage(totalPages);

  const sortedPages = pages.sort((a, b) => a - b);

  return (
    <nav className="ev-pagination" aria-label="Events pagination">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Previous page"
      >
        <FaChevronLeft />
      </button>

      {sortedPages.map((page, index) => {
        const previous = sortedPages[index - 1];
        const hasGap = previous && page - previous > 1;

        return (
          <React.Fragment key={page}>
            {hasGap && <span className="ev-pagination-dots">…</span>}
            <button
              type="button"
              className={currentPage === page ? "active" : ""}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          </React.Fragment>
        );
      })}

      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Next page"
      >
        <FaChevronRight />
      </button>
    </nav>
  );
};

/* =========================================================
   EVENT SECTION
========================================================= */

const EventSection = ({
  sectionKey,
  eyebrow,
  title,
  subtitle,
  section,
  searchQuery,
  selectedCategory,
  selectedStatus,
  isFiltering,
  onOpenDetails,
}) => {
  const allSectionEvents = useMemo(() => getSectionEvents(section), [section]);

  const events = useMemo(() => {
    if (!isFiltering) {
      return allSectionEvents;
    }
    return allSectionEvents.filter((event) =>
      matchesEventFilters(event, searchQuery, selectedCategory, selectedStatus)
    );
  }, [
    allSectionEvents,
    isFiltering,
    searchQuery,
    selectedCategory,
    selectedStatus,
  ]);

  const adminDisplayCount = Math.max(0, Number(section?.displayCount || 0));
  const initialCount = isFiltering
    ? EVENTS_PER_PAGE
    : Math.min(adminDisplayCount || EVENTS_PER_PAGE, EVENTS_PER_PAGE);

  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    sectionKey,
    events.length,
    searchQuery,
    selectedCategory,
    selectedStatus,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(Math.max(events.length - initialCount, 0) / EVENTS_PER_PAGE) + 1
  );

  const visibleEvents = useMemo(() => {
    if (!events.length) {
      return [];
    }

    if (currentPage === 1) {
      return events.slice(0, initialCount);
    }

    const start = initialCount + (currentPage - 2) * EVENTS_PER_PAGE;
    return events.slice(start, start + EVENTS_PER_PAGE);
  }, [events, currentPage, initialCount]);

  if (!events.length) {
    return null;
  }

  const firstPageCount = Math.min(initialCount, events.length);

  return (
    <section className="ev-section-card" id={`events-${sectionKey}`}>
      <div className="ev-section-head">
        <div>
          <span className="ev-section-eyebrow">{eyebrow || "IMSEC EVENTS"}</span>
          <h2>{title}</h2>
          {subtitle && <p className="ev-section-subtitle">{subtitle}</p>}
        </div>

        <div className="ev-section-badges">
          <span className="ev-count-chip">
            {events.length} {events.length === 1 ? "Event" : "Events"}
          </span>
          {totalPages > 1 && (
            <span className="ev-page-chip">
              Page {currentPage} of {totalPages}
            </span>
          )}
        </div>
      </div>

      <div className="ev-grid">
        {visibleEvents.map((event, index) => (
          <EventCard
            key={event?._id || `${sectionKey}-${currentPage}-${index}`}
            event={event}
            onOpenDetails={onOpenDetails}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="ev-pagination-wrapper">
          <div className="ev-pagination-summary">
            Showing{" "}
            {currentPage === 1
              ? `1–${firstPageCount}`
              : `${initialCount + (currentPage - 2) * EVENTS_PER_PAGE + 1}–${Math.min(
                  initialCount + (currentPage - 1) * EVENTS_PER_PAGE,
                  events.length
                )}`}{" "}
            of {events.length} events
          </div>

          <EventsPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </section>
  );
};

/* =========================================================
   ABOUT, FEATURED, STATS & CTA SECTIONS
========================================================= */

const AboutSection = ({ about }) => {
  if (
    !about ||
    (!about.title &&
      !about.description1 &&
      !about.description2 &&
      !about.image?.url)
  ) {
    return null;
  }

  const hasImage = Boolean(about.image?.url);

  return (
    <section className="ev-section-card ev-about-card">
      <div className={`ev-about-grid ${hasImage ? "" : "is-single"}`}>
        <div className="ev-about-body">
          <span className="ev-section-eyebrow">Campus Experience</span>
          <h2>{about.title || "Events at IMSEC"}</h2>
          {about.description1 && <p>{about.description1}</p>}
          {about.description2 && <p>{about.description2}</p>}

          <div className="ev-highlight-chips">
            <span>
              <FaAward /> Technical &amp; Cultural Fests
            </span>
            <span>
              <FaMicrophoneAlt /> Expert Talks &amp; Seminars
            </span>
            <span>
              <FaUsers /> Student-Led Clubs &amp; Societies
            </span>
          </div>
        </div>

        {hasImage && (
          <div className="ev-about-media">
            <img
              src={about.image.url}
              alt={about.title || "IMSEC Events"}
              loading="lazy"
            />
          </div>
        )}
      </div>
    </section>
  );
};

const FeaturedEvent = ({ event, onOpenDetails }) => {
  if (!event || event.published === false) {
    return null;
  }

  return (
    <section className="ev-section-card ev-featured-wrapper">
      <div className="ev-section-head">
        <div>
          <span className="ev-section-eyebrow">Featured Spotlight</span>
          <h2>Featured Event</h2>
        </div>
      </div>

      <EventCard event={event} featured onOpenDetails={onOpenDetails} />
    </section>
  );
};

const StatisticsSection = ({ statistics }) => {
  if (!statistics) {
    return null;
  }

  const items = [
    {
      value: statistics.eventsEveryYear || "200+",
      label: "Events Every Year",
      icon: <FaCalendarAlt />,
    },
    {
      value: statistics.participants || "15,000+",
      label: "Student Participants",
      icon: <FaUsers />,
    },
    {
      value: statistics.industrySpeakers || "500+",
      label: "Industry Speakers",
      icon: <FaMicrophoneAlt />,
    },
    {
      value: statistics.studentClubs || "50+",
      label: "Active Student Clubs",
      icon: <FaStar />,
    },
  ];

  return (
    <section className="ev-stats-section">
      <div className="ev-stats-head">
        <span className="ev-stats-eyebrow">IMSEC By The Numbers</span>
        <h2>Our Campus Events Impact</h2>
      </div>

      <div className="ev-stats-grid">
        {items.map((item) => (
          <div className="ev-stat-card" key={item.label}>
            <div className="ev-stat-icon">{item.icon}</div>
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

const CtaSection = ({ cta }) => {
  if (!cta) {
    return null;
  }

  const rawLink = String(cta.buttonLink || "").trim();
  const isDefaultAnchor = !rawLink || rawLink === "/events" || rawLink === "#";
  const resolvedHref = isDefaultAnchor
    ? "#events-directory"
    : safeHref(rawLink);
  const isExternal = /^https?:\/\//i.test(resolvedHref);

  return (
    <section className="ev-cta-banner">
      <div className="ev-cta-copy">
        <span className="ev-cta-badge">Experience IMSEC</span>
        <h2>{cta.title || "Be a Part of the IMSEC Experience"}</h2>
        {cta.description && <p>{cta.description}</p>}
      </div>

      <div className="ev-cta-actions">
        {cta.buttonText && (
          <a
            href={resolvedHref}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="ev-cta-btn is-gold"
          >
            <span>{cta.buttonText}</span>
            <FaArrowRight />
          </a>
        )}
        <Link to="/Life@IMSEC/students-clubs" className="ev-cta-btn is-outline">
          Student Clubs
        </Link>
        <Link to="/Life@IMSEC/Auditorium" className="ev-cta-btn is-outline">
          Auditorium
        </Link>
      </div>
    </section>
  );
};

/* =========================================================
   MAIN EVENTS PAGE
========================================================= */

const Events = () => {
  const [data, setData] = useState(() => cloneData(DEFAULT_DATA));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [activeEvent, setActiveEvent] = useState(null);

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await eventService.fetchPublicEvents();

      setData({
        ...cloneData(DEFAULT_DATA),
        ...result,
        hero: {
          ...DEFAULT_DATA.hero,
          ...(result?.hero || {}),
        },
        about: {
          ...DEFAULT_DATA.about,
          ...(result?.about || {}),
        },
        latestEvents: {
          ...DEFAULT_DATA.latestEvents,
          ...(result?.latestEvents || {}),
        },
        memorableEvents: {
          ...DEFAULT_DATA.memorableEvents,
          ...(result?.memorableEvents || {}),
        },
        signatureEvents: {
          ...DEFAULT_DATA.signatureEvents,
          ...(result?.signatureEvents || {}),
        },
        statistics: {
          ...DEFAULT_DATA.statistics,
          ...(result?.statistics || {}),
        },
        cta: {
          ...DEFAULT_DATA.cta,
          ...(result?.cta || {}),
        },
      });
    } catch (err) {
      console.error("PUBLIC EVENTS ERROR:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load events right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const latestList = useMemo(
    () => getSectionEvents(data.latestEvents),
    [data.latestEvents]
  );
  const memorableList = useMemo(
    () => getSectionEvents(data.memorableEvents),
    [data.memorableEvents]
  );
  const signatureList = useMemo(
    () => getSectionEvents(data.signatureEvents),
    [data.signatureEvents]
  );

  const totalPublishedCount =
    latestList.length + memorableList.length + signatureList.length;

  const categories = useMemo(() => {
    const set = new Set();
    [...latestList, ...memorableList, ...signatureList].forEach((ev) => {
      if (ev?.category) {
        set.add(String(ev.category).trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [latestList, memorableList, signatureList]);

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const isFiltering =
    Boolean(normalizedSearch) ||
    selectedCategory !== "all" ||
    selectedStatus !== "all";

  const filteredTotalCount = useMemo(() => {
    if (!isFiltering) {
      return totalPublishedCount;
    }

    return [...latestList, ...memorableList, ...signatureList].filter((ev) =>
      matchesEventFilters(ev, normalizedSearch, selectedCategory, selectedStatus)
    ).length;
  }, [
    isFiltering,
    totalPublishedCount,
    latestList,
    memorableList,
    signatureList,
    normalizedSearch,
    selectedCategory,
    selectedStatus,
  ]);

  const activeFilterTags = useMemo(() => {
    const tags = [];
    if (searchTerm.trim()) {
      tags.push({
        key: "search",
        label: `Search: "${searchTerm.trim()}"`,
        onRemove: () => setSearchTerm(""),
      });
    }
    if (selectedCategory !== "all") {
      tags.push({
        key: "category",
        label: `Category: ${selectedCategory}`,
        onRemove: () => setSelectedCategory("all"),
      });
    }
    if (selectedStatus !== "all") {
      tags.push({
        key: "status",
        label: `Status: ${selectedStatus}`,
        onRemove: () => setSelectedStatus("all"),
      });
    }
    return tags;
  }, [searchTerm, selectedCategory, selectedStatus]);

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setSelectedStatus("all");
  };

  const heroTitle = data.hero?.title || "Events @ IMSEC";
  const heroSubtitle =
    data.hero?.subtitle ||
    "Discover events, activities and memorable moments at IMSEC";

  const renderHero = () => (
    <section className="ev-hero">
      <div className="ev-hero-grid">
        <div className="ev-hero-content">
          <span className="ev-hero-eyebrow">Life @ IMSEC</span>
          <h1>{heroTitle}</h1>
          <p>{heroSubtitle}</p>

          <div className="ev-hero-actions">
            {totalPublishedCount > 0 && (
              <a href="#events-directory" className="ev-hero-btn is-primary">
                Explore Events <FaArrowRight />
              </a>
            )}
            {latestList.length > 0 && (
              <a href="#events-latest" className="ev-hero-btn is-secondary">
                Latest Events
              </a>
            )}
            {memorableList.length > 0 && (
              <a href="#events-memorable" className="ev-hero-btn is-secondary">
                Memorable Moments
              </a>
            )}
            {signatureList.length > 0 && (
              <a href="#events-signature" className="ev-hero-btn is-secondary">
                Signature Events
              </a>
            )}
          </div>
        </div>

        <aside className="ev-hero-panel" aria-label="Campus Events Snapshot">
          <div className="ev-hero-panel-head">
            <span>Campus Calendar</span>
            <span className="ev-hero-panel-pill">IMSEC Events</span>
          </div>

          <div className="ev-hero-panel-stats">
            <div className="ev-panel-stat">
              <strong>{totalPublishedCount}</strong>
              <span>Published</span>
            </div>
            <div className="ev-panel-stat">
              <strong>{latestList.length}</strong>
              <span>Latest</span>
            </div>
            <div className="ev-panel-stat">
              <strong>{categories.length}</strong>
              <span>Categories</span>
            </div>
          </div>

          <p className="ev-hero-panel-note">
            Technical fests, cultural celebrations, keynote lectures, and
            student-led symposiums shaping vibrant campus life.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <div className="events-page">
        {renderHero()}

        <div className="ev-status">
          <Spinner animation="border" role="status" className="ev-spinner" />
          <h2>Loading Campus Events</h2>
          <p>
            Please wait while we fetch the latest IMSEC events and highlights...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="events-page">
      {/* Hero Banner */}
      {renderHero()}

      <main className="ev-content">
        <div className="ev-container">
          {error && (
            <div className="ev-error-banner" role="alert">
              <div className="ev-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="ev-retry-btn"
                onClick={loadEvents}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* About Section */}
          <AboutSection about={data.about} />

          {/* Featured Event */}
          {!isFiltering && (
            <FeaturedEvent
              event={data.featuredEvent}
              onOpenDetails={setActiveEvent}
            />
          )}

          {/* Directory Controls */}
          {totalPublishedCount > 0 && (
            <section className="ev-filter-card" id="events-directory">
              <div className="ev-filter-head">
                <div>
                  <span className="ev-section-eyebrow">Event Directory</span>
                  <h2>Browse &amp; Filter Campus Events</h2>
                </div>

                <div className="ev-filter-count-chip">
                  <span>
                    Showing <strong>{filteredTotalCount}</strong> of{" "}
                    {totalPublishedCount}
                  </span>
                </div>
              </div>

              <div className="ev-filter-top">
                <div className="ev-search-box">
                  <FaSearch className="ev-search-icon" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search events by title, department, organizer, or venue..."
                    aria-label="Search events"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      className="ev-search-clear-btn"
                      onClick={() => setSearchTerm("")}
                      aria-label="Clear search"
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>

                <div className="ev-filter-selects">
                  {categories.length > 0 && (
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      aria-label="Filter by category"
                    >
                      <option value="all">All Categories</option>
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  )}

                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    aria-label="Filter by status"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {categories.length > 1 && (
                <div className="ev-cat-pills">
                  <button
                    type="button"
                    className={`ev-cat-pill ${
                      selectedCategory === "all" ? "is-active" : ""
                    }`}
                    onClick={() => setSelectedCategory("all")}
                  >
                    All Categories
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      className={`ev-cat-pill ${
                        selectedCategory === category ? "is-active" : ""
                      }`}
                      onClick={() => setSelectedCategory(category)}
                    >
                      {category}
                    </button>
                  ))}

                  {isFiltering && (
                    <button
                      type="button"
                      className="ev-reset-btn"
                      onClick={resetFilters}
                    >
                      <FaTimes /> Reset Filters
                    </button>
                  )}
                </div>
              )}

              {activeFilterTags.length > 0 && (
                <div className="ev-active-tags" aria-label="Active filters">
                  {activeFilterTags.map((tag) => (
                    <button
                      key={tag.key}
                      type="button"
                      className="ev-active-tag"
                      onClick={tag.onRemove}
                    >
                      <span>{tag.label}</span>
                      <FaTimes />
                    </button>
                  ))}
                  {categories.length <= 1 && (
                    <button
                      type="button"
                      className="ev-reset-btn"
                      onClick={resetFilters}
                    >
                      <FaTimes /> Reset Filters
                    </button>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Empty State When Filtering */}
          {isFiltering && filteredTotalCount === 0 && (
            <section className="ev-section-card ev-empty-state">
              <FaCalendarAlt />
              <h3>No Matching Events Found</h3>
              <p>
                No events match your current search or filter criteria. Try
                clearing filters to browse all campus events.
              </p>
              <button
                type="button"
                className="ev-primary-btn"
                onClick={resetFilters}
              >
                Show All Events
              </button>
            </section>
          )}

          {/* Empty State When No Events Exist */}
          {!error && totalPublishedCount === 0 && !data.featuredEvent && (
            <section className="ev-section-card ev-empty-state">
              <FaCalendarAlt />
              <h3>Events Coming Soon</h3>
              <p>
                Published campus events, fests, and seminar details will appear
                here once announced.
              </p>
            </section>
          )}

          {/* Latest Events */}
          <EventSection
            sectionKey="latest"
            eyebrow="Recent & Upcoming"
            title="Latest Events"
            subtitle="Stay updated with the latest activities, workshops, and events at IMSEC."
            section={data.latestEvents}
            searchQuery={normalizedSearch}
            selectedCategory={selectedCategory}
            selectedStatus={selectedStatus}
            isFiltering={isFiltering}
            onOpenDetails={setActiveEvent}
          />

          {/* Memorable Events */}
          <EventSection
            sectionKey="memorable"
            eyebrow="Campus Highlights"
            title="Memorable Events"
            subtitle="Relive memorable moments, milestones, and student celebrations at IMSEC."
            section={data.memorableEvents}
            searchQuery={normalizedSearch}
            selectedCategory={selectedCategory}
            selectedStatus={selectedStatus}
            isFiltering={isFiltering}
            onOpenDetails={setActiveEvent}
          />

          {/* Signature Events */}
          <EventSection
            sectionKey="signature"
            eyebrow="Flagship Traditions"
            title="Signature Events"
            subtitle="Our flagship annual events and technical fests that define the vibrant IMSEC experience."
            section={data.signatureEvents}
            searchQuery={normalizedSearch}
            selectedCategory={selectedCategory}
            selectedStatus={selectedStatus}
            isFiltering={isFiltering}
            onOpenDetails={setActiveEvent}
          />

          {/* Statistics */}
          <StatisticsSection statistics={data.statistics} />

          {/* Bottom CTA */}
          <CtaSection cta={data.cta} />
        </div>
      </main>

      {/* Event Details Modal */}
      <Modal
        show={Boolean(activeEvent)}
        onHide={() => setActiveEvent(null)}
        size="lg"
        centered
        dialogClassName="ev-detail-modal"
      >
        {activeEvent && (
          <>
            <Modal.Header closeButton className="ev-modal-header">
              <div>
                {activeEvent.category && (
                  <span className="ev-modal-category">
                    {activeEvent.category}
                  </span>
                )}
                <Modal.Title className="ev-modal-title">
                  {activeEvent.title}
                </Modal.Title>
              </div>
            </Modal.Header>

            <Modal.Body className="ev-modal-body">
              {getEventImageUrl(activeEvent.image) && (
                <div className="ev-modal-image">
                  <img
                    src={getEventImageUrl(activeEvent.image)}
                    alt={activeEvent.title}
                  />
                </div>
              )}

              {(activeEvent.description || activeEvent.shortDescription) && (
                <p className="ev-modal-desc">
                  {activeEvent.description || activeEvent.shortDescription}
                </p>
              )}

              <div className="ev-modal-meta-grid">
                {formatDateRange(activeEvent) && (
                  <div className="ev-modal-meta-box">
                    <span>Date</span>
                    <strong>{formatDateRange(activeEvent)}</strong>
                  </div>
                )}
                {activeEvent.time && (
                  <div className="ev-modal-meta-box">
                    <span>Time</span>
                    <strong>{activeEvent.time}</strong>
                  </div>
                )}
                {activeEvent.venue && (
                  <div className="ev-modal-meta-box">
                    <span>Venue</span>
                    <strong>{activeEvent.venue}</strong>
                  </div>
                )}
                {activeEvent.participants && (
                  <div className="ev-modal-meta-box">
                    <span>Participants</span>
                    <strong>{activeEvent.participants}</strong>
                  </div>
                )}
                {activeEvent.department && (
                  <div className="ev-modal-meta-box">
                    <span>Department</span>
                    <strong>{activeEvent.department}</strong>
                  </div>
                )}
                {activeEvent.program && (
                  <div className="ev-modal-meta-box">
                    <span>Program</span>
                    <strong>{activeEvent.program}</strong>
                  </div>
                )}
                {activeEvent.organizer && (
                  <div className="ev-modal-meta-box">
                    <span>Organizer</span>
                    <strong>{activeEvent.organizer}</strong>
                  </div>
                )}
                {activeEvent.academicYear && (
                  <div className="ev-modal-meta-box">
                    <span>Academic Year</span>
                    <strong>{activeEvent.academicYear}</strong>
                  </div>
                )}
              </div>

              <EventDocuments event={activeEvent} />

              {safeHref(activeEvent.registrationLink) && (
                <div className="ev-modal-cta">
                  <a
                    href={safeHref(activeEvent.registrationLink)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ev-primary-btn"
                  >
                    <span>Register / Know More</span>
                    <FaExternalLinkAlt />
                  </a>
                </div>
              )}

              <EventSocialLinks socialLinks={activeEvent.socialLinks} />
            </Modal.Body>

            <Modal.Footer className="ev-modal-footer">
              <button
                type="button"
                className="ev-modal-close-btn"
                onClick={() => setActiveEvent(null)}
              >
                Close
              </button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </div>
  );
};

export default Events;

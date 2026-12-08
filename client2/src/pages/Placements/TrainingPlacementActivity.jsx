import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Button,
  Card,
  Col,
  Form,
  Modal,
  Pagination,
  Row,
  Spinner,
} from "react-bootstrap";
import {
  FaArrowRight,
  FaBriefcase,
  FaBuilding,
  FaCalendarAlt,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaExclamationCircle,
  FaEye,
  FaFacebookF,
  FaImages,
  FaInstagram,
  FaLinkedinIn,
  FaMapMarkerAlt,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaTrophy,
  FaTwitter,
  FaYoutube,
} from "react-icons/fa";

import { fetchTPActivities } from "../../services/tpActivityService";
import "./TPActivity.css";

const CATEGORY_ORDER = [
  "placement-drive",
  "pre-placement-talk",
  "training",
  "workshop",
  "seminar",
  "internship",
  "career-guidance",
  "industry-interaction",
  "other",
];

const CATEGORY_LABELS = {
  "placement-drive": "Placement Drive",
  "pre-placement-talk": "Pre-Placement Talk",
  training: "Training",
  workshop: "Workshop",
  seminar: "Seminar",
  internship: "Internship",
  "career-guidance": "Career Guidance",
  "industry-interaction": "Industry Interaction",
  other: "Other",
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
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }

  return `https://${trimmed}`;
};

const getCategorySlug = (category) => {
  if (!category || typeof category !== "string") {
    return "other";
  }

  const normalized = category.trim().toLowerCase();
  return CATEGORY_LABELS[normalized] ? normalized : "other";
};

const getCategoryLabel = (category) => {
  if (!category || typeof category !== "string") {
    return "T&P Activity";
  }

  const normalized = category.trim().toLowerCase();
  if (CATEGORY_LABELS[normalized]) {
    return CATEGORY_LABELS[normalized];
  }

  return category
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatDate = (date) => {
  if (!date) {
    return "Date to be announced";
  }

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return "Date to be announced";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getDay = (date) => {
  if (!date) {
    return "--";
  }

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return "--";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
  });
};

const getMonth = (date) => {
  if (!date) {
    return "---";
  }

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return "---";
  }

  return parsed.toLocaleDateString("en-IN", {
    month: "short",
  });
};

const TrainingPlacementActivity = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("order");
  const [itemsPerPage, setItemsPerPage] = useState(9);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedActivity, setSelectedActivity] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const loadActivities = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await fetchTPActivities();
      const rawList = Array.isArray(result?.data) ? result.data : [];

      const publishedSorted = rawList
        .filter((item) => item && item.isPublished !== false)
        .sort((a, b) => {
          const orderDiff = (Number(a.order) || 0) - (Number(b.order) || 0);
          if (orderDiff !== 0) {
            return orderDiff;
          }

          const timeA = a.activityDate ? new Date(a.activityDate).getTime() : 0;
          const timeB = b.activityDate ? new Date(b.activityDate).getTime() : 0;
          return timeB - timeA;
        });

      setActivities(publishedSorted);
    } catch (err) {
      console.error("Public T&P activities error:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load T&P activities right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const categoryCounts = useMemo(() => {
    const counts = { all: activities.length };
    CATEGORY_ORDER.forEach((cat) => {
      counts[cat] = 0;
    });

    activities.forEach((item) => {
      const slug = getCategorySlug(item.category);
      counts[slug] = (counts[slug] || 0) + 1;
    });

    return counts;
  }, [activities]);

  const activeCategories = useMemo(
    () => CATEGORY_ORDER.filter((cat) => (categoryCounts[cat] || 0) > 0),
    [categoryCounts]
  );

  const totalGalleryPhotos = useMemo(() => {
    return activities.reduce((sum, item) => {
      const count = Array.isArray(item.gallery)
        ? item.gallery.filter((g) => g && g.url).length
        : 0;
      return sum + count;
    }, 0);
  }, [activities]);

  const filteredActivities = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const matched = activities.filter((item) => {
      const catSlug = getCategorySlug(item.category);
      const matchesCategory =
        selectedCategory === "all" || catSlug === selectedCategory;

      if (!matchesCategory) {
        return false;
      }

      if (!query) {
        return true;
      }

      const haystack = [
        item.title,
        item.description,
        item.organization,
        item.venue,
        getCategoryLabel(item.category),
        formatDate(item.activityDate),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });

    if (sortBy === "newest") {
      return [...matched].sort((a, b) => {
        const ta = a.activityDate ? new Date(a.activityDate).getTime() : 0;
        const tb = b.activityDate ? new Date(b.activityDate).getTime() : 0;
        return tb - ta;
      });
    }
    if (sortBy === "oldest") {
      return [...matched].sort((a, b) => {
        const ta = a.activityDate ? new Date(a.activityDate).getTime() : 0;
        const tb = b.activityDate ? new Date(b.activityDate).getTime() : 0;
        return ta - tb;
      });
    }
    if (sortBy === "title-asc") {
      return [...matched].sort((a, b) =>
        (a.title || "").localeCompare(b.title || "")
      );
    }
    return matched;
  }, [activities, searchTerm, selectedCategory, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredActivities.length / itemsPerPage)
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, sortBy, itemsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const indexOfFirstItem = (currentPage - 1) * itemsPerPage;
  const paginatedActivities = useMemo(() => {
    return filteredActivities.slice(
      indexOfFirstItem,
      indexOfFirstItem + itemsPerPage
    );
  }, [filteredActivities, indexOfFirstItem, itemsPerPage]);

  const activeGallery = useMemo(() => {
    if (!selectedActivity || !Array.isArray(selectedActivity.gallery)) {
      return [];
    }

    return selectedActivity.gallery.filter((item) => item && item.url);
  }, [selectedActivity]);

  const selectedModalIndex = useMemo(() => {
    if (!selectedActivity) return -1;
    return filteredActivities.findIndex(
      (item) => item._id === selectedActivity._id
    );
  }, [selectedActivity, filteredActivities]);

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    selectedCategory !== "all" ||
    sortBy !== "order";

  const activeFilterTags = useMemo(() => {
    const tags = [];
    if (searchTerm.trim()) {
      tags.push({
        key: "search",
        label: `Search: "${searchTerm.trim()}"`,
        onRemove: () => {
          setSearchTerm("");
          setCurrentPage(1);
        },
      });
    }
    if (selectedCategory !== "all") {
      tags.push({
        key: "category",
        label: `Category: ${getCategoryLabel(selectedCategory)}`,
        onRemove: () => {
          setSelectedCategory("all");
          setCurrentPage(1);
        },
      });
    }
    return tags;
  }, [searchTerm, selectedCategory]);

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setSortBy("order");
    setCurrentPage(1);
  };

  const openActivity = (activity) => {
    setSelectedActivity(activity);
    setLightboxIndex(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedActivity(null);
    setLightboxIndex(null);
  };

  const handlePrevImage = useCallback(
    (event) => {
      if (event) event.stopPropagation();
      if (!activeGallery.length) {
        return;
      }

      setLightboxIndex((prev) =>
        prev <= 0 ? activeGallery.length - 1 : prev - 1
      );
    },
    [activeGallery.length]
  );

  const handleNextImage = useCallback(
    (event) => {
      if (event) event.stopPropagation();
      if (!activeGallery.length) {
        return;
      }

      setLightboxIndex((prev) =>
        prev >= activeGallery.length - 1 ? 0 : prev + 1
      );
    },
    [activeGallery.length]
  );

  useEffect(() => {
    if (lightboxIndex === null) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      } else if (event.key === "ArrowLeft") {
        handlePrevImage();
      } else if (event.key === "ArrowRight") {
        handleNextImage();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, handlePrevImage, handleNextImage]);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    const boardEl = document.getElementById("tp-activities-board");
    if (boardEl) {
      boardEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollToBoard = () => {
    const boardEl = document.getElementById("tp-activities-board");
    if (boardEl) {
      boardEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderSocialLinks = (socialMedia, className) => {
    if (!socialMedia) {
      return null;
    }

    const links = [
      {
        key: "facebook",
        url: socialMedia.facebook,
        icon: <FaFacebookF />,
        label: "Facebook",
      },
      {
        key: "instagram",
        url: socialMedia.instagram,
        icon: <FaInstagram />,
        label: "Instagram",
      },
      {
        key: "linkedin",
        url: socialMedia.linkedin,
        icon: <FaLinkedinIn />,
        label: "LinkedIn",
      },
      {
        key: "youtube",
        url: socialMedia.youtube,
        icon: <FaYoutube />,
        label: "YouTube",
      },
      {
        key: "twitter",
        url: socialMedia.twitter,
        icon: <FaTwitter />,
        label: "X",
      },
    ].filter((item) => Boolean(safeHref(item.url)));

    if (!links.length) {
      return null;
    }

    return (
      <div className={className}>
        {links.map((item) => (
          <a
            key={item.key}
            href={safeHref(item.url)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
          >
            {item.icon}
          </a>
        ))}
      </div>
    );
  };

  const renderHero = () => (
    <section className="tp-public-hero">
      <div className="tp-hero-grid">
        <div className="tp-public-hero-content">
          <span className="tp-hero-eyebrow">Career Development Centre</span>
          <h1>Training &amp; Placement Activities</h1>
          <p>
            Explore industry interactions, campus placement drives,
            pre-placement talks, technical workshops, and career readiness
            initiatives organized at IMSEC.
          </p>

          <div className="tp-hero-actions">
            <button
              type="button"
              className="tp-hero-btn is-primary"
              onClick={scrollToBoard}
            >
              Explore Activities <FaArrowRight />
            </button>
            <Link
              to="/Placements/PlacementsRecords"
              className="tp-hero-btn is-secondary"
            >
              Placement Records <FaArrowRight />
            </Link>
            <Link
              to="/placements/shining-stars"
              className="tp-hero-btn is-secondary"
            >
              <FaTrophy /> Shining Stars
            </Link>
          </div>
        </div>

        <aside
          className="tp-hero-panel"
          aria-label="Training & Placement Activity Snapshot"
        >
          <div className="tp-hero-panel-head">
            <span>CDC Activity Feed</span>
            <span className="tp-hero-panel-pill">Events &amp; Drives</span>
          </div>

          <div className="tp-hero-panel-stats">
            <div className="tp-panel-stat">
              <strong>{activities.length}</strong>
              <span>Activities</span>
            </div>
            <div className="tp-panel-stat">
              <strong>{activeCategories.length}</strong>
              <span>Categories</span>
            </div>
            <div className="tp-panel-stat">
              <strong>{totalGalleryPhotos}</strong>
              <span>Event Photos</span>
            </div>
          </div>

          <p className="tp-hero-panel-note">
            Continuous corporate sessions, placement drives, and skill
            workshops equipping students for top engineering careers.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <main className="tp-public-page">
        {renderHero()}

        <div className="tp-public-status">
          <Spinner animation="border" className="tp-public-spinner" />
          <h2>Loading T&amp;P Activities</h2>
          <p>
            Please wait while we fetch the latest training and placement events.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="tp-public-page">
      {renderHero()}

      <section className="tp-public-content">
        <div className="tp-public-container">
          {error && (
            <div className="tp-error-banner" role="alert">
              <div className="tp-error-text">
                <FaExclamationCircle />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="tp-retry-btn"
                onClick={loadActivities}
              >
                <FaSyncAlt /> Retry
              </button>
            </div>
          )}

          {/* Overview Section Card */}
          <div className="tp-section-card">
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <span className="tp-section-eyebrow">
                  CDC Engagement Overview
                </span>
                <h2>Bridging Campus Talent with Industry Excellence</h2>
                <p>
                  The Career Development Centre (CDC) regularly conducts
                  structured training workshops, expert talks, corporate
                  sessions, and campus recruitment drives so students build
                  strong technical depth, communication fluency, and workplace
                  confidence.
                </p>

                <div className="tp-intro-chips">
                  <span>
                    <FaCheckCircle /> Campus Placement Drives
                  </span>
                  <span>
                    <FaCheckCircle /> Pre-Placement Talks
                  </span>
                  <span>
                    <FaCheckCircle /> Domain Workshops &amp; Seminars
                  </span>
                  <span>
                    <FaCheckCircle /> Industry Mentorship Sessions
                  </span>
                </div>
              </Col>

              <Col lg={4}>
                <div className="tp-highlight-box">
                  <div className="tp-highlight-icon">
                    <FaBriefcase />
                  </div>
                  <h3>Holistic Career Readiness</h3>
                  <p>
                    Interactive workshops, mock drives, and expert mentorship
                    prepare every student for competitive hiring standards.
                  </p>
                </div>
              </Col>
            </Row>
          </div>

          {/* Activities Directory Card */}
          <div className="tp-section-card" id="tp-activities-board">
            <div className="tp-board-head">
              <div>
                <span className="tp-section-eyebrow">Activity Showcase</span>
                <h2>All Training &amp; Placement Events</h2>
                <p>
                  Browse recent events, filter by category, or open any card for
                  complete details and photo galleries.
                </p>
              </div>

              <div className="tp-head-controls">
                <div className="tp-count-chip">
                  <span>Showing</span>
                  <strong>
                    {filteredActivities.length} of {activities.length}
                  </strong>
                </div>

                {activities.length > 0 && (
                  <>
                    <select
                      className="tp-sort-select"
                      aria-label="Sort activities"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="order">Sort: Default Order</option>
                      <option value="newest">Date: Newest First</option>
                      <option value="oldest">Date: Oldest First</option>
                      <option value="title-asc">Title: A to Z</option>
                    </select>

                    <select
                      className="tp-sort-select"
                      aria-label="Activities per page"
                      value={itemsPerPage}
                      onChange={(e) => setItemsPerPage(Number(e.target.value))}
                    >
                      <option value={6}>6 / page</option>
                      <option value={9}>9 / page</option>
                      <option value={18}>18 / page</option>
                    </select>
                  </>
                )}
              </div>
            </div>

            {activities.length > 0 && (
              <div className="tp-filters-wrap">
                <Row className="g-3 tp-filter-bar">
                  <Col lg={8} md={7}>
                    <div className="tp-search-box">
                      <FaSearch className="tp-search-icon" />
                      <input
                        type="text"
                        placeholder="Search by event title, company, venue, or description..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        aria-label="Search T&P activities"
                      />
                      {searchTerm && (
                        <button
                          type="button"
                          className="tp-search-clear-btn"
                          onClick={() => setSearchTerm("")}
                          aria-label="Clear search"
                        >
                          <FaTimes />
                        </button>
                      )}
                    </div>
                  </Col>

                  <Col lg={4} md={5}>
                    <Form.Select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      aria-label="Filter activities by category"
                    >
                      <option value="all">
                        All Categories ({categoryCounts.all || 0})
                      </option>
                      {activeCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {getCategoryLabel(cat)} ({categoryCounts[cat] || 0})
                        </option>
                      ))}
                    </Form.Select>
                  </Col>
                </Row>

                <div className="tp-cat-pills">
                  <button
                    type="button"
                    className={`tp-cat-pill ${
                      selectedCategory === "all" ? "is-active" : ""
                    }`}
                    onClick={() => setSelectedCategory("all")}
                  >
                    All Activities <span>{categoryCounts.all || 0}</span>
                  </button>

                  {activeCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`tp-cat-pill ${
                        selectedCategory === cat ? "is-active" : ""
                      }`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {getCategoryLabel(cat)}{" "}
                      <span>{categoryCounts[cat] || 0}</span>
                    </button>
                  ))}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="tp-reset-btn"
                      onClick={handleResetFilters}
                    >
                      <FaTimes /> Clear All
                    </button>
                  )}
                </div>

                {activeFilterTags.length > 0 && (
                  <div
                    className="tp-active-tags"
                    aria-label="Active filters"
                  >
                    {activeFilterTags.map((tag) => (
                      <button
                        key={tag.key}
                        type="button"
                        className="tp-active-tag"
                        onClick={tag.onRemove}
                      >
                        <span>{tag.label}</span>
                        <FaTimes />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {!paginatedActivities.length ? (
              <div className="tp-public-empty">
                <FaImages />
                <h3>
                  {activities.length === 0
                    ? "No Activities Published Yet"
                    : "No Matching Activities Found"}
                </h3>
                <p>
                  {activities.length === 0
                    ? "Training and placement activities will appear here as soon as they are published by CDC."
                    : "Try adjusting your search keywords or selecting another activity category."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="tp-reset-btn mt-3"
                    onClick={handleResetFilters}
                  >
                    <FaTimes /> Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <Row className="g-4">
                  {paginatedActivities.map((activity) => {
                    const catSlug = getCategorySlug(activity.category);
                    const galleryCount = Array.isArray(activity.gallery)
                      ? activity.gallery.filter((item) => item && item.url)
                          .length
                      : 0;

                    return (
                      <Col key={activity._id} lg={4} md={6}>
                        <Card className="tp-activity-public-card">
                          <div
                            className="tp-activity-public-image"
                            onClick={() => openActivity(activity)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                openActivity(activity);
                              }
                            }}
                            aria-label={`View ${activity.title}`}
                          >
                            {activity.image ? (
                              <img
                                src={activity.image}
                                alt={activity.imageAlt || activity.title}
                              />
                            ) : (
                              <div className="tp-activity-no-image">
                                <FaImages />
                              </div>
                            )}

                            <div className="tp-activity-date-badge">
                              <strong>{getDay(activity.activityDate)}</strong>
                              <span>{getMonth(activity.activityDate)}</span>
                            </div>

                            <div
                              className={`tp-activity-category-badge ${catSlug}`}
                            >
                              {getCategoryLabel(activity.category)}
                            </div>

                            {galleryCount > 0 && (
                              <div className="tp-activity-gallery-pill">
                                <FaImages /> {galleryCount}
                              </div>
                            )}
                          </div>

                          <Card.Body>
                            <div className="tp-activity-card-meta">
                              <span>
                                <FaCalendarAlt />
                                {formatDate(activity.activityDate)}
                              </span>
                            </div>

                            <h3>{activity.title}</h3>

                            {activity.description && (
                              <p className="tp-activity-description">
                                {activity.description.length > 145
                                  ? `${activity.description.slice(0, 145)}...`
                                  : activity.description}
                              </p>
                            )}

                            {(activity.organization || activity.venue) && (
                              <div className="tp-activity-info-row">
                                {activity.organization && (
                                  <span>
                                    <FaBuilding />
                                    {activity.organization}
                                  </span>
                                )}
                                {activity.venue && (
                                  <span>
                                    <FaMapMarkerAlt />
                                    {activity.venue}
                                  </span>
                                )}
                              </div>
                            )}

                            <div className="tp-activity-card-footer">
                              <Button
                                type="button"
                                className="tp-view-activity-button"
                                onClick={() => openActivity(activity)}
                              >
                                <FaEye /> View Activity
                              </Button>

                              {renderSocialLinks(
                                activity.socialMedia,
                                "tp-activity-social"
                              )}
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                    );
                  })}
                </Row>

                {totalPages > 1 && (
                  <div className="d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2 tp-pagination-wrapper">
                    <span className="tp-pagination-summary">
                      Showing {indexOfFirstItem + 1} to{" "}
                      {Math.min(
                        indexOfFirstItem + itemsPerPage,
                        filteredActivities.length
                      )}{" "}
                      of {filteredActivities.length} activities
                    </span>

                    <Pagination>
                      <Pagination.First
                        disabled={currentPage === 1}
                        onClick={() => handlePageChange(1)}
                      />
                      <Pagination.Prev
                        disabled={currentPage === 1}
                        onClick={() =>
                          handlePageChange(Math.max(1, currentPage - 1))
                        }
                      />
                      {Array.from({ length: totalPages }, (_, index) => {
                        const pageNumber = index + 1;
                        return (
                          <Pagination.Item
                            key={pageNumber}
                            active={pageNumber === currentPage}
                            onClick={() => handlePageChange(pageNumber)}
                          >
                            {pageNumber}
                          </Pagination.Item>
                        );
                      })}
                      <Pagination.Next
                        disabled={currentPage === totalPages}
                        onClick={() =>
                          handlePageChange(
                            Math.min(totalPages, currentPage + 1)
                          )
                        }
                      />
                      <Pagination.Last
                        disabled={currentPage === totalPages}
                        onClick={() => handlePageChange(totalPages)}
                      />
                    </Pagination>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Bottom Institutional Banner */}
          <div className="tp-cta-banner">
            <div className="tp-cta-copy">
              <span className="tp-cta-badge">Career Readiness Focus</span>
              <h3>Consistent Industry Exposure Across Every Semester</h3>
              <p>
                Students are encouraged to actively participate in CDC technical
                sessions, aptitude bootcamps, and recruiter interactions to
                strengthen employability and stay ahead in campus recruitment
                processes.
              </p>
            </div>

            <div className="tp-cta-actions">
              <Link
                to="/Placements/PlacementsRecords"
                className="tp-cta-btn is-gold"
              >
                Placement Records <FaArrowRight />
              </Link>
              <Link
                to="/Placements/OurRecruiters"
                className="tp-cta-btn is-outline"
              >
                Our Recruiters
              </Link>
              <Link
                to="/placements/training-internship"
                className="tp-cta-btn is-outline"
              >
                Training &amp; Internship
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Activity Detail Modal */}
      <Modal
        show={showModal}
        onHide={closeModal}
        size="xl"
        centered
        scrollable
        className="tp-public-detail-modal"
      >
        {selectedActivity && (
          <>
            <Modal.Header closeButton>
              <div>
                <small>Training &amp; Placement Activity</small>
                <Modal.Title>{selectedActivity.title}</Modal.Title>
              </div>
            </Modal.Header>

            <Modal.Body>
              <Row className="g-4">
                <Col lg={6}>
                  {selectedActivity.image ? (
                    <img
                      className="tp-detail-main-image"
                      src={selectedActivity.image}
                      alt={selectedActivity.imageAlt || selectedActivity.title}
                    />
                  ) : (
                    <div className="tp-detail-no-image">
                      <FaImages />
                    </div>
                  )}
                </Col>

                <Col lg={6}>
                  <div className="tp-detail-content">
                    <span
                      className={`tp-detail-category ${getCategorySlug(
                        selectedActivity.category
                      )}`}
                    >
                      {getCategoryLabel(selectedActivity.category)}
                    </span>

                    <h2>{selectedActivity.title}</h2>

                    <div className="tp-detail-meta">
                      <div>
                        <FaCalendarAlt />
                        <div>
                          <strong>Date</strong>
                          <span>
                            {formatDate(selectedActivity.activityDate)}
                          </span>
                        </div>
                      </div>

                      {selectedActivity.venue && (
                        <div>
                          <FaMapMarkerAlt />
                          <div>
                            <strong>Venue</strong>
                            <span>{selectedActivity.venue}</span>
                          </div>
                        </div>
                      )}

                      {selectedActivity.organization && (
                        <div>
                          <FaBuilding />
                          <div>
                            <strong>Organization</strong>
                            <span>{selectedActivity.organization}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {selectedActivity.description && (
                      <div className="tp-detail-description">
                        <h4>About the Activity</h4>
                        <p>{selectedActivity.description}</p>
                      </div>
                    )}

                    {renderSocialLinks(
                      selectedActivity.socialMedia,
                      "tp-detail-social"
                    )}
                  </div>
                </Col>
              </Row>

              {activeGallery.length > 0 && (
                <div className="tp-detail-gallery">
                  <div className="tp-detail-gallery-heading">
                    <div>
                      <span>Activity Photos ({activeGallery.length})</span>
                      <h3>Event Gallery</h3>
                    </div>
                    <FaImages />
                  </div>

                  <div className="tp-detail-gallery-grid">
                    {activeGallery.map((item, index) => (
                      <button
                        type="button"
                        key={item.publicId || `${item.url}-${index}`}
                        onClick={() => setLightboxIndex(index)}
                        aria-label={`Open gallery image ${index + 1}`}
                      >
                        <img
                          src={item.url}
                          alt={
                            item.alt ||
                            `${selectedActivity.title} ${index + 1}`
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </Modal.Body>

            <Modal.Footer>
              <div className="tp-modal-nav">
                <button
                  type="button"
                  className="tp-modal-nav-btn"
                  disabled={selectedModalIndex <= 0}
                  onClick={() => {
                    if (selectedModalIndex > 0) {
                      setSelectedActivity(
                        filteredActivities[selectedModalIndex - 1]
                      );
                      setLightboxIndex(null);
                    }
                  }}
                >
                  <FaChevronLeft /> Previous
                </button>
                <span className="tp-modal-pos">
                  {selectedModalIndex >= 0
                    ? `${selectedModalIndex + 1} of ${filteredActivities.length}`
                    : ""}
                </span>
                <button
                  type="button"
                  className="tp-modal-nav-btn"
                  disabled={
                    selectedModalIndex < 0 ||
                    selectedModalIndex >= filteredActivities.length - 1
                  }
                  onClick={() => {
                    if (
                      selectedModalIndex >= 0 &&
                      selectedModalIndex < filteredActivities.length - 1
                    ) {
                      setSelectedActivity(
                        filteredActivities[selectedModalIndex + 1]
                      );
                      setLightboxIndex(null);
                    }
                  }}
                >
                  Next <FaChevronRight />
                </button>
              </div>

              <Button
                variant="secondary"
                className="tp-modal-close-btn"
                onClick={closeModal}
              >
                Close
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>

      {/* Gallery Image Lightbox */}
      {lightboxIndex !== null && activeGallery[lightboxIndex] && (
        <div
          className="tp-gallery-lightbox"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            className="tp-gallery-lightbox-close"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close gallery viewer"
          >
            <FaTimes />
          </button>

          {activeGallery.length > 1 && (
            <button
              type="button"
              className="tp-gallery-lightbox-nav is-prev"
              onClick={handlePrevImage}
              aria-label="Previous image"
            >
              <FaChevronLeft />
            </button>
          )}

          <img
            src={activeGallery[lightboxIndex].url}
            alt={
              activeGallery[lightboxIndex].alt ||
              selectedActivity?.title ||
              "Activity gallery"
            }
            onClick={(event) => event.stopPropagation()}
          />

          {activeGallery.length > 1 && (
            <button
              type="button"
              className="tp-gallery-lightbox-nav is-next"
              onClick={handleNextImage}
              aria-label="Next image"
            >
              <FaChevronRight />
            </button>
          )}
        </div>
      )}
    </main>
  );
};

export default TrainingPlacementActivity;

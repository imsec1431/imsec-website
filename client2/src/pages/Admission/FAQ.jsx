import React, { useEffect, useMemo, useState } from "react";
import { Alert, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaMinus,
  FaPlus,
  FaQuestionCircle,
  FaSearch,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";

import { getPublicFAQ } from "../../services/faqPublicService.js";

import "./FAQ.css";

const FAQ = () => {
  /* =========================================================
     STATE
  ========================================================= */

  const [faqData, setFaqData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [activeIndex, setActiveIndex] = useState(null);

  const [activeCategory, setActiveCategory] = useState("All");

  const [searchText, setSearchText] = useState("");

  /* =========================================================
     LOAD PUBLIC FAQ
  ========================================================= */

  const loadFAQ = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublicFAQ();

      if (!response?.success) {
        throw new Error(response?.message || "Unable to load FAQ.");
      }

      setFaqData(response.data || null);
    } catch (err) {
      console.error("Public FAQ error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load frequently asked questions.",
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     INITIAL LOAD
  ========================================================= */

  useEffect(() => {
    loadFAQ();
  }, []);

  /* =========================================================
     CATEGORY COUNTS & FILTERED FAQS
  ========================================================= */

  const categoryCounts = useMemo(() => {
    const counts = { All: faqData?.faqs?.length || 0 };
    for (const item of faqData?.faqs || []) {
      if (item.category) {
        counts[item.category] = (counts[item.category] || 0) + 1;
      }
    }
    return counts;
  }, [faqData]);

  const filteredFAQs = useMemo(() => {
    if (!faqData?.faqs) {
      return [];
    }

    const search = searchText.trim().toLowerCase();

    return faqData.faqs.filter((item) => {
      const categoryMatch =
        activeCategory === "All" || item.category === activeCategory;

      const searchMatch =
        !search ||
        item.question?.toLowerCase().includes(search) ||
        item.answer?.toLowerCase().includes(search);

      return categoryMatch && searchMatch;
    });
  }, [faqData, activeCategory, searchText]);

  /* =========================================================
     TOGGLE FAQ
  ========================================================= */

  const handleToggle = (index) => {
    setActiveIndex((previous) => (previous === index ? null : index));
  };

  /* =========================================================
     CATEGORY CHANGE
  ========================================================= */

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setActiveIndex(null);
  };

  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {
    return (
      <div className="publicFaqPage">
        <div className="publicFaqLoading">
          <Spinner animation="border" />

          <p>Loading frequently asked questions...</p>
        </div>
      </div>
    );
  }

  /* =========================================================
     ERROR
  ========================================================= */

  if (error) {
    return (
      <div className="publicFaqPage">
        <div className="publicFaqError">
          <Alert variant="danger">{error}</Alert>
          <button
            type="button"
            className="publicFaqRetryBtn"
            onClick={loadFAQ}
          >
            <FaSyncAlt /> Retry
          </button>
        </div>
      </div>
    );
  }

  /* =========================================================
     NOT PUBLISHED
  ========================================================= */

  if (!faqData) {
    return (
      <div className="publicFaqPage">
        <div className="publicFaqContainer">
          <div className="publicFaqEmpty">
            <div className="publicFaqEmptyIcon">
              <FaQuestionCircle />
            </div>

            <span>ADMISSIONS</span>

            <h2>Frequently Asked Questions</h2>

            <p>FAQ information is currently unavailable.</p>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     CATEGORIES
  ========================================================= */

  const categories = ["All", ...(faqData.categories || [])];
  const totalQuestions = faqData.faqs?.length || 0;
  const totalCategories = (faqData.categories || []).length;

  const scrollToFaqMain = () => {
    const target = document.getElementById("faq-main-section");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  /* =========================================================
     PAGE
  ========================================================= */

  return (
    <div className="publicFaqPage">
      {/* =====================================================
          HERO / FIRST SECTION (Solid Navy #002147 + Gold Accent)
      ===================================================== */}

      <section className="publicFaqHero" aria-labelledby="public-faq-title">
        <div className="publicFaqHeroGrid">
          <div className="publicFaqHeroContent">
            <span className="publicFaqEyebrow">
              {faqData.heroLabel || "Admissions • Helpdesk"}
            </span>

            <h1 id="public-faq-title">
              {faqData.heroTitle ||
                faqData.title ||
                "Frequently Asked Questions"}
            </h1>

            <p className="publicFaqHeroSubtitle">
              Admission Queries, Fees, Scholarships &amp; Campus Guidance
            </p>

            <p className="publicFaqHeroLead">
              {faqData.heroDescription ||
                faqData.subtitle ||
                "Find clear answers to common questions about admissions, programmes, scholarships, fee payment, and student facilities at IMS Engineering College."}
            </p>

            <div className="publicFaqHeroActions">
              <button
                type="button"
                className="publicFaqHeroBtn is-primary"
                onClick={scrollToFaqMain}
              >
                <span>Browse Questions</span>
                <FaArrowRight aria-hidden="true" />
              </button>

              <Link
                to="/Admissions/AdmissionsProcess"
                className="publicFaqHeroBtn is-secondary"
              >
                Admission Process
              </Link>

              <Link
                to="/Admissions/ApplyforAdmission"
                className="publicFaqHeroBtn is-secondary"
              >
                Apply Now
              </Link>

              <Link
                to="/Admissions/FeeStructure"
                className="publicFaqHeroBtn is-secondary"
              >
                Fee Structure
              </Link>
            </div>
          </div>

          <aside className="publicFaqHeroPanel" aria-label="FAQ overview">
            <div className="publicFaqHeroPanelHeader">
              <span className="publicFaqHeroPanelKicker">
                Knowledge Centre
              </span>
              <h2>FAQ Snapshot</h2>
            </div>

            <div className="publicFaqHeroStats">
              <div className="publicFaqHeroStat">
                <strong>{totalQuestions}</strong>
                <span>Total Questions</span>
              </div>
              <div className="publicFaqHeroStat">
                <strong>{totalCategories}</strong>
                <span>Topic Categories</span>
              </div>
              <div className="publicFaqHeroStat">
                <strong>{filteredFAQs.length}</strong>
                <span>Showing Now</span>
              </div>
            </div>

            <p className="publicFaqHeroPanelNote">
              Use the search bar or category filters below to quickly locate
              verified answers across admissions, academics, and student life.
            </p>
          </aside>
        </div>
      </section>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main id="faq-main-section" className="publicFaqMain">
        <div className="publicFaqContainer">
          {/* =================================================
              SEARCH
          ================================================= */}

          <div className="publicFaqSearch">
            <div className="publicFaqSearchIcon" aria-hidden="true">
              <FaSearch />
            </div>

            <input
              type="text"
              value={searchText}
              onChange={(event) => {
                setSearchText(event.target.value);
                setActiveIndex(null);
              }}
              placeholder="Search frequently asked questions..."
              aria-label="Search FAQ"
            />

            {searchText && (
              <button
                type="button"
                className="publicFaqSearchClear"
                onClick={() => {
                  setSearchText("");
                  setActiveIndex(null);
                }}
                aria-label="Clear search"
              >
                <FaTimes />
              </button>
            )}
          </div>

          {/* =================================================
              CATEGORIES
          ================================================= */}

          <div className="publicFaqCategories">
            {categories.map((category) => (
              <button
                type="button"
                key={category}
                className={
                  activeCategory === category
                    ? "publicFaqCategory active"
                    : "publicFaqCategory"
                }
                onClick={() => handleCategoryChange(category)}
              >
                <span>{category}</span>
                {typeof categoryCounts[category] === "number" && (
                  <span className="publicFaqCategoryCount">
                    {categoryCounts[category]}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* =================================================
              FAQ HEADER
          ================================================= */}

          <div className="publicFaqHeading">
            <div>
              <span>KNOWLEDGE CENTRE</span>

              <h2>{faqData.title || "Frequently Asked Questions"}</h2>
            </div>

            <div className="publicFaqCount">
              {filteredFAQs.length}
              <span>
                {filteredFAQs.length === 1 ? " Question" : " Questions"}
              </span>
            </div>
          </div>

          {/* =================================================
              FAQ LIST
          ================================================= */}

          {filteredFAQs.length > 0 ? (
            <div className="publicFaqList">
              {filteredFAQs.map((item, index) => {
                const isOpen = activeIndex === index;

                return (
                  <article
                    className={isOpen ? "publicFaqItem open" : "publicFaqItem"}
                    key={item._id || `${item.question}-${index}`}
                  >
                    {/* ===================================
                          QUESTION
                      =================================== */}

                    <button
                      type="button"
                      className="publicFaqQuestion"
                      onClick={() => handleToggle(index)}
                      aria-expanded={isOpen}
                    >
                      <span className="publicFaqQuestionNumber">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="publicFaqQuestionText">
                        {item.question}
                      </span>

                      {item.category && (
                        <span className="publicFaqItemCategory">
                          {item.category}
                        </span>
                      )}

                      <span className="publicFaqToggle" aria-hidden="true">
                        {isOpen ? <FaMinus /> : <FaPlus />}
                      </span>
                    </button>

                    {/* ===================================
                          ANSWER
                      =================================== */}

                    {isOpen && (
                      <div className="publicFaqAnswerWrapper">
                        <div className="publicFaqAnswer">
                          <div className="publicFaqAnswerLine" />

                          <p>{item.answer}</p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            /* =============================================
               NO RESULTS
            ============================================= */

            <div className="publicFaqNoResults">
              <div className="publicFaqNoResultsIcon">
                <FaQuestionCircle />
              </div>

              <h3>No questions found</h3>

              <p>
                {searchText
                  ? `No FAQ matches "${searchText}".`
                  : "There are no questions in this category."}
              </p>

              {(searchText || activeCategory !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchText("");
                    setActiveCategory("All");
                    setActiveIndex(null);
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}

          {/* =================================================
              BOTTOM INFORMATION
          ================================================= */}

          <section className="publicFaqHelp">
            <div className="publicFaqHelpLeft">
              <div className="publicFaqHelpIcon" aria-hidden="true">
                <FaQuestionCircle />
              </div>

              <div>
                <h3>Still have a question?</h3>

                <p>
                  If you cannot find the information you are looking for, please
                  contact the college for further assistance.
                </p>
              </div>
            </div>

            <Link to="/about/ContactUs" className="publicFaqHelpBtn">
              Contact Us <FaArrowRight />
            </Link>
          </section>
        </div>
      </main>
    </div>
  );
};

export default FAQ;

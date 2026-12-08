import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { Alert, Spinner } from "react-bootstrap";
import {
  FaArrowRight,
  FaAward,
  FaBuilding,
  FaCheckCircle,
  FaCreditCard,
  FaGraduationCap,
  FaInfoCircle,
  FaPrint,
  FaRupeeSign,
  FaSyncAlt,
} from "react-icons/fa";

import { getPublicFeeStructure } from "../../admin/services/feeStructurePublicService.js";

import "./FeeStructure.css";

const FeeStructure = () => {
  const [feeStructure, setFeeStructure] = useState(null);
  const [selectedCourseIndex, setSelectedCourseIndex] = useState("all");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  /* =======================================================
     LOAD DATA
  ======================================================= */

  const loadFeeStructure = async () => {
    try {
      setLoading(true);

      setError("");

      const response = await getPublicFeeStructure();

      // console.log("Public Fee Structure:", response);

      if (!response?.success) {
        throw new Error(response?.message || "Unable to load fee structure.");
      }

      setFeeStructure(response.data || null);
    } catch (err) {
      console.error("Public Fee Structure Error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load fee structure.",
      );
    } finally {
      setLoading(false);
    }
  };

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    loadFeeStructure();
  }, []);

  const courses = useMemo(() => feeStructure?.courses || [], [feeStructure]);

  const visibleCourses = useMemo(() => {
    if (selectedCourseIndex === "all") {
      return courses.map((course, index) => ({ course, originalIndex: index }));
    }
    const chosen = courses[Number(selectedCourseIndex)];
    if (!chosen) {
      return courses.map((course, index) => ({ course, originalIndex: index }));
    }
    return [{ course: chosen, originalIndex: Number(selectedCourseIndex) }];
  }, [courses, selectedCourseIndex]);

  const quickNavSections = useMemo(() => {
    if (!feeStructure) return [];
    const sections = [{ id: "fee-programmes", label: "Programme Fees" }];
    if (feeStructure.hostels?.length) {
      sections.push({ id: "fee-hostel", label: "Hostel Fee" });
    }
    if (feeStructure.paymentOptions?.length) {
      sections.push({ id: "fee-payment", label: "Payment Options" });
    }
    if (feeStructure.scholarships?.length) {
      sections.push({ id: "fee-scholarships", label: "Scholarships" });
    }
    if (feeStructure.educationLoans?.length) {
      sections.push({ id: "fee-loans", label: "Education Loans" });
    }
    if (feeStructure.importantNotes?.length) {
      sections.push({ id: "fee-notes", label: "Important Notes" });
    }
    return sections;
  }, [feeStructure]);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <div className="publicFeePage">
        <div className="publicFeeLoading">
          <Spinner animation="border" />

          <p>Loading Fee Structure...</p>
        </div>
      </div>
    );
  }

  /* =======================================================
     ERROR
  ======================================================= */

  if (error && !feeStructure) {
    return (
      <div className="publicFeePage">
        <div className="publicFeeError">
          <Alert variant="danger">{error}</Alert>
          <button
            type="button"
            className="publicFeeRetryBtn"
            onClick={loadFeeStructure}
          >
            <FaSyncAlt /> Retry
          </button>
        </div>
      </div>
    );
  }

  /* =======================================================
     NOT PUBLISHED
  ======================================================= */

  if (!feeStructure) {
    return (
      <div className="publicFeePage">
        <div className="publicFeeContainer">
          <div className="publicFeeEmpty">
            <div className="publicFeeEmptyIcon">
              <FaRupeeSign />
            </div>

            <span>ADMISSIONS</span>

            <h1>Fee Structure</h1>

            <p>
              The fee structure is currently unavailable. Please check back
              later.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="publicFeePage">
      {/* =================================================
          HERO
      ================================================= */}

      <section className="publicFeeHero" aria-labelledby="fee-hero-title">
        <div className="publicFeeHeroContainer">
          <div className="publicFeeHeroContent">
            <span className="publicFeeEyebrow">
              {feeStructure.heroLabel || "Admissions • Fee Schedule"}
            </span>

            <h1 id="fee-hero-title">
              {feeStructure.heroTitle || feeStructure.title || "Fee Structure"}
            </h1>

            <p>
              {feeStructure.heroDescription ||
                feeStructure.subtitle ||
                "Explore the programme-wise tuition fee schedule, hostel accommodation charges, payment methods, and scholarship details at IMS Engineering College."}
            </p>

            <div className="publicFeeHeroActions">
              <button
                type="button"
                className="publicFeeHeroBtn is-primary"
                onClick={() => scrollToSection("fee-programmes")}
              >
                <span>Programme Fees</span>
                <FaArrowRight aria-hidden="true" />
              </button>

              {feeStructure.hostels?.length > 0 && (
                <button
                  type="button"
                  className="publicFeeHeroBtn is-secondary"
                  onClick={() => scrollToSection("fee-hostel")}
                >
                  Hostel Fee
                </button>
              )}

              <Link
                to="/Admissions/PaymentProcedure"
                className="publicFeeHeroBtn is-secondary"
              >
                Payment Procedure
              </Link>

              <Link
                to="/Admissions/ApplyforAdmission"
                className="publicFeeHeroBtn is-secondary"
              >
                Apply Online
              </Link>
            </div>
          </div>

          <aside
            className="publicFeeHeroPanel"
            aria-label="Fee Structure Snapshot"
          >
            <div className="publicFeeHeroPanelHead">
              <span>Fee Overview</span>
              <span className="publicFeeHeroPanelPill">
                {feeStructure.academicYear || "Official Schedule"}
              </span>
            </div>

            <div className="publicFeeHeroPanelStats">
              <div className="publicFeePanelStat">
                <strong>{courses.length}</strong>
                <span>Programmes</span>
              </div>
              <div className="publicFeePanelStat">
                <strong>{feeStructure.hostels?.length || 0}</strong>
                <span>Hostel Options</span>
              </div>
              <div className="publicFeePanelStat">
                <strong>{quickNavSections.length}</strong>
                <span>Sections</span>
              </div>
            </div>

            <p className="publicFeeHeroPanelNote">
              Review year-wise tuition particulars, hostel facilities, accepted
              payment modes, and scholarship policies for the{" "}
              {feeStructure.academicYear || "current"} academic session.
            </p>
          </aside>
        </div>
      </section>

      <div className="publicFeeContainer">
        {/* =================================================
            QUICK NAVIGATION BAR
        ================================================= */}

        <div className="publicFeeQuickBar" aria-label="Fee sections navigation">
          <div className="publicFeeQuickLinks">
            {quickNavSections.map((item) => (
              <button
                key={item.id}
                type="button"
                className="publicFeeQuickPill"
                onClick={() => scrollToSection(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="publicFeePrintBtn"
            onClick={() => window.print()}
          >
            <FaPrint /> Print / Save PDF
          </button>
        </div>

        {/* =================================================
            GENERAL NOTE
        ================================================= */}

        {feeStructure.note && (
          <div className="publicFeeNotice">
            <div className="publicFeeNoticeIcon">
              <FaInfoCircle />
            </div>

            <div>
              <strong>Important Information</strong>

              <p>{feeStructure.note}</p>
            </div>
          </div>
        )}

        {/* =================================================
            COURSE FEES
        ================================================= */}

        <section id="fee-programmes" className="publicFeeSection">
          <div className="publicFeeSectionTop">
            <div className="publicFeeSectionHeading">
              <span>01</span>

              <div>
                <small>PROGRAMMES</small>

                <h2>Programme Fee Structure</h2>
              </div>
            </div>

            {courses.length > 1 && (
              <div
                className="publicCourseFilterBar"
                role="tablist"
                aria-label="Filter fee structure by programme"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCourseIndex === "all"}
                  className={`publicCourseFilterBtn ${
                    selectedCourseIndex === "all" ? "is-active" : ""
                  }`}
                  onClick={() => setSelectedCourseIndex("all")}
                >
                  All Programmes ({courses.length})
                </button>
                {courses.map((course, idx) => (
                  <button
                    key={course._id || idx}
                    type="button"
                    role="tab"
                    aria-selected={String(selectedCourseIndex) === String(idx)}
                    className={`publicCourseFilterBtn ${
                      String(selectedCourseIndex) === String(idx)
                        ? "is-active"
                        : ""
                    }`}
                    onClick={() => setSelectedCourseIndex(String(idx))}
                  >
                    {course.courseName}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="publicCourseList">
            {visibleCourses.map(({ course, originalIndex }) => (
              <article
                className="publicCourseCard"
                key={course._id || originalIndex}
              >
                {/* COURSE HEADER */}

                <div className="publicCourseHeader">
                  <div>
                    <span>
                      PROGRAMME {String(originalIndex + 1).padStart(2, "0")}
                    </span>

                    <h3>{course.courseName}</h3>
                  </div>

                  <div className="publicCourseDuration">
                    <small>DURATION</small>

                    <strong>{course.years} Years</strong>
                  </div>
                </div>

                {/* FEE TABLE */}

                {course.feeRows && course.feeRows.length > 0 ? (
                  <div className="publicFeeTableWrapper">
                    <table className="publicFeeTable">
                      <thead>
                        <tr>
                          <th>Particulars</th>

                          {(course.feeRows?.[0]?.amounts || []).map(
                            (_, yearIndex) => (
                              <th key={yearIndex}>Year {yearIndex + 1}</th>
                            ),
                          )}
                        </tr>
                      </thead>

                      <tbody>
                        {(course.feeRows || []).map((row, rowIndex) => (
                          <tr key={row._id || rowIndex}>
                            <td>{row.particulars}</td>

                            {(row.amounts || []).map((amount, amountIndex) => (
                              <td key={amountIndex}>{amount || "—"}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="publicFeeNoData">
                    Fee details are currently unavailable.
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* =================================================
            HOSTEL
        ================================================= */}

        {feeStructure.hostels && feeStructure.hostels.length > 0 && (
          <section id="fee-hostel" className="publicFeeSection">
            <div className="publicFeeSectionHeading">
              <span>02</span>

              <div>
                <small>CAMPUS ACCOMMODATION</small>

                <h2>Hostel Fee</h2>
              </div>
            </div>

            <div className="publicHostelGrid">
              {feeStructure.hostels.map((hostel, hostelIndex) => (
                <article
                  className="publicHostelCard"
                  key={hostel._id || hostelIndex}
                >
                  <div className="publicHostelHeader">
                    <div className="publicHostelIcon">
                      <FaBuilding />
                    </div>

                    <div>
                      <h3>{hostel.hostelName}</h3>

                      <span>{hostel.locationLabel}</span>
                    </div>
                  </div>

                  <div className="publicHostelRows">
                    {(hostel.rows || []).map((row, rowIndex) => (
                      <div
                        className="publicHostelRow"
                        key={row._id || rowIndex}
                      >
                        <span>{row.title}</span>

                        <strong>{row.amount}</strong>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* =================================================
            PAYMENT OPTIONS
        ================================================= */}

        {feeStructure.paymentOptions &&
          feeStructure.paymentOptions.length > 0 && (
            <section id="fee-payment" className="publicFeeSection">
              <div className="publicFeeSectionHeading">
                <span>03</span>

                <div>
                  <small>PAYMENT</small>

                  <h2>Payment Options</h2>
                </div>
              </div>

              <div className="publicPaymentGrid">
                {feeStructure.paymentOptions.map((option, index) => (
                  <div className="publicPaymentCard" key={option._id || index}>
                    <div className="publicPaymentBadge">
                      <FaCreditCard />
                      <span>{String(index + 1).padStart(2, "0")}</span>
                    </div>

                    <strong>{option.title}</strong>
                  </div>
                ))}
              </div>
            </section>
          )}

        {/* =================================================
            SCHOLARSHIPS
        ================================================= */}

        {feeStructure.scholarships && feeStructure.scholarships.length > 0 && (
          <section id="fee-scholarships" className="publicFeeSection">
            <div className="publicFeeSectionHeading">
              <span>04</span>

              <div>
                <small>FINANCIAL SUPPORT</small>

                <h2>Scholarships</h2>
              </div>
            </div>

            <div className="publicContentGrid">
              {feeStructure.scholarships.map((item, index) => (
                <article className="publicContentCard" key={item._id || index}>
                  <div className="publicContentTop">
                    <div className="publicContentNumber">
                      {String(index + 1).padStart(2, "0")}
                    </div>
                    <FaAward className="publicContentBgIcon" />
                  </div>

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* =================================================
            EDUCATION LOAN
        ================================================= */}

        {feeStructure.educationLoans &&
          feeStructure.educationLoans.length > 0 && (
            <section id="fee-loans" className="publicFeeSection">
              <div className="publicFeeSectionHeading">
                <span>05</span>

                <div>
                  <small>FINANCIAL ASSISTANCE</small>

                  <h2>Education Loans</h2>
                </div>
              </div>

              <div className="publicContentGrid">
                {feeStructure.educationLoans.map((item, index) => (
                  <article
                    className="publicContentCard"
                    key={item._id || index}
                  >
                    <div className="publicContentTop">
                      <div className="publicContentNumber">
                        {String(index + 1).padStart(2, "0")}
                      </div>
                      <FaGraduationCap className="publicContentBgIcon" />
                    </div>

                    <h3>{item.title}</h3>

                    <p>{item.description}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

        {/* =================================================
            IMPORTANT NOTES
        ================================================= */}

        {feeStructure.importantNotes &&
          feeStructure.importantNotes.length > 0 && (
            <section id="fee-notes" className="publicFeeSection">
              <div className="publicFeeSectionHeading">
                <span>06</span>

                <div>
                  <small>PLEASE NOTE</small>

                  <h2>Important Notes</h2>
                </div>
              </div>

              <div className="publicNotesCard">
                {feeStructure.importantNotes.map((note, index) => (
                  <div className="publicNoteRow" key={index}>
                    <span>
                      <FaCheckCircle />
                    </span>

                    <p>{note}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

        {/* =================================================
            FOOTER NOTE
        ================================================= */}

        <div className="publicFeeFooter">
          <strong>IMS Engineering College</strong>

          <p>Please verify the applicable fee before making any payment.</p>
        </div>
      </div>
    </div>
  );
};

export default FeeStructure;

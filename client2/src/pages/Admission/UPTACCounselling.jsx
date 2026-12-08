import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaFilePdf,
  FaDownload,
  FaExternalLinkAlt,
  FaUniversity,
  FaCheckCircle,
  FaClipboardList,
  FaArrowRight,
  FaTimes,
  FaGraduationCap,
  FaUserCheck,
  FaListOl,
  FaBuilding,
} from "react-icons/fa";

import {
  getPublicUptacCounselling,
  getUptacPdfViewUrl,
  getUptacPdfDownloadUrl,
} from "../../services/uptacCounsellingService";

import "./UPTACCounselling.css";

const counsellingSteps = [
  {
    icon: <FaClipboardList />,
    title: "Online Registration",
    description:
      "Register on the official UPTAC counselling portal and upload required academic and category documents for verification.",
  },
  {
    icon: <FaListOl />,
    title: "Choice Filling & Locking",
    description:
      "Select IMS Engineering College, Ghaziabad and preferred branches in order of priority and lock choices before deadline.",
  },
  {
    icon: <FaUserCheck />,
    title: "Seat Allotment",
    description:
      "Review round-wise seat allotment results, confirm willingness (Freeze/Float), and pay the seat acceptance fee online.",
  },
  {
    icon: <FaBuilding />,
    title: "Campus Reporting",
    description:
      "Report physically at the IMSEC campus with original documents and allotment letter to complete admission formalities.",
  },
];

const requiredDocuments = [
  "UPTAC Seat Allotment Letter & Fee Receipt",
  "JEE Main / CUET / Entrance Admit & Score Card",
  "Class 10th & 12th Marksheets and Passing Certificates",
  "Transfer / Migration & Character Certificate (Original)",
  "Category / EWS / Domicile / Income Certificate (if applicable)",
  "Aadhaar Card & Recent Passport-Size Photographs",
];

const UPTACCounselling = () => {
  const [counselling, setCounselling] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPdf, setShowPdf] = useState(false);

  /* =====================================================
     LOAD PUBLIC DATA
  ===================================================== */

  useEffect(() => {
    let mounted = true;

    const loadCounselling = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getPublicUptacCounselling();

        if (!mounted) {
          return;
        }

        const data = response?.data || null;
        setCounselling(data);
      } catch (err) {
        console.error("UPTAC public loading error:", err);

        if (!mounted) {
          return;
        }

        setError(
          err?.response?.data?.message || "Unable to load UPTAC counselling.",
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadCounselling();

    return () => {
      mounted = false;
    };
  }, []);

  /* =====================================================
     PDF ACTIONS
  ===================================================== */

  const handleViewPdf = () => {
    if (!counselling?.pdfFile) {
      setError("UPTAC counselling PDF is not available.");
      return;
    }

    setError("");
    setShowPdf(true);
  };

  const handleClosePdf = () => {
    setShowPdf(false);
  };

  const handleDownloadPdf = () => {
    if (!counselling?.pdfFile) {
      setError("UPTAC counselling PDF is not available.");
      return;
    }

    setError("");

    const downloadUrl = getUptacPdfDownloadUrl();
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = counselling.pdfOriginalName || "UPTAC-Counselling.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOpenPdf = () => {
    if (!counselling?.pdfFile) {
      setError("UPTAC counselling PDF is not available.");
      return;
    }

    const viewUrl = getUptacPdfViewUrl();
    window.open(viewUrl, "_blank", "noopener,noreferrer");
  };

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  /* =====================================================
     HERO HELPER FOR LOADING / EMPTY STATES
  ===================================================== */

  const FallbackHero = ({ statusLabel = "Pending" }) => (
    <section className="uptacPublicHero" aria-labelledby="uptac-hero-title">
      <div className="uptacHeroGrid">
        <div className="uptacPublicHeroContent">
          <span className="uptacPublicHeroLabel">Admissions • UPTAC</span>
          <h1 id="uptac-hero-title">UPTAC Counselling</h1>
          <p>
            Official UPTAC counselling notification, seat allotment schedule,
            and reporting guidelines for admission to IMS Engineering College,
            Ghaziabad.
          </p>
        </div>

        <aside
          className="uptacHeroPanel"
          aria-label="UPTAC Counselling Snapshot"
        >
          <div className="uptacHeroPanelHead">
            <span>Counselling Overview</span>
            <span className="uptacHeroPanelPill">UPTAC Portal</span>
          </div>

          <div className="uptacHeroPanelStats">
            <div className="uptacPanelStat">
              <strong>{counsellingSteps.length}</strong>
              <span>Steps</span>
            </div>
            <div className="uptacPanelStat">
              <strong>{requiredDocuments.length}</strong>
              <span>Documents</span>
            </div>
            <div className="uptacPanelStat">
              <strong>{statusLabel}</strong>
              <span>Circular</span>
            </div>
          </div>

          <p className="uptacHeroPanelNote">
            Online registration, choice locking, round-wise seat allotment, and
            campus document verification details for prospective students.
          </p>
        </aside>
      </div>
    </section>
  );

  if (loading) {
    return (
      <main className="uptacPublicPage">
        <FallbackHero statusLabel="Loading" />
        <div className="uptacPublicLoading">
          <div className="uptacPublicSpinner" aria-hidden="true" />
          <h3>Loading UPTAC Counselling...</h3>
          <p>Please wait while we fetch the latest counselling notification.</p>
        </div>
      </main>
    );
  }

  if (error && !counselling) {
    return (
      <main className="uptacPublicPage">
        <FallbackHero statusLabel="Error" />
        <div className="uptacPublicMessage">
          <div className="uptacMessageIcon">
            <FaUniversity />
          </div>
          <h2>UPTAC Counselling</h2>
          <p>{error}</p>
        </div>
      </main>
    );
  }

  if (!counselling) {
    return (
      <main className="uptacPublicPage">
        <FallbackHero statusLabel="Pending" />
        <div className="uptacPublicMessage">
          <div className="uptacMessageIcon">
            <FaFilePdf />
          </div>
          <h2>UPTAC Counselling</h2>
          <p>The current UPTAC counselling notification is not available.</p>
        </div>
      </main>
    );
  }

  const pdfViewUrl = getUptacPdfViewUrl();

  return (
    <main className="uptacPublicPage">
      {/* =================================================
          HERO
      ================================================= */}
      <section className="uptacPublicHero" aria-labelledby="uptac-hero-title">
        <div className="uptacHeroGrid">
          <div className="uptacPublicHeroContent">
            <span className="uptacPublicHeroLabel">Admissions • UPTAC</span>

            <h1 id="uptac-hero-title">
              {counselling.title || "UPTAC Counselling"}
            </h1>

            <p>
              {counselling.description ||
                "View the latest UPTAC counselling notification, seat allotment process, and reporting requirements for IMS Engineering College, Ghaziabad."}
            </p>

            <div className="uptacHeroActions">
              <button
                type="button"
                className="uptacHeroBtn is-primary"
                onClick={() =>
                  scrollToSection(
                    counselling.pdfFile
                      ? "uptac-pdf-section"
                      : "uptac-steps-section",
                  )
                }
              >
                <span>
                  {counselling.pdfFile ? "Notification PDF" : "Counselling Steps"}
                </span>
                <FaArrowRight aria-hidden="true" />
              </button>

              <button
                type="button"
                className="uptacHeroBtn is-secondary"
                onClick={() => scrollToSection("uptac-steps-section")}
              >
                Counselling Roadmap
              </button>

              <Link
                to="/Admissions/AdmissionsProcess"
                className="uptacHeroBtn is-secondary"
              >
                Admission Process
              </Link>

              <Link
                to="/Admissions/ApplyforAdmission"
                className="uptacHeroBtn is-secondary"
              >
                Apply Online
              </Link>
            </div>
          </div>

          <aside
            className="uptacHeroPanel"
            aria-label="UPTAC Counselling Snapshot"
          >
            <div className="uptacHeroPanelHead">
              <span>Counselling Overview</span>
              <span className="uptacHeroPanelPill">
                {counselling.session || "Upcoming Session"}
              </span>
            </div>

            <div className="uptacHeroPanelStats">
              <div className="uptacPanelStat">
                <strong>{counsellingSteps.length}</strong>
                <span>Steps</span>
              </div>
              <div className="uptacPanelStat">
                <strong>{requiredDocuments.length}</strong>
                <span>Documents</span>
              </div>
              <div className="uptacPanelStat">
                <strong>{counselling.pdfFile ? "Ready" : "Pending"}</strong>
                <span>Circular</span>
              </div>
            </div>

            <p className="uptacHeroPanelNote">
              Follow the round-wise allotment guidelines, review the official
              circular below, and prepare original documents for campus
              reporting.
            </p>
          </aside>
        </div>
      </section>

      {/* =================================================
          PDF DOCUMENT SECTION
      ================================================= */}
      <section id="uptac-pdf-section" className="uptacPublicContent">
        {error && <div className="uptacPublicInlineError">{error}</div>}

        <div className="uptacPdfCard">
          <div className="uptacPdfHeader">
            <div className="uptacPdfTitle">
              <div className="uptacPdfIcon">
                <FaFilePdf />
              </div>

              <div>
                <span className="uptacDocTag">OFFICIAL DOCUMENT</span>
                <h2>UPTAC Counselling Notification</h2>
                <p>
                  {counselling.pdfOriginalName ||
                    "UPTAC Counselling Notification.pdf"}
                </p>
              </div>
            </div>

            <div className="uptacPdfButtons">
              {!showPdf ? (
                <button
                  type="button"
                  className="uptacOpenButton"
                  onClick={handleViewPdf}
                  disabled={!counselling.pdfFile}
                >
                  <FaFilePdf />
                  <span>Preview PDF</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="uptacOpenButton"
                  onClick={handleClosePdf}
                >
                  <FaTimes />
                  <span>Close Preview</span>
                </button>
              )}

              <button
                type="button"
                className="uptacOpenButton"
                onClick={handleOpenPdf}
                disabled={!counselling.pdfFile}
              >
                <FaExternalLinkAlt />
                <span>Open Tab</span>
              </button>

              <button
                type="button"
                className="uptacDownloadButton"
                onClick={handleDownloadPdf}
                disabled={!counselling.pdfFile}
              >
                <FaDownload />
                <span>Download PDF</span>
              </button>
            </div>
          </div>

          {!showPdf && (
            <div className="uptacPdfPreviewPlaceholder">
              <div className="uptacPdfPreviewIcon">
                <FaFilePdf />
              </div>

              <h3>Official UPTAC Counselling Notification</h3>

              <p>
                Click <strong>Preview PDF</strong> to read the complete UPTAC
                counselling schedule, round dates, and official instructions
                right here, or download a copy for offline reference.
              </p>

              <div className="uptacPreviewActions">
                <button
                  type="button"
                  className="uptacPreviewButton"
                  onClick={handleViewPdf}
                  disabled={!counselling.pdfFile}
                >
                  <FaFilePdf />
                  <span>Preview PDF Now</span>
                </button>

                <button
                  type="button"
                  className="uptacPreviewSecondaryBtn"
                  onClick={handleDownloadPdf}
                  disabled={!counselling.pdfFile}
                >
                  <FaDownload />
                  <span>Download Copy</span>
                </button>
              </div>
            </div>
          )}

          {showPdf && (
            <div className="uptacPdfViewer">
              <div className="uptacPdfViewerToolbar">
                <span>
                  {counselling.pdfOriginalName || "UPTAC Counselling.pdf"}
                </span>

                <div>
                  <button type="button" onClick={handleOpenPdf}>
                    <FaExternalLinkAlt />
                    Open
                  </button>

                  <button type="button" onClick={handleDownloadPdf}>
                    <FaDownload />
                    Download
                  </button>

                  <button type="button" onClick={handleClosePdf}>
                    <FaTimes />
                    Close
                  </button>
                </div>
              </div>

              <iframe
                src={pdfViewUrl}
                title="UPTAC Counselling Notification"
                className="uptacPdfFrame"
              />
            </div>
          )}
        </div>
      </section>

      {/* =================================================
          COUNSELLING PROCESS STEPS
      ================================================= */}
      <section id="uptac-steps-section" className="uptacStepsSection">
        <div className="uptacStepsCard">
          <div className="uptacSectionHeader">
            <span className="uptacSectionBadge">STEP-BY-STEP GUIDE</span>
            <h2>UPTAC Counselling Roadmap</h2>
            <p>
              Follow these key milestones from online registration to physical
              campus reporting at IMS Engineering College.
            </p>
          </div>

          <div className="uptacStepsGrid">
            {counsellingSteps.map((step, index) => (
              <div className="uptacStepCard" key={index}>
                <div className="uptacStepTop">
                  <div className="uptacStepIcon">{step.icon}</div>
                  <span className="uptacStepIndex">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h4>{step.title}</h4>
                <p>{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================
          DOCUMENTS CHECKLIST & IMPORTANT NOTICE
      ================================================= */}
      <section className="uptacInfoGridSection">
        <div className="uptacInfoGrid">
          <div className="uptacChecklistCard">
            <span className="uptacSectionBadge">REPORTING CHECKLIST</span>
            <h3>Documents Required at Reporting</h3>
            <ul className="uptacChecklist">
              {requiredDocuments.map((doc, index) => (
                <li key={index}>
                  <FaCheckCircle />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="uptacInformation">
            <div className="uptacInformationIcon">
              <FaUniversity />
            </div>

            <div>
              <span className="uptacSectionBadge">GUIDELINES</span>
              <h3>Important Counselling Instructions</h3>
              <p>
                Please refer to the official notification PDF above for exact
                eligibility criteria, AKTU counselling round dates, seat
                freezing/floating rules, and reporting schedule. Carry both
                original certificates and two sets of self-attested photocopies
                during physical verification.
              </p>

              <div className="uptacQuickMeta">
                <span>Admissions Helpline: 0120-4940000</span>
                <span>Email: admission@imsec.ac.in</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================
          CTA
      ================================================= */}
      <section className="uptacCtaSection">
        <div className="uptacCtaInner">
          <div className="uptacCtaIcon">
            <FaGraduationCap />
          </div>

          <span className="uptacCtaBadge">ADMISSIONS HELPDESK</span>

          <h2>Need Guidance With Admissions?</h2>

          <p>
            Explore our complete admission process, tuition fee structure, or
            apply online with dedicated support from our admissions team.
          </p>

          <div className="uptacCtaActions">
            <Link
              to="/Admissions/ApplyforAdmission"
              className="uptacCtaBtn primary"
            >
              Apply for Admission <FaArrowRight />
            </Link>
            <Link
              to="/Admissions/AdmissionsProcess"
              className="uptacCtaBtn secondary"
            >
              Admission Process <FaArrowRight />
            </Link>
            <Link
              to="/Admissions/FeeStructure"
              className="uptacCtaBtn secondary"
            >
              Fee Structure <FaArrowRight />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default UPTACCounselling;

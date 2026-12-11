import React, { useState } from "react";
import {
  FaArrowRight,
  FaBriefcase,
  FaBuilding,
  FaCalendarAlt,
  FaChalkboardTeacher,
  FaChartBar,
  FaChartLine,
  FaChevronLeft,
  FaChevronRight,
  FaCommentDots,
  FaGraduationCap,
  FaHandshake,
  FaLink,
  FaMoneyBillWave,
  FaProjectDiagram,
  FaQuoteLeft,
  FaTrophy,
  FaUsers,
} from "react-icons/fa";
import csdCampusBanner from "../CSD/csd-campus-banner.jpg";
import "../CSS/DepartmentPlacement.css";

const getInitials = (name) => {
  if (!name) return "ST";
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
};

const PlacementHero = ({ departmentName, shortLabel }) => (
  <section className="csdPlaceHero">
    <div className="csdPlaceHeroMedia">
      <img
        src={csdCampusBanner}
        alt="IMS Engineering College Campus"
        className="csdPlaceHeroImg"
      />
    </div>
    <div className="csdPlaceHeroSlash" aria-hidden="true" />
    <div className="csdPlaceHeroPanel">
      <div className="csdPlaceHeroText">
        <span className="csdPlaceEyebrow">CAREER &amp; PLACEMENTS</span>
        <h1>{departmentName}</h1>
        <p>Department of {shortLabel} | IMS Engineering College, Ghaziabad</p>
      </div>
    </div>
  </section>
);

export default function DepartmentPlacementView({
  departmentName,
  shortLabel,
  loading,
  error,
  placement,
}) {
  const [activeTab, setActiveTab] = useState("all");

  if (loading) {
    return (
      <div className="csdPlacePage">
        <PlacementHero departmentName={departmentName} shortLabel={shortLabel} />
        <div className="csdPlaceStateBox">Loading Placement Information...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="csdPlacePage">
        <PlacementHero departmentName={departmentName} shortLabel={shortLabel} />
        <div className="csdPlaceStateBox is-error">{error}</div>
      </div>
    );
  }

  if (!placement) {
    return (
      <div className="csdPlacePage">
        <PlacementHero departmentName={departmentName} shortLabel={shortLabel} />
        <div className="csdPlaceStateBox">
          <h3>Placement Information Coming Soon</h3>
          <p>
            Placement information for this department has not been published yet.
          </p>
        </div>
      </div>
    );
  }

  const stats = placement.placementStatistics || {};
  const recruiters = Array.isArray(placement.recruiters)
    ? placement.recruiters
    : [];
  const history = Array.isArray(placement.placementHistory)
    ? [...placement.placementHistory].sort((a, b) => Number(a.year) - Number(b.year))
    : [];
  const topPlacements = Array.isArray(placement.topPlacements)
    ? placement.topPlacements
    : [];
  const trainings = Array.isArray(placement.trainings)
    ? placement.trainings
    : [];
  const process = Array.isArray(placement.process) ? placement.process : [];
  const testimonials = Array.isArray(placement.testimonials)
    ? placement.testimonials
    : [];

  const tabs = [
    { key: "all", label: "All" },
    { key: "statistics", label: "Statistics" },
    { key: "recruiters", label: "Recruiters" },
    { key: "history", label: "Year-wise Statistics" },
    { key: "highest", label: "Highest Package" },
    { key: "training", label: "Training" },
    { key: "process", label: "Process" },
    { key: "experiences", label: "Experiences" },
  ];

  const kpiCards = [
    {
      icon: FaUsers,
      tone: "is-blue",
      value: stats.placementRate || "—",
      label: "Placement Record",
    },
    {
      icon: FaBuilding,
      tone: "is-orange",
      value: stats.offersReceived || `${recruiters.length || "—"}`,
      label: stats.offersReceived ? "Offers Received" : "Recruiters",
    },
    {
      icon: FaBriefcase,
      tone: "is-green",
      value: stats.highestPackage || "—",
      label: "Highest Package",
    },
    {
      icon: FaGraduationCap,
      tone: "is-purple",
      value: stats.averagePackage || "—",
      label: "Average Package",
    },
  ];

  const quickLinks = [
    { key: "process", label: "Placement Process", icon: FaProjectDiagram },
    { key: "training", label: "Training Activities", icon: FaChalkboardTeacher },
    { key: "statistics", label: "Placement Statistics", icon: FaChartLine },
    { key: "history", label: "Year-wise Records", icon: FaCalendarAlt },
    { key: "experiences", label: "Student Experiences", icon: FaUsers },
  ];

  const topAchiever = topPlacements[0] || null;

  return (
    <div className="csdPlacePage">
      <PlacementHero departmentName={departmentName} shortLabel={shortLabel} />

      <div className="csdPlaceIntroBar">
        <span className="csdPlaceIntroIcon" aria-hidden="true">
          <FaHandshake />
        </span>
        <h2>Placement</h2>
        <p>
          Career opportunities, industry collaborations and student success stories.
        </p>
      </div>

      <nav className="csdPlaceTabBar" aria-label="Placement Sections">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`csdPlaceTabItem ${activeTab === tab.key ? "is-active" : ""}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="csdPlaceKpiRow">
        {kpiCards.map((card, idx) => {
          const IconComp = card.icon;
          return (
            <div className="csdPlaceKpiBox" key={idx}>
              <span className={`csdPlaceKpiIcon ${card.tone}`} aria-hidden="true">
                <IconComp />
              </span>
              <div>
                <div className="csdPlaceKpiNum">{card.value}</div>
                <div className="csdPlaceKpiName">{card.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {activeTab === "all" && (
        <>
          <div className="csdPlaceBentoRow">
            {/* 1. Placement Statistics Chart */}
            <section className="csdPlaceCard">
              <div className="csdPlaceCardHead">
                <div className="csdPlaceCardHeadLeft">
                  <FaChartBar aria-hidden="true" />
                  <h3>Placement Statistics</h3>
                </div>
                <button
                  type="button"
                  className="csdPlaceViewAll"
                  onClick={() => setActiveTab("history")}
                >
                  <span>View</span>
                  <FaChevronRight aria-hidden="true" />
                </button>
              </div>
              {history.length > 0 ? (
                <div className="csdPlaceChartWrap">
                  {history.slice(-5).map((item, idx, arr) => {
                    const pct = Math.min(
                      Math.max(Number(item.percentage) || 0, 0),
                      100,
                    );
                    const isLatest = idx === arr.length - 1;
                    return (
                      <div className="csdPlaceBarCol" key={item._id || idx}>
                        <span className="csdPlaceBarVal">{pct}%</span>
                        <div
                          className={`csdPlaceBar ${isLatest ? "is-latest" : ""}`}
                          style={{ height: `${Math.max(pct * 1.3, 18)}px` }}
                        />
                        <span className="csdPlaceBarYear">{item.year}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="csdPlaceStateBox" style={{ padding: 20 }}>
                  Statistics will be updated soon.
                </div>
              )}
            </section>

            {/* 2. Our Recruiters */}
            <section className="csdPlaceCard">
              <div className="csdPlaceCardHead">
                <div className="csdPlaceCardHeadLeft">
                  <FaBuilding aria-hidden="true" />
                  <h3>Our Recruiters</h3>
                </div>
                <button
                  type="button"
                  className="csdPlaceViewAll"
                  onClick={() => setActiveTab("recruiters")}
                >
                  <span>View All</span>
                  <FaArrowRight aria-hidden="true" />
                </button>
              </div>
              {recruiters.length > 0 ? (
                <div className="csdPlaceRecruitersMini">
                  {recruiters.slice(0, 8).map((rec, idx) => (
                    <div className="csdPlaceRecruiterPill" key={rec._id || idx}>
                      <FaBuilding aria-hidden="true" />
                      <span>{rec.companyName}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="csdPlaceStateBox" style={{ padding: 20 }}>
                  Recruiters list will appear here.
                </div>
              )}
            </section>

            {/* 3. Highest & Average Package */}
            <div className="csdPlaceStackCol">
              <div className="csdPlaceHighlightBox">
                <div className="csdPlaceHighlightHead">
                  <FaTrophy aria-hidden="true" />
                  <span>Highest Package</span>
                </div>
                <div className="csdPlaceHighlightVal">
                  {stats.highestPackage || "—"}
                </div>
                {topAchiever?.company && (
                  <div className="csdPlaceHighlightSub">
                    by {topAchiever.company}
                  </div>
                )}
              </div>

              <div className="csdPlaceHighlightBox">
                <div className="csdPlaceHighlightHead">
                  <FaMoneyBillWave aria-hidden="true" />
                  <span>Average Package</span>
                </div>
                <div className="csdPlaceHighlightVal">
                  {stats.averagePackage || "—"}
                </div>
                <div className="csdPlaceHighlightSub">Campus Placements</div>
              </div>
            </div>

            {/* 4. Quick Links */}
            <section className="csdPlaceCard">
              <div className="csdPlaceCardHead">
                <div className="csdPlaceCardHeadLeft">
                  <FaLink aria-hidden="true" />
                  <h3>Quick Links</h3>
                </div>
              </div>
              <div className="csdPlaceQuickList">
                {quickLinks.map((ql) => {
                  const IconComp = ql.icon;
                  return (
                    <button
                      key={ql.key}
                      type="button"
                      className="csdPlaceQuickRow"
                      onClick={() => setActiveTab(ql.key)}
                    >
                      <span className="csdPlaceQuickRowLeft">
                        <IconComp aria-hidden="true" />
                        <span>{ql.label}</span>
                      </span>
                      <FaChevronRight aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Bottom: Student Experiences */}
          <section className="csdPlaceExpCard">
            <div className="csdPlaceCardHead">
              <div className="csdPlaceCardHeadLeft">
                <FaCommentDots aria-hidden="true" />
                <h3>Student Experiences</h3>
              </div>
              <button
                type="button"
                className="csdPlaceViewAll"
                onClick={() => setActiveTab("experiences")}
              >
                <span>View All Experiences</span>
                <FaArrowRight aria-hidden="true" />
              </button>
            </div>

            {testimonials.length > 0 ? (
              <div className="csdPlaceExpGrid">
                {testimonials.slice(0, 3).map((item, idx) => (
                  <article className="csdPlaceExpItem" key={item._id || idx}>
                    <span className="csdPlaceExpAvatar">
                      {getInitials(item.student)}
                    </span>
                    <div>
                      <p className="csdPlaceExpQuote">
                        &ldquo;{item.message}&rdquo;
                      </p>
                      <div className="csdPlaceExpName">{item.student}</div>
                      {item.company && (
                        <div className="csdPlaceExpCompany">
                          Placed at {item.company}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="csdPlaceStateBox" style={{ padding: 20 }}>
                Student placement experiences will be updated soon.
              </div>
            )}
          </section>
        </>
      )}

      {activeTab === "statistics" && (
        <section className="csdPlaceDetailCard">
          <div className="csdPlaceDetailHead">
            <h2>Placement Statistics Overview</h2>
            <button
              type="button"
              className="csdPlaceBackBtn"
              onClick={() => setActiveTab("all")}
            >
              <FaChevronLeft aria-hidden="true" />
              <span>Overview</span>
            </button>
          </div>
          <div className="historyContainer">
            {[...history]
              .sort((a, b) => Number(b.year) - Number(a.year))
              .map((item, idx) => (
                <div className="historyRow" key={item._id || idx}>
                  <div className="historyYear">{item.year}</div>
                  <div className="historyBar">
                    <div
                      className="historyProgress"
                      style={{
                        width: `${Math.min(
                          Math.max(Number(item.percentage) || 0, 0),
                          100,
                        )}%`,
                      }}
                    >
                      {item.percentage}%
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      {activeTab === "history" && (
        <section className="csdPlaceDetailCard">
          <div className="csdPlaceDetailHead">
            <h2>Year-wise Placement Statistics</h2>
            <button
              type="button"
              className="csdPlaceBackBtn"
              onClick={() => setActiveTab("all")}
            >
              <FaChevronLeft aria-hidden="true" />
              <span>Overview</span>
            </button>
          </div>
          {history.length > 0 ? (
            <div className="historyContainer">
              {[...history]
                .sort((a, b) => Number(b.year) - Number(a.year))
                .map((item, idx) => (
                  <div className="historyRow" key={item._id || idx}>
                    <div className="historyYear">{item.year}</div>
                    <div className="historyBar">
                      <div
                        className="historyProgress"
                        style={{
                          width: `${Math.min(
                            Math.max(Number(item.percentage) || 0, 0),
                            100,
                          )}%`,
                        }}
                      >
                        {item.percentage}%
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="csdPlaceStateBox">No year-wise records available.</div>
          )}
        </section>
      )}

      {activeTab === "recruiters" && (
        <section className="csdPlaceDetailCard">
          <div className="csdPlaceDetailHead">
            <h2>Top Recruiting Companies ({recruiters.length})</h2>
            <button
              type="button"
              className="csdPlaceBackBtn"
              onClick={() => setActiveTab("all")}
            >
              <FaChevronLeft aria-hidden="true" />
              <span>Overview</span>
            </button>
          </div>
          {recruiters.length > 0 ? (
            <div className="recruiterGrid">
              {recruiters.map((rec, idx) => (
                <div className="companyCard" key={rec._id || idx}>
                  <FaBuilding />
                  <h4>{rec.companyName}</h4>
                </div>
              ))}
            </div>
          ) : (
            <div className="csdPlaceStateBox">No recruiters listed yet.</div>
          )}
        </section>
      )}

      {activeTab === "highest" && (
        <section className="csdPlaceDetailCard">
          <div className="csdPlaceDetailHead">
            <h2>Highest Package Achievers ({topPlacements.length})</h2>
            <button
              type="button"
              className="csdPlaceBackBtn"
              onClick={() => setActiveTab("all")}
            >
              <FaChevronLeft aria-hidden="true" />
              <span>Overview</span>
            </button>
          </div>
          {topPlacements.length > 0 ? (
            <div className="placementGrid">
              {topPlacements.map((student, idx) => (
                <div className="placementCard" key={student._id || idx}>
                  <div className="studentAvatar">
                    {student.student?.charAt(0)?.toUpperCase()}
                  </div>
                  <h3>{student.student}</h3>
                  <h4>{student.company}</h4>
                  <div className="packageTag">{student.package}</div>
                  <p>{student.role}</p>
                  <span>Batch : {student.batch}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="csdPlaceStateBox">
              No highest package achievers listed yet.
            </div>
          )}
        </section>
      )}

      {activeTab === "training" && (
        <section className="csdPlaceDetailCard">
          <div className="csdPlaceDetailHead">
            <h2>Placement Training Activities ({trainings.length})</h2>
            <button
              type="button"
              className="csdPlaceBackBtn"
              onClick={() => setActiveTab("all")}
            >
              <FaChevronLeft aria-hidden="true" />
              <span>Overview</span>
            </button>
          </div>
          {trainings.length > 0 ? (
            <div className="trainingGrid">
              {trainings.map((item, idx) => (
                <div className="trainingCard" key={item._id || idx}>
                  <div className="trainingIcon">
                    <FaBriefcase />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="csdPlaceStateBox">
              No training activities published yet.
            </div>
          )}
        </section>
      )}

      {activeTab === "process" && (
        <section className="csdPlaceDetailCard">
          <div className="csdPlaceDetailHead">
            <h2>Campus Recruitment Journey</h2>
            <button
              type="button"
              className="csdPlaceBackBtn"
              onClick={() => setActiveTab("all")}
            >
              <FaChevronLeft aria-hidden="true" />
              <span>Overview</span>
            </button>
          </div>
          {process.length > 0 ? (
            <div className="processTimeline">
              {process.map((item, idx) => (
                <div className="processStep" key={item._id || idx}>
                  <div className="stepNumber">
                    {String(idx + 1).padStart(2, "0")}
                  </div>
                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="csdPlaceStateBox">
              Recruitment process steps will be updated soon.
            </div>
          )}
        </section>
      )}

      {activeTab === "experiences" && (
        <section className="csdPlaceDetailCard">
          <div className="csdPlaceDetailHead">
            <h2>Student Experiences ({testimonials.length})</h2>
            <button
              type="button"
              className="csdPlaceBackBtn"
              onClick={() => setActiveTab("all")}
            >
              <FaChevronLeft aria-hidden="true" />
              <span>Overview</span>
            </button>
          </div>
          {testimonials.length > 0 ? (
            <div className="testimonialGrid">
              {testimonials.map((item, idx) => (
                <div className="testimonialCard" key={item._id || idx}>
                  <FaQuoteLeft className="quoteIcon" />
                  <div className="testimonialAvatar">
                    {item.student?.charAt(0)?.toUpperCase()}
                  </div>
                  <h3>{item.student}</h3>
                  <h4>{item.company}</h4>
                  <p>&ldquo;{item.message}&rdquo;</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="csdPlaceStateBox">
              No student experiences published yet.
            </div>
          )}
        </section>
      )}
    </div>
  );
}

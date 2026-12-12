import React from "react";
import {
  FaArrowRight,
  FaBook,
  FaBookOpen,
  FaBuilding,
  FaBullseye,
  FaCalendarAlt,
  FaCertificate,
  FaChalkboardTeacher,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaExternalLinkAlt,
  FaEye,
  FaFileAlt,
  FaFlask,
  FaGavel,
  FaGoogleDrive,
  FaInfoCircle,
  FaSearch,
  FaShieldAlt,
  FaUserTie,
} from "react-icons/fa";
import csdCampusBanner from "../CSD/csd-campus-banner.jpg";
import "../CSS/DepartmentResearch.css";

const ITEMS_PER_PAGE = 10;

const DEFAULT_RESEARCH_AREAS = [
  "Artificial Intelligence & Machine Learning",
  "Data Science & Big Data Analytics",
  "Computer Networks & Cyber Security",
  "Cloud & Edge Computing",
  "IoT & Smart Systems",
  "Software Engineering & Architecture",
  "Web & Mobile Technologies",
  "Human-Computer Interaction",
];

const getItemTitle = (item) =>
  item.title ||
  item.name ||
  item.paperTitle ||
  item.publicationTitle ||
  item.bookTitle ||
  item.patentTitle ||
  item.programTitle ||
  "Untitled";

const getItemAuthors = (item) =>
  item.authors || item.author || item.faculty || item.inventors || item.participants || "";

const getItemJournal = (item) =>
  item.journal || item.journalName || item.publisher || "";

const getItemYear = (item) => item.year || item.publicationYear || item.date || "";

const getItemDescription = (item) =>
  item.description || item.abstract || item.details || item.content || "";

const stripHtml = (html) =>
  String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const extractPolicyLinks = (policyObj, rawContent) => {
  const explicitUrl =
    policyObj?.driveLink || policyObj?.pdfLink || policyObj?.documentUrl || "";
  const textToSearch = `${explicitUrl} ${String(rawContent || "")}`;
  const match = textToSearch.match(/https?:\/\/[^\s"'<>)]+/i);
  const viewUrl = match ? match[0] : "";

  if (!viewUrl) {
    return { viewUrl: "", downloadUrl: "" };
  }

  let downloadUrl = viewUrl;
  const fileIdMatch =
    viewUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/i) ||
    viewUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/i);

  if (fileIdMatch && fileIdMatch[1]) {
    downloadUrl = `https://drive.google.com/uc?export=download&id=${fileIdMatch[1]}`;
  }

  const cleanDetailHtml = String(rawContent || "")
    .replace(/https?:\/\/[^\s"'<>)]+/gi, "")
    .replace(/(<p>\s*<\/p>|<br\s*\/?>)/gi, "")
    .trim();

  return { viewUrl, downloadUrl, cleanDetailHtml };
};

const ResearchHero = ({ departmentName, shortLabel }) => (
  <section className="csdResHero" aria-label="Department Research Banner">
    <div className="csdResHeroMedia">
      <img
        src={csdCampusBanner}
        alt="IMS Engineering College Campus"
        className="csdResHeroImg"
      />
    </div>
    <div className="csdResHeroSlash" aria-hidden="true" />
    <div className="csdResHeroPanel">
      <div className="csdResHeroText">
        <span className="csdResHeroEyebrow">RESEARCH &amp; INNOVATION</span>
        <h1 className="csdResHeroTitle">{departmentName}</h1>
        <p className="csdResHeroSubtitle">
          Department of {shortLabel} | IMS Engineering College, Ghaziabad
        </p>
      </div>
    </div>
  </section>
);

const SectionTitleBar = ({ icon, title, count, unit = "Records", onBack }) => (
  <div className="csdResSectionHead">
    <div className="csdResSectionTitleRow">
      <span className="csdResSectionIcon" aria-hidden="true">
        {icon}
      </span>
      <h2 className="csdResSectionTitle">{title}</h2>
      {typeof count === "number" && (
        <span className="csdResCountTag">
          {count} {unit}
        </span>
      )}
      {onBack && (
        <button
          type="button"
          className="csdResPageAction"
          onClick={onBack}
          style={{ marginLeft: typeof count === "number" ? 8 : "auto" }}
        >
          <FaChevronLeft aria-hidden="true" />
          <span>Overview</span>
        </button>
      )}
    </div>
    <div className="csdResSectionRule" aria-hidden="true" />
  </div>
);

const ResearchList = ({
  items,
  icon,
  title,
  currentPage,
  onPageChange,
  emptyMessage,
  isFiltered,
  onBack,
}) => {
  const totalPages = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedItems = items.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  return (
    <section className="csdResSectionCard">
      <SectionTitleBar
        icon={icon}
        title={title}
        count={items.length}
        unit={items.length === 1 ? "Entry" : "Entries"}
        onBack={onBack}
      />

      {items.length === 0 ? (
        <div className="csdResEmptyBox">
          <p>
            {isFiltered
              ? "No matching records found for your search."
              : emptyMessage}
          </p>
        </div>
      ) : (
        <>
          <div className="csdResItemsGrid">
            {paginatedItems.map((item, idx) => {
              const itemTitle = getItemTitle(item);
              const authors = getItemAuthors(item);
              const journal = getItemJournal(item);
              const year = getItemYear(item);
              const description = getItemDescription(item);

              return (
                <article
                  key={item._id || `${title}-${startIdx + idx}`}
                  className="csdResItemCard"
                >
                  <div className="csdResItemTop">
                    <span className="csdResItemIndex">
                      {String(startIdx + idx + 1).padStart(2, "0")}
                    </span>
                    <div className="csdResItemBody">
                      <h3 className="csdResItemTitle">{itemTitle}</h3>
                      {(authors || journal || year) && (
                        <div className="csdResMetaRow">
                          {authors && (
                            <span className="csdResMetaTag">
                              <FaUserTie aria-hidden="true" />
                              <span>{authors}</span>
                            </span>
                          )}
                          {journal && (
                            <span className="csdResMetaTag">
                              <FaBuilding aria-hidden="true" />
                              <span>{journal}</span>
                            </span>
                          )}
                          {year && (
                            <span className="csdResMetaTag csdResMetaYear">
                              <FaCalendarAlt aria-hidden="true" />
                              <span>{year}</span>
                            </span>
                          )}
                        </div>
                      )}
                      {description && (
                        <p className="csdResItemDesc">{description}</p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div
              className="csdResPagination"
              role="navigation"
              aria-label={`${title} pagination`}
            >
              <button
                type="button"
                className="csdResPageAction"
                onClick={() => onPageChange(Math.max(1, safePage - 1))}
                disabled={safePage === 1}
              >
                <FaChevronLeft aria-hidden="true" />
                <span>Previous</span>
              </button>

              <div className="csdResPageNumbers">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      className={`csdResPageNum ${
                        safePage === pageNum ? "is-active" : ""
                      }`}
                      onClick={() => onPageChange(pageNum)}
                    >
                      {pageNum}
                    </button>
                  ),
                )}
              </div>

              <button
                type="button"
                className="csdResPageAction"
                onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
                disabled={safePage === totalPages}
              >
                <span>Next</span>
                <FaChevronRight aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default function DepartmentResearchView({
  departmentName,
  shortLabel,
  loading,
  error,
  research,
  filtered,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  journalPage,
  onJournalPageChange,
  conferencePage,
  onConferencePageChange,
  bookPage,
  onBookPageChange,
  patentPage,
  onPatentPageChange,
  fdpPage,
  onFdpPageChange,
}) {
  if (loading) {
    return (
      <div className="csdResearchPage">
        <ResearchHero departmentName={departmentName} shortLabel={shortLabel} />
        <div className="csdResStateCard">
          <div className="csdResSpinner" />
          <p className="csdResStateText">Loading department research records...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="csdResearchPage">
        <ResearchHero departmentName={departmentName} shortLabel={shortLabel} />
        <div className="csdResStateCard is-error">
          <h3>Unable to Load Research Data</h3>
          <p className="csdResStateText">{error}</p>
        </div>
      </div>
    );
  }

  const aboutHtml =
    research.about?.content ||
    research.about?.description ||
    research.about?.about ||
    "";
  const policyHtml =
    research.policy?.content ||
    research.policy?.description ||
    research.policy?.policy ||
    "";

  const aboutText = stripHtml(aboutHtml);
  const aboutPreview =
    aboutText.length > 210
      ? `${aboutText.slice(0, 210).trim()}...`
      : aboutText ||
        `The ${shortLabel} Department fosters a strong research ecosystem to promote innovation, problem-solving and impactful contributions in emerging technologies.`;

  const navTabs = [
    { key: "overview", label: "Overview" },
    { key: "about", label: "About" },
    { key: "fdps", label: "FDP" },
    { key: "patents", label: "Patents" },
    { key: "books", label: "Books / Chapters" },
    { key: "conferences", label: "Conference Papers" },
    { key: "journals", label: "Journals" },
    { key: "policy", label: "Policy" },
  ];

  const kpiCards = [
    {
      key: "journals",
      icon: FaFileAlt,
      tone: "is-blue",
      count: research.journals.length,
      label: "Research Journals",
    },
    {
      key: "conferences",
      icon: FaBookOpen,
      tone: "is-orange",
      count: research.conferencePapers.length,
      label: "Conference Papers",
    },
    {
      key: "patents",
      icon: FaCertificate,
      tone: "is-green",
      count: research.patents.length,
      label: "Patents (Filed / Granted)",
    },
    {
      key: "books",
      icon: FaBook,
      tone: "is-purple",
      count: research.books.length,
      label: "Books & Chapters",
    },
    {
      key: "fdps",
      icon: FaChalkboardTeacher,
      tone: "is-rose",
      count: research.fdps.length,
      label: "FDPs Attended / Organized",
    },
  ];

  const recentItems = [
    ...filtered.journals,
    ...filtered.conferencePapers,
  ].slice(0, 3);

  const quickNavCards = [
    {
      key: "fdps",
      icon: FaChalkboardTeacher,
      title: "Faculty Development Programme",
      desc: "Workshops, seminars and faculty training programs.",
      cta: "View FDPs",
    },
    {
      key: "patents",
      icon: FaCertificate,
      title: "Patents",
      desc: "Filed & granted intellectual property patents.",
      cta: "View Patents",
    },
    {
      key: "books",
      icon: FaBook,
      title: "Books / Chapters",
      desc: "Published academic books and reference chapters.",
      cta: "View Books",
    },
    {
      key: "conferences",
      icon: FaBookOpen,
      title: "Conference Papers",
      desc: "Papers presented in National & International Conferences.",
      cta: "View Conferences",
    },
    {
      key: "journals",
      icon: FaFileAlt,
      title: "Journals",
      desc: "Publications in reputed indexed Research Journals.",
      cta: "View Journals",
    },
    {
      key: "policy",
      icon: FaShieldAlt,
      title: "Research Policy",
      desc: "Guidelines and policies for research activities.",
      cta: "View Policy",
    },
  ];

  const trimmedQuery = searchQuery.trim();

  return (
    <div className="csdResearchPage">
      <ResearchHero departmentName={departmentName} shortLabel={shortLabel} />

      <div className="csdResIntroBar">
        <div className="csdResIntroLeft">
          <span className="csdResIntroIcon" aria-hidden="true">
            <FaFlask />
          </span>
          <div className="csdResIntroText">
            <h2>Research</h2>
            <p>
              Driving innovation and knowledge creation through quality
              research, publications and collaborations.
            </p>
          </div>
        </div>

        <div className="csdResInlineSearch">
          <FaSearch aria-hidden="true" />
          <input
            type="text"
            placeholder="Search publications, patents, FDPs..."
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              if (activeCategory === "overview" && e.target.value.trim()) {
                onCategoryChange("journals");
              }
            }}
            aria-label="Search department research"
          />
        </div>
      </div>

      <nav className="csdResNavBar" aria-label="Research Sections">
        {navTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`csdResNavItem ${
              activeCategory === tab.key ? "is-active" : ""
            }`}
            onClick={() => onCategoryChange(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="csdResDashKpiRow">
        {kpiCards.map((card) => {
          const IconComp = card.icon;
          return (
            <button
              key={card.key}
              type="button"
              className="csdResDashKpiBox"
              onClick={() => onCategoryChange(card.key)}
            >
              <span className={`csdResDashKpiIcon ${card.tone}`} aria-hidden="true">
                <IconComp />
              </span>
              <div>
                <div className="csdResDashKpiNum">{card.count}</div>
                <div className="csdResDashKpiLabel">{card.label}</div>
              </div>
            </button>
          );
        })}
      </div>

      {activeCategory === "overview" && (
        <>
          <div className="csdResOverviewGrid">
            {/* About Department Research */}
            <article className="csdResBentoCard">
              <div className="csdResBentoHead">
                <div className="csdResBentoHeadLeft">
                  <FaInfoCircle aria-hidden="true" />
                  <h3>About Department Research</h3>
                </div>
              </div>
              <div className="csdResBentoBody">
                <p className="csdResAboutSnippet">{aboutPreview}</p>
                <button
                  type="button"
                  className="csdResReadMoreAction"
                  onClick={() => onCategoryChange("about")}
                >
                  <span>Read More</span>
                  <FaArrowRight aria-hidden="true" />
                </button>
              </div>
            </article>

            {/* Research Areas */}
            <article className="csdResBentoCard">
              <div className="csdResBentoHead">
                <div className="csdResBentoHeadLeft">
                  <FaBullseye aria-hidden="true" />
                  <h3>Research Areas</h3>
                </div>
              </div>
              <div className="csdResBentoBody">
                <ul className="csdResAreasList">
                  {DEFAULT_RESEARCH_AREAS.map((area, idx) => (
                    <li key={idx}>
                      <FaCheckCircle aria-hidden="true" />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            {/* Recent Publications */}
            <article className="csdResBentoCard">
              <div className="csdResBentoHead">
                <div className="csdResBentoHeadLeft">
                  <FaBookOpen aria-hidden="true" />
                  <h3>Recent Publications</h3>
                </div>
                <button
                  type="button"
                  className="csdResBentoViewAll"
                  onClick={() => onCategoryChange("journals")}
                >
                  <span>View All</span>
                  <FaArrowRight aria-hidden="true" />
                </button>
              </div>
              <div className="csdResBentoBody">
                {recentItems.length > 0 ? (
                  <div className="csdResRecentList">
                    {recentItems.map((item, idx) => {
                      const pubName = getItemJournal(item) || getItemYear(item);
                      return (
                        <div className="csdResRecentRow" key={item._id || idx}>
                          <div className="csdResRecentLeft">
                            <FaFileAlt aria-hidden="true" />
                            <div>
                              <div className="csdResRecentTitle">
                                {getItemTitle(item)}
                              </div>
                              {getItemAuthors(item) && (
                                <div className="csdResRecentSub">
                                  {getItemAuthors(item)}
                                </div>
                              )}
                            </div>
                          </div>
                          {pubName && (
                            <span className="csdResPubMark">{pubName}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="csdResEmptyBox">
                    <p>Publications will appear here once added.</p>
                  </div>
                )}
              </div>
            </article>
          </div>

          <div className="csdResQuickCardsGrid">
            {quickNavCards.map((card) => {
              const IconComp = card.icon;
              return (
                <article className="csdResQuickCard" key={card.key}>
                  <span className="csdResQuickIcon" aria-hidden="true">
                    <IconComp />
                  </span>
                  <h3 className="csdResQuickTitle">{card.title}</h3>
                  <p className="csdResQuickDesc">{card.desc}</p>
                  <button
                    type="button"
                    className="csdResQuickAction"
                    onClick={() => onCategoryChange(card.key)}
                  >
                    <span>{card.cta}</span>
                    <FaArrowRight aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>
        </>
      )}

      {activeCategory === "about" && (
        <section className="csdResSectionCard">
          <SectionTitleBar
            icon={<FaFlask aria-hidden="true" />}
            title={research.about?.title || "About Department Research"}
            onBack={() => onCategoryChange("overview")}
          />
          {aboutHtml ? (
            <div
              className="csdResRichContent"
              dangerouslySetInnerHTML={{ __html: aboutHtml }}
            />
          ) : (
            <div className="csdResEmptyBox">
              <p>{aboutPreview}</p>
            </div>
          )}
        </section>
      )}

      {activeCategory === "policy" && (() => {
        const { viewUrl, downloadUrl, cleanDetailHtml } = extractPolicyLinks(
          research.policy,
          policyHtml,
        );
        const policyTitle = research.policy?.title || "Research Policy";
        const hasCleanText = Boolean(stripHtml(cleanDetailHtml));
        return (
          <section className="csdResSectionCard">
            <SectionTitleBar
              icon={<FaGavel aria-hidden="true" />}
              title={policyTitle}
              onBack={() => onCategoryChange("overview")}
            />
            {hasCleanText || viewUrl ? (
              <div className="csdResPolicyDetailBox">
                {hasCleanText && (
                  <div
                    className="csdResRichContent"
                    dangerouslySetInnerHTML={{ __html: cleanDetailHtml }}
                  />
                )}
                {viewUrl && (
                  <div
                    className="csdResPolicyActions"
                    style={!hasCleanText ? { marginTop: 0, paddingTop: 0, borderTop: "none" } : undefined}
                  >
                    <a
                      href={viewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="csdResPolicyViewLink"
                    >
                      <FaEye aria-hidden="true" />
                      <span>View Policy</span>
                      <FaExternalLinkAlt style={{ fontSize: "0.75rem" }} aria-hidden="true" />
                    </a>
                    <a
                      href={downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="csdResPolicyDownloadLink"
                    >
                      <FaDownload aria-hidden="true" />
                      <span>Download Policy</span>
                      <FaGoogleDrive style={{ fontSize: "0.85rem" }} aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <div className="csdResEmptyBox">
                <p>Research policy guidelines will be updated soon.</p>
              </div>
            )}
          </section>
        );
      })()}

      {activeCategory === "journals" && (
        <ResearchList
          items={filtered.journals}
          icon={<FaFileAlt aria-hidden="true" />}
          title="Research Journals"
          currentPage={journalPage}
          onPageChange={onJournalPageChange}
          emptyMessage="No journal publications available at the moment."
          isFiltered={Boolean(trimmedQuery)}
          onBack={() => onCategoryChange("overview")}
        />
      )}

      {activeCategory === "conferences" && (
        <ResearchList
          items={filtered.conferencePapers}
          icon={<FaBookOpen aria-hidden="true" />}
          title="Conference Papers"
          currentPage={conferencePage}
          onPageChange={onConferencePageChange}
          emptyMessage="No conference papers available at the moment."
          isFiltered={Boolean(trimmedQuery)}
          onBack={() => onCategoryChange("overview")}
        />
      )}

      {activeCategory === "books" && (
        <ResearchList
          items={filtered.books}
          icon={<FaBook aria-hidden="true" />}
          title="Books & Book Chapters"
          currentPage={bookPage}
          onPageChange={onBookPageChange}
          emptyMessage="No books or book chapters available at the moment."
          isFiltered={Boolean(trimmedQuery)}
          onBack={() => onCategoryChange("overview")}
        />
      )}

      {activeCategory === "patents" && (
        <ResearchList
          items={filtered.patents}
          icon={<FaCertificate aria-hidden="true" />}
          title="Patents"
          currentPage={patentPage}
          onPageChange={onPatentPageChange}
          emptyMessage="No patents available at the moment."
          isFiltered={Boolean(trimmedQuery)}
          onBack={() => onCategoryChange("overview")}
        />
      )}

      {activeCategory === "fdps" && (
        <ResearchList
          items={filtered.fdps}
          icon={<FaChalkboardTeacher aria-hidden="true" />}
          title="Faculty Development Programmes (FDPs)"
          currentPage={fdpPage}
          onPageChange={onFdpPageChange}
          emptyMessage="No FDP records available at the moment."
          isFiltered={Boolean(trimmedQuery)}
          onBack={() => onCategoryChange("overview")}
        />
      )}
    </div>
  );
}

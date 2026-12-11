import React, { useEffect, useMemo, useState } from "react";
import {
  FaBookOpen,
  FaFileAlt,
  FaBook,
  FaCertificate,
  FaChalkboardTeacher,
  FaGavel,
  FaFlask,
  FaChevronLeft,
  FaChevronRight,
  FaSearch,
  FaTimes,
  FaUserTie,
  FaCalendarAlt,
  FaBuilding,
} from "react-icons/fa";
import departmentResearchPublicService from "../../../services/departmentResearchPublicService";
import csdCampusBanner from "../CSD/csd-campus-banner.jpg";
import "../CSS/DepartmentResearch.css";

const DEPARTMENT_SLUG = "computer-science-and-engineering-ai-and-ml";
const ITEMS_PER_PAGE = 10;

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

const matchesQuery = (item, query) => {
  if (!query) return true;
  const q = query.toLowerCase();
  const haystack = [
    getItemTitle(item),
    getItemAuthors(item),
    getItemJournal(item),
    getItemYear(item),
    getItemDescription(item),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
};

const ResearchHero = ({ departmentName, totalOutputs }) => (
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
        <h1 className="csdResHeroTitle">
          {departmentName || "Computer Science & Engineering (AI & ML)"} Research
        </h1>
        <p className="csdResHeroSubtitle">
          Advancing technology through impactful publications, patents, and scholarly
          innovation{totalOutputs > 0 ? ` • ${totalOutputs} Recorded Outputs` : ""}.
        </p>
      </div>
    </div>
  </section>
);

const SectionTitleBar = ({ icon, title, count, unit = "Records" }) => (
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
      />

      {items.length === 0 ? (
        <div className="csdResEmptyBox">
          <p>{isFiltered ? "No matching records found for your search." : emptyMessage}</p>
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
                      {description && <p className="csdResItemDesc">{description}</p>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="csdResPagination" role="navigation" aria-label={`${title} pagination`}>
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
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    className={`csdResPageNum ${safePage === pageNum ? "is-active" : ""}`}
                    onClick={() => onPageChange(pageNum)}
                  >
                    {pageNum}
                  </button>
                ))}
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

export default function DepartmentResearch() {
  const [department, setDepartment] = useState(null);
  const [research, setResearch] = useState({
    about: null,
    policy: null,
    journals: [],
    conferencePapers: [],
    books: [],
    patents: [],
    fdps: [],
  });
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [journalPage, setJournalPage] = useState(1);
  const [conferencePage, setConferencePage] = useState(1);
  const [bookPage, setBookPage] = useState(1);
  const [patentPage, setPatentPage] = useState(1);
  const [fdpPage, setFdpPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchResearchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const departmentResponse =
          await departmentResearchPublicService.getDepartmentBySlug(DEPARTMENT_SLUG);

        if (!departmentResponse?.success || !departmentResponse?.data) {
          throw new Error("Department not found");
        }

        const departmentData = departmentResponse.data;
        setDepartment(departmentData);

        const researchResponse =
          await departmentResearchPublicService.getAllDepartmentResearch(
            departmentData._id
          );

        setResearch({
          about: researchResponse?.about?.data || null,
          policy: researchResponse?.policy?.data || null,
          journals: Array.isArray(researchResponse?.journals?.data)
            ? researchResponse.journals.data
            : [],
          conferencePapers: Array.isArray(researchResponse?.conferencePapers?.data)
            ? researchResponse.conferencePapers.data
            : [],
          books: Array.isArray(researchResponse?.books?.data)
            ? researchResponse.books.data
            : [],
          patents: Array.isArray(researchResponse?.patents?.data)
            ? researchResponse.patents.data
            : [],
          fdps: Array.isArray(researchResponse?.fdps?.data)
            ? researchResponse.fdps.data
            : [],
        });
      } catch (err) {
        console.error("Failed to fetch department research:", err);
        setError(err.message || "Failed to load research data");
      } finally {
        setLoading(false);
      }
    };

    fetchResearchData();
  }, []);

  const trimmedQuery = searchQuery.trim();

  const filtered = useMemo(() => {
    return {
      journals: research.journals.filter((item) => matchesQuery(item, trimmedQuery)),
      conferencePapers: research.conferencePapers.filter((item) =>
        matchesQuery(item, trimmedQuery)
      ),
      books: research.books.filter((item) => matchesQuery(item, trimmedQuery)),
      patents: research.patents.filter((item) => matchesQuery(item, trimmedQuery)),
      fdps: research.fdps.filter((item) => matchesQuery(item, trimmedQuery)),
    };
  }, [research, trimmedQuery]);

  const totalOutputs =
    research.journals.length +
    research.conferencePapers.length +
    research.books.length +
    research.patents.length +
    research.fdps.length;

  const handleCategoryChange = (catKey) => {
    setActiveCategory(catKey);
    setJournalPage(1);
    setConferencePage(1);
    setBookPage(1);
    setPatentPage(1);
    setFdpPage(1);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setJournalPage(1);
    setConferencePage(1);
    setBookPage(1);
    setPatentPage(1);
    setFdpPage(1);
  };

  if (loading) {
    return (
      <div className="csdResearchPage">
        <ResearchHero departmentName="Computer Science & Engineering (AI & ML)" totalOutputs={0} />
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
        <ResearchHero departmentName={department?.name} totalOutputs={0} />
        <div className="csdResStateCard is-error">
          <h3>Unable to Load Research Data</h3>
          <p className="csdResStateText">{error}</p>
        </div>
      </div>
    );
  }

  const aboutHtml =
    research.about?.content || research.about?.description || research.about?.about || "";
  const policyHtml =
    research.policy?.content || research.policy?.description || research.policy?.policy || "";

  const kpiCards = [
    {
      key: "journals",
      icon: <FaFileAlt aria-hidden="true" />,
      count: research.journals.length,
      text: "Research Journals",
    },
    {
      key: "conferences",
      icon: <FaBookOpen aria-hidden="true" />,
      count: research.conferencePapers.length,
      text: "Conference Papers",
    },
    {
      key: "books",
      icon: <FaBook aria-hidden="true" />,
      count: research.books.length,
      text: "Books & Chapters",
    },
    {
      key: "patents",
      icon: <FaCertificate aria-hidden="true" />,
      count: research.patents.length,
      text: "Patents",
    },
    {
      key: "fdps",
      icon: <FaChalkboardTeacher aria-hidden="true" />,
      count: research.fdps.length,
      text: "FDPs",
    },
  ];

  const filterTabs = [
    { key: "all", text: "All Research", count: totalOutputs },
    { key: "journals", text: "Journals", count: filtered.journals.length },
    { key: "conferences", text: "Conferences", count: filtered.conferencePapers.length },
    { key: "books", text: "Books", count: filtered.books.length },
    { key: "patents", text: "Patents", count: filtered.patents.length },
    { key: "fdps", text: "FDPs", count: filtered.fdps.length },
  ];

  const showSection = (key) => activeCategory === "all" || activeCategory === key;

  return (
    <div className="csdResearchPage">
      <ResearchHero departmentName={department?.name} totalOutputs={totalOutputs} />

      <div className="csdResKpiGrid" aria-label="Research Output Summary">
        {kpiCards.map((card) => {
          const isSelected = activeCategory === card.key;
          return (
            <button
              key={card.key}
              type="button"
              className={`csdResKpiCard ${isSelected ? "is-selected" : ""}`}
              onClick={() => handleCategoryChange(isSelected ? "all" : card.key)}
            >
              <span className="csdResKpiIcon">{card.icon}</span>
              <span className="csdResKpiValue">{card.count}</span>
              <span className="csdResKpiText">{card.text}</span>
            </button>
          );
        })}
      </div>

      <div className="csdResToolbar">
        <div className="csdResSearchWrap">
          <FaSearch className="csdResSearchIcon" aria-hidden="true" />
          <input
            type="text"
            className="csdResSearchInput"
            placeholder="Search by title, author, journal, publisher, or year..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            aria-label="Search department research"
          />
          {searchQuery && (
            <button
              type="button"
              className="csdResSearchClear"
              onClick={() => handleSearchChange("")}
              aria-label="Clear search"
            >
              <FaTimes aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="csdResTabStrip" role="tablist" aria-label="Research Categories">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeCategory === tab.key}
              className={`csdResTabItem ${activeCategory === tab.key ? "is-active" : ""}`}
              onClick={() => handleCategoryChange(tab.key)}
            >
              <span>{tab.text}</span>
              <span className="csdResTabCount">{tab.count}</span>
            </button>
          ))}
        </div>
      </div>

      {research.about && activeCategory === "all" && !trimmedQuery && (
        <section className="csdResSectionCard">
          <SectionTitleBar
            icon={<FaFlask aria-hidden="true" />}
            title={research.about.title || "About Research"}
          />
          <div
            className="csdResRichContent"
            dangerouslySetInnerHTML={{ __html: aboutHtml }}
          />
        </section>
      )}

      {research.policy && activeCategory === "all" && !trimmedQuery && (
        <section className="csdResSectionCard">
          <SectionTitleBar
            icon={<FaGavel aria-hidden="true" />}
            title={research.policy.title || "Research Policy"}
          />
          <div
            className="csdResRichContent"
            dangerouslySetInnerHTML={{ __html: policyHtml }}
          />
        </section>
      )}

      {showSection("journals") && (
        <ResearchList
          items={filtered.journals}
          icon={<FaFileAlt aria-hidden="true" />}
          title="Research Journals"
          currentPage={journalPage}
          onPageChange={setJournalPage}
          emptyMessage="No journal publications available at the moment."
          isFiltered={Boolean(trimmedQuery)}
        />
      )}

      {showSection("conferences") && (
        <ResearchList
          items={filtered.conferencePapers}
          icon={<FaBookOpen aria-hidden="true" />}
          title="Conference Papers"
          currentPage={conferencePage}
          onPageChange={setConferencePage}
          emptyMessage="No conference papers available at the moment."
          isFiltered={Boolean(trimmedQuery)}
        />
      )}

      {showSection("books") && (
        <ResearchList
          items={filtered.books}
          icon={<FaBook aria-hidden="true" />}
          title="Books & Book Chapters"
          currentPage={bookPage}
          onPageChange={setBookPage}
          emptyMessage="No books or book chapters available at the moment."
          isFiltered={Boolean(trimmedQuery)}
        />
      )}

      {showSection("patents") && (
        <ResearchList
          items={filtered.patents}
          icon={<FaCertificate aria-hidden="true" />}
          title="Patents"
          currentPage={patentPage}
          onPageChange={setPatentPage}
          emptyMessage="No patents available at the moment."
          isFiltered={Boolean(trimmedQuery)}
        />
      )}

      {showSection("fdps") && (
        <ResearchList
          items={filtered.fdps}
          icon={<FaChalkboardTeacher aria-hidden="true" />}
          title="Faculty Development Programmes (FDPs)"
          currentPage={fdpPage}
          onPageChange={setFdpPage}
          emptyMessage="No FDP records available at the moment."
          isFiltered={Boolean(trimmedQuery)}
        />
      )}

      <section className="csdResCtaCard">
        <div className="csdResCtaCopy">
          <h2>Interested in Research Collaboration?</h2>
          <p>
            Connect with our faculty and research groups to explore joint projects,
            publications, and industry-sponsored innovation.
          </p>
        </div>
        <a href="/about/ContactUs" className="csdResCtaLink">
          Contact Department
        </a>
      </section>
    </div>
  );
}

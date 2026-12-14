import React, { useEffect, useMemo, useState } from "react";
import departmentResearchPublicService from "../../../services/departmentResearchPublicService";
import DepartmentResearchView from "../shared/DepartmentResearchView";

const DEPARTMENT_SLUG = "computer-science-and-engineering-ai-and-ml";

const matchesQuery = (item, query) => {
  if (!query) return true;
  const q = query.toLowerCase();
  const haystack = [
    item.title,
    item.name,
    item.paperTitle,
    item.publicationTitle,
    item.bookTitle,
    item.patentTitle,
    item.programTitle,
    item.authors,
    item.author,
    item.faculty,
    item.inventors,
    item.participants,
    item.journal,
    item.journalName,
    item.publisher,
    item.year,
    item.publicationYear,
    item.date,
    item.description,
    item.abstract,
    item.details,
    item.content,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
};

export default function DepartmentResearch({ section }) {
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
  const [activeCategory, setActiveCategory] = useState("overview");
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
            departmentData._id,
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

  const filtered = useMemo(
    () => ({
      journals: research.journals.filter((item) => matchesQuery(item, trimmedQuery)),
      conferencePapers: research.conferencePapers.filter((item) =>
        matchesQuery(item, trimmedQuery),
      ),
      books: research.books.filter((item) => matchesQuery(item, trimmedQuery)),
      patents: research.patents.filter((item) => matchesQuery(item, trimmedQuery)),
      fdps: research.fdps.filter((item) => matchesQuery(item, trimmedQuery)),
    }),
    [research, trimmedQuery],
  );

  const resetPages = () => {
    setJournalPage(1);
    setConferencePage(1);
    setBookPage(1);
    setPatentPage(1);
    setFdpPage(1);
  };

  return (
    <DepartmentResearchView
      departmentName={department?.name || "Computer Science & Engineering (AI & ML)"}
      shortLabel="AIML"
      loading={loading}
      error={error}
      research={research}
      filtered={filtered}
      activeCategory={activeCategory}
      onCategoryChange={(cat) => {
        setActiveCategory(cat);
        resetPages();
      }}
      searchQuery={searchQuery}
      onSearchChange={(val) => {
        setSearchQuery(val);
        resetPages();
      }}
      journalPage={journalPage}
      onJournalPageChange={setJournalPage}
      conferencePage={conferencePage}
      onConferencePageChange={setConferencePage}
      bookPage={bookPage}
      onBookPageChange={setBookPage}
      patentPage={patentPage}
      onPatentPageChange={setPatentPage}
      fdpPage={fdpPage}
      onFdpPageChange={setFdpPage}
      section={section}
    />
  );
}

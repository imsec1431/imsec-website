import React, { useEffect, useMemo, useState } from "react";
import { getPublicDepartmentEvents } from "../../../services/departmentPublicService";
import DepartmentEventsView from "../shared/DepartmentEventsView";

const DEPARTMENT_SLUG = "computer-science-and-engineering-ai-and-ml";

const DepartmentEvents = () => {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getPublicDepartmentEvents(DEPARTMENT_SLUG);

        if (!response?.success) {
          throw new Error(
            response?.message || "Failed to load department events",
          );
        }

        const eventData = Array.isArray(response.data) ? response.data : [];
        setEvents(eventData);
      } catch (err) {
        console.error("AIML Department Events Error:", err);
        setError(err.message || "Failed to load department events");
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, []);

  const categories = useMemo(() => {
    const uniqueCategories = events
      .map((item) => String(item.category || "").trim())
      .filter(Boolean);
    return ["All", ...Array.from(new Set(uniqueCategories))];
  }, [events]);

  const filteredEvents = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    const selectedCategory = String(category || "").trim().toLowerCase();

    return [...events]
      .sort((a, b) => {
        if (Boolean(a.featured) !== Boolean(b.featured)) {
          return a.featured ? -1 : 1;
        }
        return Number(a.displayOrder || 999) - Number(b.displayOrder || 999);
      })
      .filter((item) => {
        const title = String(item.title || "").toLowerCase();
        const eventCategory = String(item.category || "").trim().toLowerCase();
        const venue = String(item.venue || "").toLowerCase();
        const coordinator = String(item.coordinator || "").toLowerCase();
        const description = String(item.description || "").toLowerCase();

        const matchSearch =
          !keyword ||
          title.includes(keyword) ||
          eventCategory.includes(keyword) ||
          venue.includes(keyword) ||
          coordinator.includes(keyword) ||
          description.includes(keyword);

        const matchCategory =
          selectedCategory === "all" || eventCategory === selectedCategory;

        return matchSearch && matchCategory;
      });
  }, [events, search, category]);

  return (
    <DepartmentEventsView
      departmentName="Computer Science & Engineering (AI & ML)"
      shortLabel="AIML"
      loading={loading}
      error={error}
      categories={categories}
      selectedCategory={category}
      onCategoryChange={setCategory}
      search={search}
      onSearchChange={setSearch}
      events={filteredEvents}
    />
  );
};

export default DepartmentEvents;

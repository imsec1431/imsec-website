import React, { useEffect, useMemo, useState } from "react";
import DepartmentStudentCornerView from "../shared/DepartmentStudentCornerView";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api`;
const DEPARTMENT_SLUG = "computer-science-and-engineering-ai-and-ml";

const StudentCorner = () => {
  const [studentCorner, setStudentCorner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentNoticePage, setCurrentNoticePage] = useState(1);
  const noticesPerPage = 10;

  useEffect(() => {
    const loadStudentCorner = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/student-corner/${encodeURIComponent(DEPARTMENT_SLUG)}`,
        );
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result?.message || "Failed to load Student Corner");
        }

        if (result?.exists === false || !result?.data) {
          setStudentCorner(null);
          return;
        }

        setStudentCorner(result.data);
      } catch (err) {
        console.error("Student Corner Error:", err);
        setError(err.message || "Failed to load Student Corner");
      } finally {
        setLoading(false);
      }
    };

    loadStudentCorner();
  }, []);

  const notices = useMemo(() => {
    if (!studentCorner || !Array.isArray(studentCorner.notices)) return [];
    return studentCorner.notices
      .filter((item) => item.isActive !== false)
      .sort(
        (a, b) => Number(a.displayOrder || 999) - Number(b.displayOrder || 999),
      );
  }, [studentCorner]);

  const timeTables = useMemo(() => {
    if (!studentCorner || !Array.isArray(studentCorner.timeTables)) return [];
    return studentCorner.timeTables
      .filter((item) => item.isActive !== false)
      .sort(
        (a, b) => Number(a.displayOrder || 999) - Number(b.displayOrder || 999),
      );
  }, [studentCorner]);

  const syllabus = useMemo(() => {
    if (!studentCorner || !Array.isArray(studentCorner.syllabus)) return [];
    return studentCorner.syllabus
      .filter((item) => item.isActive !== false)
      .sort(
        (a, b) => Number(a.displayOrder || 999) - Number(b.displayOrder || 999),
      );
  }, [studentCorner]);

  const totalNoticePages = Math.max(1, Math.ceil(notices.length / noticesPerPage));
  const safeNoticePage = Math.min(currentNoticePage, totalNoticePages);
  const noticeStartIndex = (safeNoticePage - 1) * noticesPerPage;
  const currentNotices = notices.slice(
    noticeStartIndex,
    noticeStartIndex + noticesPerPage,
  );

  useEffect(() => {
    setCurrentNoticePage(1);
  }, [notices.length]);

  return (
    <DepartmentStudentCornerView
      loading={loading}
      error={error}
      notices={notices}
      timeTables={timeTables}
      syllabus={syllabus}
      currentNoticePage={safeNoticePage}
      totalNoticePages={totalNoticePages}
      onNoticePageChange={setCurrentNoticePage}
      currentNotices={currentNotices}
    />
  );
};

export default StudentCorner;

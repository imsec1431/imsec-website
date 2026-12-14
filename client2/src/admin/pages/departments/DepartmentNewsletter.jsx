import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaCheckCircle,
  FaEdit,
  FaExternalLinkAlt,
  FaNewspaper,
  FaPlus,
  FaTimes,
  FaTimesCircle,
  FaTrash,
} from "react-icons/fa";

// Reuses the research-journals admin table styles (drj-*).
import "./department-research-journals.css";
import "./department-newsletter.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api`;

const PERIODS = ["January - June", "July - December"];

const emptyForm = () => ({
  title: "",
  year: String(new Date().getFullYear()),
  period: new Date().getMonth() < 6 ? PERIODS[0] : PERIODS[1],
  description: "",
  pdfUrl: "",
  order: 0,
  isActive: true,
});

const request = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result?.message || "Request failed");
  }
  return result;
};

const DepartmentNewsletter = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [department, setDepartment] = useState(null);
  const [newsletters, setNewsletters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  /* =========================================================
     LOAD DEPARTMENT + NEWSLETTERS
  ========================================================= */

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const departmentResult = await request(
          `${API_URL}/departments/slug/${encodeURIComponent(slug)}`,
        );
        const departmentData = departmentResult?.data;
        if (!departmentData?._id) throw new Error("Department not found");
        setDepartment(departmentData);

        const newsletterResult = await request(
          `${API_URL}/department-newsletters/department/${departmentData._id}`,
        );
        setNewsletters(newsletterResult?.data || []);
      } catch (err) {
        console.error("Error loading department newsletters:", err);
        setError(err.message || "Failed to load newsletters");
      } finally {
        setLoading(false);
      }
    };

    if (slug) loadData();
  }, [slug]);

  /* =========================================================
     FORM
  ========================================================= */

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm());
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title || "",
      year: String(item.year || ""),
      period: item.period || PERIODS[0],
      description: item.description || "",
      pdfUrl: item.pdfUrl || "",
      order: item.order ?? 0,
      isActive: item.isActive !== false,
    });
    setFormError("");
    setFormOpen(true);
  };

  const closeForm = () => {
    if (!saving) setFormOpen(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) return setFormError("Title is required.");
    if (!/^\d{4}$/.test(String(form.year).trim())) {
      return setFormError("Please enter a valid 4-digit year.");
    }
    if (!/^https?:\/\/\S+$/i.test(form.pdfUrl.trim())) {
      return setFormError("Please enter a valid PDF link starting with http:// or https://");
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      pdfUrl: form.pdfUrl.trim(),
      year: Number(form.year),
      order: Number(form.order) || 0,
    };

    try {
      setSaving(true);
      setFormError("");

      if (editingId) {
        const result = await request(`${API_URL}/department-newsletters/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setNewsletters((prev) =>
          prev.map((item) => (item._id === editingId ? result.data : item)),
        );
      } else {
        const result = await request(`${API_URL}/department-newsletters`, {
          method: "POST",
          body: JSON.stringify({ ...payload, department: department._id }),
        });
        setNewsletters((prev) => [result.data, ...prev]);
      }

      setFormOpen(false);
    } catch (err) {
      setFormError(err.message || "Failed to save newsletter");
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     DELETE
  ========================================================= */

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this newsletter?")) return;

    try {
      setDeletingId(id);
      await request(`${API_URL}/department-newsletters/${id}`, { method: "DELETE" });
      setNewsletters((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.message || "Failed to delete newsletter");
    } finally {
      setDeletingId(null);
    }
  };

  const goBack = () => {
    navigate(`/imsec-control-center/departments/${encodeURIComponent(slug)}`);
  };

  /* =========================================================
     STATES
  ========================================================= */

  if (loading) {
    return (
      <div className="department-research-journals-page">
        <div className="drj-loading">
          <div className="drj-spinner"></div>
          <h3>Loading Newsletters...</h3>
          <p>Please wait.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="department-research-journals-page">
        <div className="drj-error">
          <h3>Unable to Load Newsletters</h3>
          <p>{error}</p>
          <button type="button" className="drj-back-btn" onClick={goBack}>
            <FaArrowLeft />
            Back to Department
          </button>
        </div>
      </div>
    );
  }

  /* =========================================================
     MAIN
  ========================================================= */

  return (
    <div className="department-research-journals-page">
      <div className="drj-header">
        <div className="drj-header-left">
          <button
            type="button"
            className="drj-back-icon-btn"
            onClick={goBack}
            title="Back to Department"
          >
            <FaArrowLeft />
          </button>

          <div className="drj-title-icon">
            <FaNewspaper />
          </div>

          <div>
            <h1>Department Newsletter</h1>
            <p>{department?.name || "Department"} • Published every 6 months</p>
          </div>
        </div>

        <button type="button" className="drj-add-btn" onClick={openAdd}>
          <FaPlus />
          Add Newsletter
        </button>
      </div>

      <div className="drj-department-card">
        <div>
          <span className="drj-label">Department</span>
          <h2>{department?.name || "Department"}</h2>
        </div>

        <div className="drj-count-box">
          <strong>{newsletters.length}</strong>
          <span>{newsletters.length === 1 ? "Newsletter" : "Newsletters"}</span>
        </div>
      </div>

      {newsletters.length === 0 ? (
        <div className="drj-empty">
          <div className="drj-empty-icon">
            <FaNewspaper />
          </div>
          <h2>No Newsletters Found</h2>
          <p>No newsletters have been added for this department yet.</p>
          <button type="button" className="drj-add-btn" onClick={openAdd}>
            <FaPlus />
            Add First Newsletter
          </button>
        </div>
      ) : (
        <div className="drj-table-card">
          <div className="drj-table-wrapper">
            <table className="drj-table">
              <thead>
                <tr>
                  <th>Sr.</th>
                  <th>Newsletter</th>
                  <th>Edition</th>
                  <th>PDF</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {newsletters.map((item, index) => (
                  <tr key={item._id}>
                    <td>
                      <span className="drj-number">{index + 1}</span>
                    </td>

                    <td>
                      <div className="drj-journal-info">
                        <div className="drj-journal-placeholder">
                          <FaNewspaper />
                        </div>
                        <div>
                          <strong>{item.title}</strong>
                          {item.description && <p>{item.description}</p>}
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="dnl-edition">
                        {item.period} {item.year}
                      </span>
                    </td>

                    <td>
                      <a
                        className="dnl-pdf-link"
                        href={item.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View PDF <FaExternalLinkAlt />
                      </a>
                    </td>

                    <td>
                      {item.isActive ? (
                        <span className="drj-status active">
                          <FaCheckCircle />
                          Active
                        </span>
                      ) : (
                        <span className="drj-status inactive">
                          <FaTimesCircle />
                          Inactive
                        </span>
                      )}
                    </td>

                    <td>{item.order ?? 0}</td>

                    <td>
                      <div className="drj-actions">
                        <button
                          type="button"
                          className="drj-edit-btn"
                          onClick={() => openEdit(item)}
                          title="Edit Newsletter"
                        >
                          <FaEdit />
                        </button>
                        <button
                          type="button"
                          className="drj-delete-btn"
                          onClick={() => handleDelete(item._id)}
                          disabled={deletingId === item._id}
                          title="Delete Newsletter"
                        >
                          {deletingId === item._id ? (
                            <span className="drj-mini-spinner"></span>
                          ) : (
                            <FaTrash />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================
          ADD / EDIT MODAL
      ===================================================== */}
      {formOpen && (
        <div className="dnl-overlay" onClick={closeForm}>
          <form
            className="dnl-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
          >
            <div className="dnl-modal-head">
              <h2>{editingId ? "Edit Newsletter" : "Add Newsletter"}</h2>
              <button type="button" className="dnl-close" onClick={closeForm}>
                <FaTimes />
              </button>
            </div>

            {formError && <div className="dnl-form-error">{formError}</div>}

            <label className="dnl-field">
              <span>Title *</span>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. MCA Newsletter Vol. 5"
                required
              />
            </label>

            <div className="dnl-row">
              <label className="dnl-field">
                <span>Year *</span>
                <input
                  name="year"
                  type="number"
                  min="1990"
                  max="2100"
                  value={form.year}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="dnl-field">
                <span>Edition (6 months) *</span>
                <select name="period" value={form.period} onChange={handleChange}>
                  {PERIODS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="dnl-field">
              <span>Description</span>
              <textarea
                name="description"
                rows={4}
                value={form.description}
                onChange={handleChange}
                placeholder="Short summary of this edition"
              />
            </label>

            <label className="dnl-field">
              <span>PDF Link *</span>
              <input
                name="pdfUrl"
                type="url"
                value={form.pdfUrl}
                onChange={handleChange}
                placeholder="https://..."
                required
              />
            </label>

            <div className="dnl-row">
              <label className="dnl-field">
                <span>Display Order</span>
                <input
                  name="order"
                  type="number"
                  value={form.order}
                  onChange={handleChange}
                />
              </label>

              <label className="dnl-check">
                <input
                  name="isActive"
                  type="checkbox"
                  checked={form.isActive}
                  onChange={handleChange}
                />
                <span>Active (show on website)</span>
              </label>
            </div>

            <div className="dnl-modal-actions">
              <button type="button" className="dnl-cancel" onClick={closeForm}>
                Cancel
              </button>
              <button type="submit" className="drj-add-btn" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update Newsletter" : "Save Newsletter"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default DepartmentNewsletter;

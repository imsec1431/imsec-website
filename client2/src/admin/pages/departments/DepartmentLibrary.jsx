import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaBook,
  FaCheckCircle,
  FaEdit,
  FaExternalLinkAlt,
  FaPlus,
  FaTimes,
  FaTimesCircle,
  FaTrash,
} from "react-icons/fa";

// Reuses the research-journals table styles (drj-*) and newsletter modal styles (dnl-*).
import "./department-research-journals.css";
import "./department-newsletter.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api`;

const CATEGORIES = [
  "E-Book",
  "Question Paper",
  "Lab Manual",
  "Study Material",
  "Lecture Note",
  "Presentation",
  "Project Report",
  "Other",
];

const ROMAN = ["—", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

const toDateInput = (value) => {
  const d = value ? new Date(value) : new Date();
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
};

const formatDate = (value) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const emptyForm = () => ({
  title: "",
  author: "",
  category: "Study Material",
  semester: "0",
  description: "",
  fileUrl: "",
  uploadedOn: toDateInput(),
  order: 0,
  isActive: true,
});

const request = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result?.message || "Request failed");
  return result;
};

const DepartmentLibrary = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [department, setDepartment] = useState(null);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  /* =========================================================
     LOAD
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

        const libraryResult = await request(
          `${API_URL}/department-library/department/${departmentData._id}`,
        );
        setResources(libraryResult?.data || []);
      } catch (err) {
        console.error("Error loading department library:", err);
        setError(err.message || "Failed to load library resources");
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
      author: item.author || "",
      category: item.category || "Study Material",
      semester: String(item.semester || 0),
      description: item.description || "",
      fileUrl: item.fileUrl || "",
      uploadedOn: toDateInput(item.uploadedOn),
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

    if (!form.title.trim()) return setFormError("Resource title is required.");
    if (!/^https?:\/\/\S+$/i.test(form.fileUrl.trim())) {
      return setFormError("Please enter a valid resource link starting with http:// or https://");
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      author: form.author.trim(),
      description: form.description.trim(),
      fileUrl: form.fileUrl.trim(),
      semester: Number(form.semester) || 0,
      order: Number(form.order) || 0,
    };

    try {
      setSaving(true);
      setFormError("");

      const result = editingId
        ? await request(`${API_URL}/department-library/${editingId}`, {
            method: "PUT",
            body: JSON.stringify(payload),
          })
        : await request(`${API_URL}/department-library`, {
            method: "POST",
            body: JSON.stringify({ ...payload, department: department._id }),
          });

      setResources((prev) =>
        editingId
          ? prev.map((item) => (item._id === editingId ? result.data : item))
          : [result.data, ...prev],
      );
      setFormOpen(false);
    } catch (err) {
      setFormError(err.message || "Failed to save resource");
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     DELETE
  ========================================================= */

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this resource?")) return;

    try {
      setDeletingId(id);
      await request(`${API_URL}/department-library/${id}`, { method: "DELETE" });
      setResources((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.message || "Failed to delete resource");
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
          <h3>Loading Library Resources...</h3>
          <p>Please wait.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="department-research-journals-page">
        <div className="drj-error">
          <h3>Unable to Load Library Resources</h3>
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
            <FaBook />
          </div>

          <div>
            <h1>Department Library</h1>
            <p>{department?.name || "Department"} • Learning resources</p>
          </div>
        </div>

        <button type="button" className="drj-add-btn" onClick={openAdd}>
          <FaPlus />
          Add Resource
        </button>
      </div>

      <div className="drj-department-card">
        <div>
          <span className="drj-label">Department</span>
          <h2>{department?.name || "Department"}</h2>
        </div>

        <div className="drj-count-box">
          <strong>{resources.length}</strong>
          <span>{resources.length === 1 ? "Resource" : "Resources"}</span>
        </div>
      </div>

      {resources.length === 0 ? (
        <div className="drj-empty">
          <div className="drj-empty-icon">
            <FaBook />
          </div>
          <h2>No Library Resources Found</h2>
          <p>No resources have been added for this department yet.</p>
          <button type="button" className="drj-add-btn" onClick={openAdd}>
            <FaPlus />
            Add First Resource
          </button>
        </div>
      ) : (
        <div className="drj-table-card">
          <div className="drj-table-wrapper">
            <table className="drj-table">
              <thead>
                <tr>
                  <th>Sr.</th>
                  <th>Resource</th>
                  <th>Category</th>
                  <th>Semester</th>
                  <th>Uploaded On</th>
                  <th>File</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {resources.map((item, index) => (
                  <tr key={item._id}>
                    <td>
                      <span className="drj-number">{index + 1}</span>
                    </td>

                    <td>
                      <div>
                        <strong>{item.title}</strong>
                        {item.author && <p className="dmou-desc">By {item.author}</p>}
                      </div>
                    </td>

                    <td>
                      <span className="dnl-edition">{item.category}</span>
                    </td>

                    <td>{ROMAN[item.semester] || "—"}</td>

                    <td>{formatDate(item.uploadedOn)}</td>

                    <td>
                      <a
                        className="dnl-pdf-link"
                        href={item.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View <FaExternalLinkAlt />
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
                          title="Edit Resource"
                        >
                          <FaEdit />
                        </button>
                        <button
                          type="button"
                          className="drj-delete-btn"
                          onClick={() => handleDelete(item._id)}
                          disabled={deletingId === item._id}
                          title="Delete Resource"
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
              <h2>{editingId ? "Edit Resource" : "Add Resource"}</h2>
              <button type="button" className="dnl-close" onClick={closeForm}>
                <FaTimes />
              </button>
            </div>

            {formError && <div className="dnl-form-error">{formError}</div>}

            <label className="dnl-field">
              <span>Resource Title *</span>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Database Management System (DBMS) – Notes"
                required
              />
            </label>

            <label className="dnl-field">
              <span>Author / Faculty</span>
              <input
                name="author"
                value={form.author}
                onChange={handleChange}
                placeholder="Optional"
              />
            </label>

            <div className="dnl-row">
              <label className="dnl-field">
                <span>Category *</span>
                <select name="category" value={form.category} onChange={handleChange}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="dnl-field">
                <span>Semester</span>
                <select name="semester" value={form.semester} onChange={handleChange}>
                  <option value="0">Not specific</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={String(s)}>
                      Semester {ROMAN[s]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="dnl-field">
              <span>Resource Link (PDF / Drive) *</span>
              <input
                name="fileUrl"
                type="url"
                value={form.fileUrl}
                onChange={handleChange}
                placeholder="https://..."
                required
              />
            </label>

            <label className="dnl-field">
              <span>Description</span>
              <textarea
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                placeholder="Optional"
              />
            </label>

            <div className="dnl-row">
              <label className="dnl-field">
                <span>Uploaded On</span>
                <input
                  name="uploadedOn"
                  type="date"
                  value={form.uploadedOn}
                  onChange={handleChange}
                />
              </label>

              <label className="dnl-field">
                <span>Display Order</span>
                <input
                  name="order"
                  type="number"
                  value={form.order}
                  onChange={handleChange}
                />
              </label>
            </div>

            <label className="dnl-check">
              <input
                name="isActive"
                type="checkbox"
                checked={form.isActive}
                onChange={handleChange}
              />
              <span>Active (show on website)</span>
            </label>

            <div className="dnl-modal-actions">
              <button type="button" className="dnl-cancel" onClick={closeForm}>
                Cancel
              </button>
              <button type="submit" className="drj-add-btn" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update Resource" : "Save Resource"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default DepartmentLibrary;

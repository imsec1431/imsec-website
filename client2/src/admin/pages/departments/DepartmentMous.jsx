import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaCheckCircle,
  FaEdit,
  FaExternalLinkAlt,
  FaHandshake,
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

const MAX_LOGO_BYTES = 50 * 1024; // 50 KB

const CATEGORIES = ["Industry", "Academic", "Research", "Other"];

const emptyForm = () => ({
  organization: "",
  title: "",
  category: "Industry",
  year: String(new Date().getFullYear()),
  description: "",
  pdfUrl: "",
  order: 0,
  isActive: true,
});

const readJson = async (response) => {
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result?.message || "Request failed");
  return result;
};

const DepartmentMous = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [department, setDepartment] = useState(null);
  const [mous, setMous] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [removeLogo, setRemoveLogo] = useState(false);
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

        const departmentResult = await readJson(
          await fetch(`${API_URL}/departments/slug/${encodeURIComponent(slug)}`),
        );
        const departmentData = departmentResult?.data;
        if (!departmentData?._id) throw new Error("Department not found");
        setDepartment(departmentData);

        const mouResult = await readJson(
          await fetch(`${API_URL}/department-mous/department/${departmentData._id}`),
        );
        setMous(mouResult?.data || []);
      } catch (err) {
        console.error("Error loading department MoUs:", err);
        setError(err.message || "Failed to load MoUs");
      } finally {
        setLoading(false);
      }
    };

    if (slug) loadData();
  }, [slug]);

  // Free the object URL used for a newly picked logo preview.
  useEffect(
    () => () => {
      if (logoPreview.startsWith("blob:")) URL.revokeObjectURL(logoPreview);
    },
    [logoPreview],
  );

  /* =========================================================
     FORM
  ========================================================= */

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm());
    setLogoFile(null);
    setLogoPreview("");
    setRemoveLogo(false);
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      organization: item.organization || "",
      title: item.title || "",
      category: item.category || "Industry",
      year: String(item.year || ""),
      description: item.description || "",
      pdfUrl: item.pdfUrl || "",
      order: item.order ?? 0,
      isActive: item.isActive !== false,
    });
    setLogoFile(null);
    setLogoPreview(item.logo || "");
    setRemoveLogo(false);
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

  const handleLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(jpe?g|png|webp)$/i.test(file.type)) {
      setFormError("Logo must be a JPG, PNG or WEBP image.");
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setFormError("Logo must be 50 KB or smaller.");
      e.target.value = "";
      return;
    }
    setFormError("");
    setLogoFile(file);
    setRemoveLogo(false);
    setLogoPreview(URL.createObjectURL(file));
  };

  const clearLogo = () => {
    setLogoFile(null);
    setLogoPreview("");
    setRemoveLogo(Boolean(editingId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.organization.trim()) return setFormError("Organization / Partner is required.");
    if (!form.title.trim()) return setFormError("MoU title / focus area is required.");
    if (!/^\d{4}$/.test(String(form.year).trim())) {
      return setFormError("Please enter a valid 4-digit year.");
    }
    if (form.pdfUrl.trim() && !/^https?:\/\/\S+$/i.test(form.pdfUrl.trim())) {
      return setFormError("Document link must start with http:// or https://");
    }

    const data = new FormData();
    data.append("organization", form.organization.trim());
    data.append("title", form.title.trim());
    data.append("category", form.category);
    data.append("year", String(form.year).trim());
    data.append("description", form.description.trim());
    data.append("pdfUrl", form.pdfUrl.trim());
    data.append("order", String(Number(form.order) || 0));
    data.append("isActive", String(form.isActive));
    if (logoFile) data.append("logo", logoFile);
    if (removeLogo) data.append("removeLogo", "true");
    if (!editingId) data.append("department", department._id);

    try {
      setSaving(true);
      setFormError("");

      const result = await readJson(
        await fetch(
          editingId
            ? `${API_URL}/department-mous/${editingId}`
            : `${API_URL}/department-mous`,
          { method: editingId ? "PUT" : "POST", body: data },
        ),
      );

      setMous((prev) =>
        editingId
          ? prev.map((item) => (item._id === editingId ? result.data : item))
          : [result.data, ...prev],
      );
      setFormOpen(false);
    } catch (err) {
      setFormError(err.message || "Failed to save MoU");
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     DELETE
  ========================================================= */

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this MoU?")) return;

    try {
      setDeletingId(id);
      await readJson(await fetch(`${API_URL}/department-mous/${id}`, { method: "DELETE" }));
      setMous((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.message || "Failed to delete MoU");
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
          <h3>Loading MoUs...</h3>
          <p>Please wait.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="department-research-journals-page">
        <div className="drj-error">
          <h3>Unable to Load MoUs</h3>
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
            <FaHandshake />
          </div>

          <div>
            <h1>Department MoUs</h1>
            <p>{department?.name || "Department"} • Memoranda of Understanding</p>
          </div>
        </div>

        <button type="button" className="drj-add-btn" onClick={openAdd}>
          <FaPlus />
          Add MoU
        </button>
      </div>

      <div className="drj-department-card">
        <div>
          <span className="drj-label">Department</span>
          <h2>{department?.name || "Department"}</h2>
        </div>

        <div className="drj-count-box">
          <strong>{mous.length}</strong>
          <span>{mous.length === 1 ? "MoU" : "MoUs"}</span>
        </div>
      </div>

      {mous.length === 0 ? (
        <div className="drj-empty">
          <div className="drj-empty-icon">
            <FaHandshake />
          </div>
          <h2>No MoUs Found</h2>
          <p>No MoUs have been added for this department yet.</p>
          <button type="button" className="drj-add-btn" onClick={openAdd}>
            <FaPlus />
            Add First MoU
          </button>
        </div>
      ) : (
        <div className="drj-table-card">
          <div className="drj-table-wrapper">
            <table className="drj-table">
              <thead>
                <tr>
                  <th>Sr.</th>
                  <th>Organization / Partner</th>
                  <th>MoU Title / Focus Area</th>
                  <th>Category</th>
                  <th>Year</th>
                  <th>Document</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {mous.map((item, index) => (
                  <tr key={item._id}>
                    <td>
                      <span className="drj-number">{index + 1}</span>
                    </td>

                    <td>
                      <div className="drj-journal-info">
                        {item.logo ? (
                          <img
                            src={item.logo}
                            alt={item.organization}
                            className="drj-journal-image dmou-logo"
                          />
                        ) : (
                          <div className="drj-journal-placeholder">
                            <FaHandshake />
                          </div>
                        )}
                        <div>
                          <strong>{item.organization}</strong>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div>
                        <strong>{item.title}</strong>
                        {item.description && (
                          <p className="dmou-desc">{item.description}</p>
                        )}
                      </div>
                    </td>

                    <td>
                      <span className="dnl-edition">{item.category} MoU</span>
                    </td>

                    <td>{item.year}</td>

                    <td>
                      {item.pdfUrl ? (
                        <a
                          className="dnl-pdf-link"
                          href={item.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View <FaExternalLinkAlt />
                        </a>
                      ) : (
                        "—"
                      )}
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
                          title="Edit MoU"
                        >
                          <FaEdit />
                        </button>
                        <button
                          type="button"
                          className="drj-delete-btn"
                          onClick={() => handleDelete(item._id)}
                          disabled={deletingId === item._id}
                          title="Delete MoU"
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
              <h2>{editingId ? "Edit MoU" : "Add MoU"}</h2>
              <button type="button" className="dnl-close" onClick={closeForm}>
                <FaTimes />
              </button>
            </div>

            {formError && <div className="dnl-form-error">{formError}</div>}

            <label className="dnl-field">
              <span>Organization / Partner *</span>
              <input
                name="organization"
                value={form.organization}
                onChange={handleChange}
                placeholder="e.g. Infosys Limited"
                required
              />
            </label>

            <label className="dnl-field">
              <span>MoU Title / Focus Area *</span>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Academic Collaboration & Skill Enhancement"
                required
              />
            </label>

            <div className="dnl-row">
              <label className="dnl-field">
                <span>Category *</span>
                <select name="category" value={form.category} onChange={handleChange}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c === "Other" ? "Other Collaboration" : `${c} MoU`}
                    </option>
                  ))}
                </select>
              </label>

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
            </div>

            <label className="dnl-field">
              <span>Description</span>
              <textarea
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                placeholder="Short note about this MoU (optional)"
              />
            </label>

            <label className="dnl-field">
              <span>MoU Document Link (PDF)</span>
              <input
                name="pdfUrl"
                type="url"
                value={form.pdfUrl}
                onChange={handleChange}
                placeholder="https://..."
              />
            </label>

            <div className="dnl-field">
              <span>Partner Logo (JPG / PNG / WEBP, max 50 KB)</span>
              <div className="dmou-logo-row">
                {logoPreview && (
                  <img src={logoPreview} alt="Logo preview" className="dmou-logo-preview" />
                )}
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleLogo} />
                {logoPreview && (
                  <button type="button" className="dnl-cancel" onClick={clearLogo}>
                    Remove
                  </button>
                )}
              </div>
            </div>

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
                {saving ? "Saving..." : editingId ? "Update MoU" : "Save MoU"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default DepartmentMous;

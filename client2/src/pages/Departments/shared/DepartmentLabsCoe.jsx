import React, { useEffect, useState } from "react";
import { FaDesktop, FaFlask, FaLaptopCode, FaServer } from "react-icons/fa";
import DepartmentSubHero from "./DepartmentSubHero";
import "../CSS/DepartmentSubSections.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api`;

export default function DepartmentLabsCoe({ slug, departmentName }) {
  const [department, setDepartment] = useState(null);
  const [infra, setInfra] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadLabs = async () => {
      try {
        setLoading(true);
        setError("");

        const deptRes = await fetch(
          `${API_URL}/departments/slug/${encodeURIComponent(slug)}`,
        );
        const deptJson = await deptRes.json();
        if (!deptRes.ok || !deptJson?.data?._id) {
          throw new Error(deptJson.message || "Department information not found");
        }

        setDepartment(deptJson.data);

        const infraRes = await fetch(
          `${API_URL}/department-infrastructure/${deptJson.data._id}`,
        );
        const infraJson = await infraRes.json();
        if (infraRes.ok && infraJson?.data) {
          setInfra(infraJson.data);
        }
      } catch (err) {
        console.error("Labs & COEs Error:", err);
        setError(err.message || "Unable to load Labs & COEs.");
      } finally {
        setLoading(false);
      }
    };

    loadLabs();
  }, [slug]);

  const displayName = department?.name || departmentName || "Department";
  const highlights = Array.isArray(infra?.highlights)
    ? [...infra.highlights].sort(
        (a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0),
      )
    : [];
  const facilities = Array.isArray(infra?.facilities)
    ? [...infra.facilities].sort(
        (a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0),
      )
    : [];

  return (
    <div className="csdSubPage">
      <DepartmentSubHero
        eyebrow="LABS & CENTRES OF EXCELLENCE"
        title={`${displayName}`}
        subtitle="Specialized computing laboratories, research facilities, and industry-collaborative COEs."
      />

      {loading ? (
        <div className="csdSubStateBox">
          <div className="csdSubSpinner" />
          <p>Loading Labs &amp; COEs...</p>
        </div>
      ) : error ? (
        <div className="csdSubStateBox is-error">
          <p>{error}</p>
        </div>
      ) : (
        <>
          <section className="csdSubCard">
            <div className="csdSubHead">
              <div className="csdSubHeadLeft">
                <span className="csdSubIconBox" aria-hidden="true">
                  <FaLaptopCode />
                </span>
                <h2 className="csdSubHeading">Laboratories &amp; COEs</h2>
              </div>
              <span className="csdSubCountMark">{highlights.length} Highlights</span>
            </div>

            {highlights.length > 0 ? (
              <div className="csdSubCardsGrid">
                {highlights.map((item, idx) => (
                  <article className="csdSubCardItem" key={item._id || idx}>
                    {item.image && (
                      <div className="csdSubThumb">
                        <img src={item.image} alt={item.title} />
                      </div>
                    )}
                    <div>
                      <h3 className="csdSubCardTitle">{item.title}</h3>
                      {item.description && (
                        <p className="csdSubCardDesc">{item.description}</p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="csdSubStateBox">
                <p>Laboratory highlights will be updated soon.</p>
              </div>
            )}
          </section>

          <section className="csdSubCard">
            <div className="csdSubHead">
              <div className="csdSubHeadLeft">
                <span className="csdSubIconBox" aria-hidden="true">
                  <FaServer />
                </span>
                <h2 className="csdSubHeading">Technical Facilities &amp; Equipment</h2>
              </div>
              <span className="csdSubCountMark">{facilities.length} Facilities</span>
            </div>

            {facilities.length > 0 ? (
              <div className="csdSubItemsGrid">
                {facilities.map((fac, idx) => (
                  <div className="csdSubItemBox" key={fac._id || idx}>
                    <span className="csdSubItemNum" aria-hidden="true">
                      {idx % 2 === 0 ? <FaDesktop /> : <FaFlask />}
                    </span>
                    <p className="csdSubItemText">{fac.title}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="csdSubStateBox">
                <p>Technical facilities details will be added soon.</p>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Alert, Button, Spinner } from "react-bootstrap";
import {
  FaArrowRight,
  FaCheck,
  FaCheckCircle,
  FaCopy,
  FaExternalLinkAlt,
  FaQrcode,
  FaRupeeSign,
  FaSyncAlt,
  FaUniversity,
  FaUpload,
} from "react-icons/fa";

import { getPublicPaymentProcedure } from "../../services/paymentProcedureService.js";

import DepartmentSubHero from "../Departments/shared/DepartmentSubHero";
import "./PaymentProcedure.css";
import "./admissionHero.css";

const PaymentProcedure = () => {
  const [paymentProcedure, setPaymentProcedure] = useState(null);
  const [copiedField, setCopiedField] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =========================================================
     LOAD DATA
  ========================================================= */

  const loadPaymentProcedure = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublicPaymentProcedure();

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to load payment procedure.",
        );
      }

      setPaymentProcedure(response?.data || null);
    } catch (err) {
      console.error("Payment Procedure Error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load payment procedure.",
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     INITIAL LOAD
  ========================================================= */

  useEffect(() => {
    loadPaymentProcedure();
  }, []);

  const handleCopyText = async (value, fieldKey) => {
    const cleanValue = String(value || "").trim();
    if (!cleanValue) return;
    try {
      await navigator.clipboard.writeText(cleanValue);
      setCopiedField(fieldKey);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === fieldKey ? "" : prev));
      }, 2000);
    } catch (err) {
      console.error("Copy error:", err);
    }
  };

  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {
    return (
      <div className="payment-procedure-public-page">
        <div className="payment-procedure-public-loading">
          <Spinner animation="border" />

          <p>Loading payment procedure...</p>
        </div>
      </div>
    );
  }

  /* =========================================================
     ERROR
  ========================================================= */

  if (error) {
    return (
      <div className="payment-procedure-public-page">
        <div className="payment-procedure-public-error">
          <Alert variant="danger">{error}</Alert>
          <button
            type="button"
            className="payment-retry-btn"
            onClick={loadPaymentProcedure}
          >
            <FaSyncAlt /> Retry
          </button>
        </div>
      </div>
    );
  }

  /* =========================================================
     NOT AVAILABLE
  ========================================================= */

  if (!paymentProcedure) {
    return (
      <div className="payment-procedure-public-page">
        <div className="payment-procedure-public-container">
          <div className="payment-procedure-public-empty">
            <div className="payment-empty-icon">
              <FaRupeeSign />
            </div>

            <span>ADMISSIONS</span>

            <h1>Payment Procedure</h1>

            <p>Payment procedure information is currently not available.</p>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     ERP URL & BANK ROWS
  ========================================================= */

  const erpUrl = paymentProcedure.erpOnlineTransactionUrl;

  const bankDetailSummary = [
    paymentProcedure.accountHolderName &&
      `Account Holder: ${paymentProcedure.accountHolderName}`,
    paymentProcedure.bankName && `Bank: ${paymentProcedure.bankName}`,
    paymentProcedure.bankAccountNumber &&
      `A/C No.: ${paymentProcedure.bankAccountNumber}`,
    paymentProcedure.ifscCode && `IFSC: ${paymentProcedure.ifscCode}`,
  ]
    .filter(Boolean)
    .join(" | ");

  const bankRows = [
    {
      index: 1,
      label: "Name of Account Holder",
      value: paymentProcedure.accountHolderName,
    },
    {
      index: 2,
      label: "Bank Name",
      value: paymentProcedure.bankName,
    },
    {
      index: 3,
      label: "Bank Branch Address",
      value: paymentProcedure.branchAddress,
    },
    {
      index: 4,
      label: "Bank A/C No.",
      value: paymentProcedure.bankAccountNumber,
      valueClass: "payment-account-number",
      copyKey: "accountNumber",
    },
    {
      index: 5,
      label: "Type of Bank A/c",
      value: paymentProcedure.accountType,
    },
    {
      index: 6,
      label: "RTGS / IFSC Code",
      value: paymentProcedure.ifscCode,
      valueClass: "payment-code",
      copyKey: "ifscCode",
    },
    {
      index: 7,
      label: "MICR Code",
      value: paymentProcedure.micrCode,
      valueClass: "payment-code",
    },
    {
      index: 8,
      label: "Bank Branch Code",
      value: paymentProcedure.branchCode,
      valueClass: "payment-code",
    },
  ];

  const populatedBankFields = bankRows.filter(
    (row) => String(row.value || "").trim().length > 0,
  ).length;

  const activeChannelsCount =
    (erpUrl ? 1 : 0) +
    (paymentProcedure.qrCodeUrl ? 1 : 0) +
    (populatedBankFields > 0 ? 1 : 0);

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  /* =========================================================
     PAGE
  ========================================================= */

  return (
    <div className="payment-procedure-public-page">
      <DepartmentSubHero
        className="admission-subhero"
        eyebrow="ADMISSIONS • FEE PAYMENT"
        title="Payment Procedure"
        subtitle="Online ERP Fee Portal, Scan & Pay QR, and RTGS / NEFT Bank Transfer Details"
      />

      <div className="payment-procedure-public-container">
        {/* ===================================================
            ONLINE TRANSACTION
        =================================================== */}

        <section
          id="payment-online-section"
          className="payment-online-section"
        >
          <div className="payment-online-content">
            <span className="payment-section-label">
              FOR ONLINE TRANSACTION
            </span>

            <h2>Online Fee Payment</h2>

            <p>
              After completing your online transaction, kindly upload your
              payment details on the ERP / Portal using the Online Transaction
              option.
            </p>

            {erpUrl && (
              <Button
                type="button"
                className="payment-erp-button"
                onClick={() =>
                  window.open(erpUrl, "_blank", "noopener,noreferrer")
                }
              >
                Online Transaction <FaExternalLinkAlt />
              </Button>
            )}
          </div>

          {/* =================================================
              QR CODE
          ================================================= */}

          <div className="payment-public-qr">
            <span className="payment-qr-label">
              <FaQrcode /> SCAN &amp; PAY
            </span>

            {paymentProcedure.qrCodeUrl ? (
              <img
                src={paymentProcedure.qrCodeUrl}
                alt="Payment QR Code"
                className="payment-public-qr-image"
              />
            ) : (
              <div className="payment-public-qr-empty">
                <span>
                  <FaQrcode />
                </span>

                <p>QR Code not available</p>
              </div>
            )}
          </div>
        </section>

        {/* ===================================================
            BANK DETAILS
        =================================================== */}

        <section id="payment-bank-section" className="payment-bank-section">
          <div className="payment-section-heading">
            <div className="payment-heading-left">
              <div className="payment-heading-icon" aria-hidden="true">
                <FaUniversity />
              </div>
              <div>
                <span>BANK INFORMATION</span>

                <h2>Payment Account Details</h2>
              </div>
            </div>

            {bankDetailSummary && (
              <button
                type="button"
                className={`payment-copy-btn ${
                  copiedField === "all" ? "is-copied" : ""
                }`}
                onClick={() => handleCopyText(bankDetailSummary, "all")}
              >
                {copiedField === "all" ? (
                  <>
                    <FaCheck /> Copied Details
                  </>
                ) : (
                  <>
                    <FaCopy /> Copy Account Summary
                  </>
                )}
              </button>
            )}
          </div>

          <div className="payment-bank-table-wrapper">
            <table className="payment-bank-table">
              <tbody>
                {bankRows.map((row) => (
                  <tr key={row.index}>
                    <th>{row.index}</th>

                    <td>{row.label}</td>

                    <td className={row.valueClass || ""}>
                      <div className="payment-cell-value">
                        <span>{row.value || "—"}</span>
                        {row.copyKey && row.value && (
                          <button
                            type="button"
                            className={`payment-inline-copy ${
                              copiedField === row.copyKey ? "is-copied" : ""
                            }`}
                            onClick={() =>
                              handleCopyText(row.value, row.copyKey)
                            }
                            aria-label={`Copy ${row.label}`}
                          >
                            {copiedField === row.copyKey ? (
                              <>
                                <FaCheck /> Copied
                              </>
                            ) : (
                              <>
                                <FaCopy /> Copy
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                <tr>
                  <th>9</th>

                  <td>Remarks</td>

                  <td className="payment-remarks">
                    {paymentProcedure.remarks
                      ?.split("\n")
                      .map((line, index) => (
                        <React.Fragment key={index}>
                          {line}

                          {index <
                            paymentProcedure.remarks.split("\n").length - 1 && (
                            <br />
                          )}
                        </React.Fragment>
                      ))}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ===================================================
            AFTER PAYMENT
        =================================================== */}

        <section className="payment-after-section">
          <div className="payment-after-icon">
            <FaCheckCircle />
          </div>

          <div className="payment-after-body">
            <span>AFTER ONLINE TRANSACTION</span>

            <h2>Upload Your Payment Details</h2>

            <p>
              After completing the online transaction, kindly upload your
              payment details on your ERP / Portal using the
              <strong> Online Transaction </strong>
              option.
            </p>

            {erpUrl && (
              <Button
                type="button"
                className="payment-after-button"
                onClick={() =>
                  window.open(erpUrl, "_blank", "noopener,noreferrer")
                }
              >
                <FaUpload /> Go to Online Transaction
              </Button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default PaymentProcedure;

import React from "react";
import { FaWhatsapp } from "react-icons/fa";
import "./WhatsAppWidget.css";

const WHATSAPP_NUMBER = "919821396582";
const WHATSAPP_DISPLAY = "+91 98213 96582";
const WHATSAPP_MESSAGE = encodeURIComponent(
  "Hello IMSEC, I would like to enquire about admissions."
);
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`;

/**
 * Floating bottom-left WhatsApp chat button rendered on public routes.
 */
const WhatsAppWidget = () => {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-floating-link"
      title={`WhatsApp: ${WHATSAPP_DISPLAY}`}
      aria-label={`Chat with IMS Engineering College on WhatsApp at ${WHATSAPP_DISPLAY}`}
    >
      <FaWhatsapp className="wa-floating-icon" aria-hidden="true" />
    </a>
  );
};

export default WhatsAppWidget;

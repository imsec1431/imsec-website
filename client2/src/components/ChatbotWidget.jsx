import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaPaperPlane, FaTimes } from "react-icons/fa";
import assistantAvatar from "./images/chatbot-girl-avatar.jpg";
import "./ChatbotWidget.css";

const QUICK_TOPICS = [
  { id: "apply", text: "Apply Now" },
  { id: "courses", text: "Courses" },
  { id: "fees", text: "Fee Structure" },
  { id: "uptac", text: "UPTAC Counselling" },
  { id: "placements", text: "Placements" },
  { id: "contact", text: "Contact" },
];

const TOPIC_RESPONSES = [
  {
    keywords: ["apply", "admission", "enroll", "form", "register"],
    text: "You can submit your admission enquiry online or review the step-by-step admissions process.",
    action: { label: "Apply for Admission", to: "/Admissions/ApplyforAdmission" },
  },
  {
    keywords: ["course", "program", "branch", "btech", "b.tech", "mtech", "m.tech", "mba", "mca"],
    text: "IMSEC offers B.Tech, M.Tech, MBA, and MCA programmes across core and emerging specializations.",
    action: { label: "Explore Courses", to: "/Academics/courses" },
  },
  {
    keywords: ["fee", "fees", "hostel", "scholarship", "payment"],
    text: "Check the complete programme fee structure, hostel details, and online payment procedure.",
    action: { label: "View Fee Structure", to: "/Admissions/FeeStructure" },
  },
  {
    keywords: ["uptac", "counselling", "counseling", "aktu", "jee"],
    text: "View UPTAC counselling guidelines, eligibility, and important dates for B.Tech / MBA / MCA admissions.",
    action: { label: "UPTAC Counselling", to: "/Admission/UPTACCounselling" },
  },
  {
    keywords: ["placement", "job", "recruit", "company", "package", "cdc"],
    text: "Explore IMSEC placement records, top recruiters, and Career Development Centre activities.",
    action: { label: "Placement Records", to: "/Placements/PlacementsRecords" },
  },
  {
    keywords: ["event", "fest", "club", "campus", "life"],
    text: "Discover campus events, student clubs, and facilities at IMSEC Ghaziabad.",
    action: { label: "Events @ IMSEC", to: "/Life@IMSEC/Events" },
  },
  {
    keywords: ["contact", "phone", "call", "email", "address", "location", "whatsapp"],
    text: "Reach IMSEC Ghaziabad at 0120-4940000, imsec@imsec.ac.in, or WhatsApp +91 98213 96582.",
    action: { label: "Contact Us", to: "/about/ContactUs" },
  },
];

const DEFAULT_RESPONSE = {
  text: "I can help with Admissions, Courses, Fee Structure, UPTAC Counselling, Placements, Events, and Contact details.",
  action: { label: "Admissions Process", to: "/Admissions/AdmissionsProcess" },
};

const INITIAL_MESSAGES = [
  {
    id: 1,
    sender: "bot",
    text: "Hi! I am your IMSEC Admissions Assistant. Pick a topic below or ask me anything.",
  },
];

function resolveBotReply(query) {
  const normalized = query.trim().toLowerCase();
  const matched = TOPIC_RESPONSES.find((entry) =>
    entry.keywords.some((kw) => normalized.includes(kw))
  );
  return matched || DEFAULT_RESPONSE;
}

/**
 * Floating bottom-right IMSEC virtual counselor chatbot opposite WhatsAppWidget.
 */
const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const messagesEndRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [isOpen, messages]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const sendQuery = (rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const reply = resolveBotReply(trimmed);
    const baseId = Date.now();

    setMessages((prev) => [
      ...prev,
      { id: baseId, sender: "user", text: trimmed },
      {
        id: baseId + 1,
        sender: "bot",
        text: reply.text,
        action: reply.action,
      },
    ]);
    setInput("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendQuery(input);
  };

  return (
    <div className="cb-widget-root">
      {isOpen && (
        <section
          id="imsec-chatbot-panel"
          className="cb-panel cb-slide-in-up"
          aria-label="IMSEC Helpdesk Chat"
        >
          <header className="cb-header">
            <div className="cb-header-info">
              <span className="cb-header-avatar-wrap">
                <img
                  src={assistantAvatar}
                  alt="IMSEC Assistant"
                  className="cb-header-avatar"
                />
                <span className="cb-status-dot" aria-hidden="true" />
              </span>
              <div>
                <div className="cb-header-title">IMSEC Helpdesk</div>
                <div className="cb-header-sub">Online • Instant Admissions Help</div>
              </div>
            </div>
            <button
              type="button"
              className="cb-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close Chatbot"
            >
              <FaTimes />
            </button>
          </header>

          <div className="cb-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`cb-bubble-row ${
                  msg.sender === "user" ? "is-user" : "is-bot"
                }`}
              >
                {msg.sender === "bot" && (
                  <img
                    src={assistantAvatar}
                    alt=""
                    aria-hidden="true"
                    className="cb-msg-avatar"
                  />
                )}
                <div className="cb-bubble">
                  <p className="cb-bubble-text">{msg.text}</p>
                  {msg.action && (
                    <Link
                      to={msg.action.to}
                      className="cb-bubble-link"
                      onClick={() => setIsOpen(false)}
                    >
                      {msg.action.label}
                    </Link>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="cb-quick-list" aria-label="Quick help topics">
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic.id}
                type="button"
                className="cb-quick-item"
                onClick={() => sendQuery(topic.text)}
              >
                {topic.text}
              </button>
            ))}
          </div>

          <form className="cb-input-row" onSubmit={handleSubmit}>
            <input
              type="text"
              className="cb-input"
              placeholder="Ask about courses, fees, apply..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
              aria-label="Type your question"
            />
            <button
              type="submit"
              className="cb-send"
              aria-label="Send message"
            >
              <FaPaperPlane aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`cb-trigger ${isOpen ? "is-open" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="imsec-chatbot-panel"
        title="Ask IMSEC Assistant"
        aria-label={isOpen ? "Close IMSEC Chatbot" : "Ask IMSEC Assistant"}
      >
        {!isOpen && (
          <>
            <span className="cb-aura-ring cb-aura-1" aria-hidden="true" />
            <span className="cb-aura-ring cb-aura-2" aria-hidden="true" />
          </>
        )}

        <span className="cb-trigger-inner">
          {isOpen ? (
            <FaTimes className="cb-trigger-close-icon" aria-hidden="true" />
          ) : (
            <img
              src={assistantAvatar}
              alt="Ask IMSEC Assistant"
              className="cb-trigger-avatar"
            />
          )}
        </span>

        {!isOpen && <span className="cb-trigger-online" aria-hidden="true" />}

        {!isOpen && (
          <span className="cb-tooltip" aria-hidden="true">
            Need help? Ask IMSEC
          </span>
        )}
      </button>
    </div>
  );
};

export default ChatbotWidget;

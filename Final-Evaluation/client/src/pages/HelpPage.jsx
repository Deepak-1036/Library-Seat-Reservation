import { useState } from "react";
import TopHeaderShell from "../components/TopHeaderShell";
import "../styles/help.css";

const faqItems = [
  {
    id: "reservations",
    question: "How do I reserve a seat?",
    answer:
      "Go to the Browse Resources page, select the seat or resource you want, choose an available date and time, and confirm your reservation."
  },
  {
    id: "queue",
    question: "What happens when a resource is unavailable?",
    answer:
      "If a resource is currently unavailable, you can join the queue. You will receive a notification when the resource becomes available."
  },
  {
    id: "account",
    question: "How can I update my profile?",
    answer:
      'Open your Profile page and click "Edit Profile". You can update your personal information from there.'
  },
  {
    id: "password",
    question: "How do I change my password?",
    answer:
      'Go to your Profile page and select "Change Password" under the Password & Security section.'
  },
  {
    id: "history",
    question: "Where can I see my previous reservations?",
    answer:
      "Open the History page from the sidebar to view your completed and previous reservations."
  }
];

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [openId, setOpenId] = useState(null);

  const normalized = searchQuery.toLowerCase().trim();
  const visibleFaqs = faqItems.filter((item) => {
    if (!normalized) return true;
    return `${item.question} ${item.answer}`.toLowerCase().includes(normalized);
  });

  return (
    <TopHeaderShell pageClass="page-help" mainClassName="help-page">
      <section className="help-page-header">
        <span className="help-page-label">SUPPORT</span>
        <h1>Help &amp; Support</h1>
        <p>Find answers to common questions and get help with your library account.</p>
      </section>

      <section className="help-search-card">
        <div className="help-search-icon">🔍</div>
        <div className="help-search-content">
          <h2>How can we help you?</h2>
          <p>Search for answers to your questions.</p>
          <div className="help-search">
            <input
              type="text"
              id="helpSearch"
              placeholder="Search for help..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="button" onClick={() => setSearchQuery((q) => q.trim())}>
              Search
            </button>
          </div>
        </div>
      </section>

      <section className="help-section">
        <div className="section-title">
          <span>QUICK HELP</span>
          <h2>Common Topics</h2>
        </div>

        <div className="help-topic-grid">
          <a href="#reservations" className="help-topic-card">
            <div className="topic-icon">🗓️</div>
            <div>
              <h3>Reservations</h3>
              <p>Learn how to reserve seats and library resources.</p>
            </div>
          </a>

          <a href="#queue" className="help-topic-card">
            <div className="topic-icon">⏳</div>
            <div>
              <h3>Queue System</h3>
              <p>Understand how the waiting queue works.</p>
            </div>
          </a>

          <a href="#account" className="help-topic-card">
            <div className="topic-icon">👤</div>
            <div>
              <h3>Account</h3>
              <p>Manage your profile and account information.</p>
            </div>
          </a>

          <a href="#password" className="help-topic-card">
            <div className="topic-icon">🔐</div>
            <div>
              <h3>Password &amp; Security</h3>
              <p>Get help changing your password and securing your account.</p>
            </div>
          </a>
        </div>
      </section>

      <section className="help-section faq-section">
        <div className="section-title">
          <span>FAQ</span>
          <h2>Frequently Asked Questions</h2>
        </div>

        <div className="faq-list">
          {visibleFaqs.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`faq-item${isOpen ? " open" : ""}`}
                id={item.id}
              >
                <button
                  type="button"
                  className="faq-question"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                >
                  <span>{item.question}</span>
                  <span className="faq-arrow">{isOpen ? "−" : "+"}</span>
                </button>
                <div className="faq-answer">
                  <p>{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="contact-support">
        <div className="contact-icon">💬</div>
        <div className="contact-content">
          <span>STILL NEED HELP?</span>
          <h2>Contact Library Support</h2>
          <p>
            If you couldn&apos;t find the answer you were looking for, our support team can help.
          </p>
        </div>
        <a href="mailto:support@library.com" className="contact-btn">
          Contact Support
        </a>
      </section>

      <footer className="help-footer">
        <span>Library Seat &amp; Resource Reservation</span>
        <strong>•</strong>
        <span>Help &amp; Support</span>
      </footer>
    </TopHeaderShell>
  );
}

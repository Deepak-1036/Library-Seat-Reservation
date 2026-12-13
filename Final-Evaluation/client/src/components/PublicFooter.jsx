import { Link } from "react-router-dom";

export default function PublicFooter() {
  return (
    <>
      <footer>
        <div className="footer-brand">
          <div className="logo">
            <div className="logo-icon">📖</div>
            <div className="logo-text">
              <h2>Library</h2>
              <p>Seat &amp; Resource Reservation</p>
            </div>
          </div>
          <p className="footer-description">
            Making library access simple, smart, and student-friendly.
          </p>
        </div>

        <div className="footer-column">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/resources">Browse Resources</Link>
          <Link to="/about">About Us</Link>
        </div>

        <div className="footer-column">
          <h3>Support</h3>
          <Link to="/help">Help &amp; Support</Link>
          <Link to="/help">FAQ</Link>
          <Link to="/help">Contact Us</Link>
        </div>

        <div className="footer-column">
          <h3>Connect With Us</h3>
          <div className="social-icons">
            <span>f</span>
            <span>◎</span>
            <span>𝕏</span>
            <span>✉</span>
          </div>
        </div>
      </footer>

      <div className="copyright">
        © 2026 Library Seat &amp; Resource Reservation System. All rights reserved.
      </div>
    </>
  );
}

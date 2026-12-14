import { Link } from "react-router-dom";
import PublicFooter from "../components/PublicFooter";
import PublicNavbar from "../components/PublicNavbar";
import { useAuth } from "../context/AuthContext";

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="page-home">
      <PublicNavbar showMenuToggle />

      <section className="hero">
        <div className="hero-content">
          <p className="hero-label">SMART LIBRARY RESERVATION</p>

          <h1>
            Find Your Space.
            <span>Learn Without Limits.</span>
          </h1>

          <p className="hero-description">
            Reserve library seats and resources in advance, skip the wait, and make the most of
            your time at the library.
          </p>

          <div className="hero-buttons" id="heroAuthButtons">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="primary-btn">
                  Go to Dashboard →
                </Link>
                <Link to="/resources" className="secondary-btn">
                  Reserve a Seat
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="primary-btn">
                  Login to Your Account →
                </Link>
                <Link to="/register" className="secondary-btn">
                  Register Now
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="library-scene">
          <div className="bookshelf">
            <div className="shelf" />
            <div className="shelf" />
            <div className="shelf" />
            <div className="books">
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>

          <div className="window">
            <div className="window-line vertical" />
            <div className="window-line horizontal" />
          </div>

          <div className="table">
            <div className="laptop">
              <div className="screen" />
            </div>
          </div>

          <div className="chair" />
          <div className="plant">
            <div className="pot" />
            <div className="leaf leaf1" />
            <div className="leaf leaf2" />
            <div className="leaf leaf3" />
          </div>
        </div>
      </section>

      <section className="features">
        <div className="section-heading">
          <p>WHY USE OUR SYSTEM?</p>
          <h2>A Better Library Experience</h2>
          <span>
            Everything you need to make your library experience simple and convenient.
          </span>
        </div>

        <div className="feature-container">
          <div className="feature-card">
            <div className="feature-icon">💺</div>
            <h3>Easy Reservations</h3>
            <p>Reserve library seats and resources quickly and easily.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>Priority Queue</h3>
            <p>Join the waiting queue and get your turn based on priority.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔔</div>
            <h3>Instant Notifications</h3>
            <p>Get updates about your reservations and queue status.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🕘</div>
            <h3>Reservation History</h3>
            <p>View your previous reservations whenever you need.</p>
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="cta-icon">📚</div>
        <div className="cta-content">
          <h2>Ready to Get Started?</h2>
          <p>
            Login to your account or create a new one to start reserving your favorite resources.
          </p>
        </div>
        <div className="cta-buttons" id="ctaAuthButtons">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="primary-btn">
                Go to Dashboard
              </Link>
              <Link to="/reservations" className="secondary-btn">
                My Reservations
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="primary-btn">
                Login
              </Link>
              <Link to="/register" className="secondary-btn">
                Register
              </Link>
            </>
          )}
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

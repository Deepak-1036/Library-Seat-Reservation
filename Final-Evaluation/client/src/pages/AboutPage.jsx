import PublicNavbar from "../components/PublicNavbar";
import "../styles/about.css";

export default function AboutPage() {
  return (
    <div className="page-about">
      <PublicNavbar variant="about" />

      <main className="about-container">
        <section className="about-hero">
          <div className="about-label">ABOUT OUR SYSTEM</div>
          <h1>
            Making Library Resources <span>Simple &amp; Accessible</span>
          </h1>
          <p>
            Library Seat &amp; Resource Reservation is a centralized platform designed to make it
            easier for students and faculty to find, reserve and manage library resources.
          </p>
        </section>

        <section className="about-section">
          <div className="about-text">
            <h2>What is this system?</h2>
            <p>
              Our Library Seat &amp; Resource Reservation System provides a simple digital way to
              manage library seats and other resources.
            </p>
            <p>
              Instead of manually checking whether a seat, study room, computer or other resource
              is available, users can browse resources and make reservations directly through the
              platform.
            </p>
            <p>
              The system also provides a priority queue for resources that are currently reserved,
              allowing users to join the queue and get access when the resource becomes available.
            </p>
          </div>

          <div className="about-visual">
            <div className="visual-icon">📚</div>
            <h3>Smarter Library Management</h3>
            <p>
              One centralized platform for discovering, reserving and managing library resources.
            </p>
          </div>
        </section>

        <section className="features-section">
          <div className="section-heading">
            <span>OUR FEATURES</span>
            <h2>Everything You Need</h2>
            <p>Designed to make library resource management easier and more organized.</p>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🔎</div>
              <h3>Browse Resources</h3>
              <p>
                Easily search and filter library seats, books, computers, rooms and equipment.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">📅</div>
              <h3>Easy Reservations</h3>
              <p>
                Reserve available resources and manage your reservations from one place.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">⏳</div>
              <h3>Priority Queue</h3>
              <p>Join a priority queue when a resource is already reserved.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <h3>Secure Access</h3>
              <p>
                Role-based access helps ensure that users only access the features they are
                authorized to use.
              </p>
            </div>
          </div>
        </section>

        <section className="how-section">
          <div className="section-heading">
            <span>HOW IT WORKS</span>
            <h2>Simple. Fast. Organized.</h2>
            <p>Reserve your library resource in just a few simple steps.</p>
          </div>

          <div className="steps">
            <div className="step">
              <div className="step-number">01</div>
              <div>
                <h3>Create an Account</h3>
                <p>Register your account to access the reservation system.</p>
              </div>
            </div>

            <div className="step">
              <div className="step-number">02</div>
              <div>
                <h3>Find a Resource</h3>
                <p>
                  Browse available seats, rooms, computers and other library resources.
                </p>
              </div>
            </div>

            <div className="step">
              <div className="step-number">03</div>
              <div>
                <h3>Reserve or Join Queue</h3>
                <p>
                  Reserve an available resource or join the queue if it is occupied.
                </p>
              </div>
            </div>

            <div className="step">
              <div className="step-number">04</div>
              <div>
                <h3>Manage Your Reservation</h3>
                <p>View, manage or cancel your reservations from your account.</p>
              </div>
            </div>
          </div>
        </section>

        <footer className="about-footer">
          <span>Library Seat &amp; Resource Reservation</span>
          <strong>• Smart Library Management</strong>
        </footer>
      </main>
    </div>
  );
}

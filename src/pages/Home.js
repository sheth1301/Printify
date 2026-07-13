import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import "./Home.css";

const features = [
  {
    title: "Fast printing",
    desc: "Upload files in minutes and send print jobs directly to nearby shops without standing in line.",
  },
  {
    title: "Order tracking",
    desc: "Follow every order stage from request to pickup with clear updates you can understand at a glance.",
  },
  {
    title: "Online payment",
    desc: "Pay before pickup and keep every receipt easy to review whenever you need it.",
  },
  {
    title: "Focused dashboards",
    desc: "Customers and shop owners each get a focused dashboard designed around their daily work.",
  },
];

const steps = [
  { num: "01", title: "Upload", desc: "Choose your document and set the print options that match the job." },
  { num: "02", title: "Pay", desc: "Complete payment online and confirm your order in just a few clicks." },
  { num: "03", title: "Print", desc: "The shop owner accepts the order, starts the job, and keeps your progress updated." },
  { num: "04", title: "Collect", desc: "Pick up the finished job once the order reaches ready or completed status." },
];

const highlights = [
  { label: "Order updates", value: "Live" },
  { label: "Role-based access", value: "2 dashboards" },
  { label: "Receipt support", value: "Built in" },
];

function Home() {
  return (
    <div className="page home-page">
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy anim-fade-up">
            <span className="section-tag">Modern print service</span>
            <h1>Upload, pay, print, and collect with one streamlined platform.</h1>
            <p className="hero-sub">
              PrintTech helps customers and local print shops stay connected through a fast, reliable, and easy-to-use experience.
            </p>

            <div className="hero-actions">
              <Link to="/login" className="btn btn-primary btn-lg">Login</Link>
              <Link to="/signup" className="btn btn-outline btn-lg">Sign Up</Link>
            </div>

            <div className="hero-points">
              <div><span className="live-dot live-dot-green"></span> No login required for the landing page</div>
              <div><span className="live-dot live-dot-green"></span> Track your orders in real time</div>
              <div><span className="live-dot live-dot-green"></span> Smooth experience for customers and shop owners</div>
            </div>
          </div>

          <div className="hero-panel anim-scale">
            <div className="hero-panel-card hero-panel-main">
              <div className="panel-topline">
                <span className="section-tag">Easy flow</span>
                <span className="panel-id">PRT-FLOW</span>
              </div>
              <h3>PrintTech Service Timeline</h3>
              <p className="panel-copy">From upload to pickup, every step stays clear, quick, and easy to follow.</p>

              <div className="hero-progress">
                <div className="hero-progress-line"><span></span></div>
                <div className="hero-progress-steps">
                  <div className="active">Upload</div>
                  <div className="active">Pay</div>
                  <div className="current">Print</div>
                  <div>Collect</div>
                </div>
              </div>
            </div>

            <div className="hero-floating hero-floating-left anim-drift">
              <span>User dashboard</span>
              <strong>Active orders, completed jobs, and payment receipts</strong>
            </div>

            <div className="hero-floating hero-floating-right anim-drift">
              <span>Owner dashboard</span>
              <strong>Overview, payments, and order controls</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="section highlights-section">
        <div className="container">
          <div className="highlights-grid">
            {highlights.map((item) => (
              <div key={item.label} className="highlight-card">
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section features-section">
        <div className="container">
          <div className="section-heading">
            <span className="section-tag">Features</span>
            <h2>Everything needed for modern local printing in one place</h2>
            <p>
              The experience stays simple for customers while still giving shop owners the tools they need
              to manage incoming work, order updates, and payment visibility.
            </p>
          </div>

          <div className="grid-4 features-grid">
            {features.map((feature, index) => (
              <article key={feature.title} className="feature-card" style={{ animationDelay: `${index * 0.1}s` }}>
                <span className="feature-index">0{index + 1}</span>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section process-section">
        <div className="container process-layout">
          <div className="process-copy">
            <span className="section-tag">How it works</span>
            <h2>Upload to collection in four clear steps</h2>
            <p>
              Customers can move from file upload to pickup without guessing what comes next, and owners
              always have a clear view of what needs attention next.
            </p>
            <div className="hero-actions">
              <Link to="/login" className="btn btn-primary">Login</Link>
              <Link to="/signup" className="btn btn-outline">Signup</Link>
            </div>
          </div>

          <div className="process-steps">
            {steps.map((step) => (
              <div key={step.num} className="process-step">
                <span>{step.num}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-sm cta-section">
        <div className="container">
          <div className="cta-card">
            <div>
              <span className="section-tag">Get started</span>
              <h2>Ready to place orders or manage your shop?</h2>
              <p>Choose the right entry point and move straight into the experience built for you.</p>
            </div>
            <div className="cta-actions">
              <Link to="/login" className="btn btn-primary">Login</Link>
              <Link to="/signup" className="btn btn-white">Sign Up</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Home;

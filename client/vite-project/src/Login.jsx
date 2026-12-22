import { useState } from "react";
import { useDevFlow } from "./context/useDevFlow";
import {
  ActivityIcon,
  ArrowRightIcon,
  BrandLogoIcon,
  RocketIcon,
  ShieldIcon,
} from "./components/Icons";

export default function Login() {
  const { login } = useDevFlow();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const completeLogin = (rawName, rawEmail) => {
    const cleanName = rawName.trim();
    const cleanEmail = rawEmail.trim().toLowerCase();
    if (!cleanName || !cleanEmail.includes("@")) {
      setError("Please enter your full name and a valid corporate email address.");
      return;
    }
    setError("");
    login({ name: cleanName, email: cleanEmail });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    completeLogin(name, email);
  };

  const handleDemoAccess = () => {
    completeLogin("Executive Lead", "exec@devflow.corp");
  };

  return (
    <div className="login-shell">
      <section className="login-hero">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 42 }}>
            <BrandLogoIcon size={36} />
            <div>
              <div className="brand-name" style={{ fontSize: 21 }}>
                DevFlow
              </div>
              <div className="brand-tag">Engineering Command Center</div>
            </div>
          </div>

          <h1 className="login-hero-title">
            Unified Visibility for <span>Enterprise Delivery.</span>
          </h1>
          <p style={{ maxWidth: 480, fontSize: 15, color: "var(--muted)" }}>
            Orchestrate engineering portfolios, triage critical incidents, govern multi-stage
            releases, and monitor production infrastructure from one executive workspace.
          </p>

          <div className="login-feature-list">
            <div className="login-feature">
              <div className="login-feature-ico">
                <ShieldIcon size={17} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 2 }}>
                  Email-Scoped Tenant Isolation
                </div>
                <small>
                  Every API request carries strict workspace isolation via x-user-email boundaries.
                </small>
              </div>
            </div>

            <div className="login-feature">
              <div className="login-feature-ico">
                <RocketIcon size={17} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 2 }}>
                  Multi-Stage Release Governance
                </div>
                <small>
                  Promote builds seamlessly across Development, Testing, Staging, and Production.
                </small>
              </div>
            </div>

            <div className="login-feature">
              <div className="login-feature-ico">
                <ActivityIcon size={17} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 2 }}>
                  Real-Time Reliability Telemetry
                </div>
                <small>
                  Track service health SLAs, incident priorities, and executive KPIs in one view.
                </small>
              </div>
            </div>
          </div>
        </div>

        <small style={{ opacity: 0.7 }}>
          DevFlow Enterprise Suite · Navy & Gold Executive Workspace
        </small>
      </section>

      <section className="login-form-side">
        <form className="login-card" onSubmit={handleSubmit}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
            <BrandLogoIcon size={32} />
            <div>
              <h2 style={{ fontSize: 20, color: "var(--gold-bright)" }}>Workspace Sign In</h2>
              <small>Authenticate with your workspace identity</small>
            </div>
          </div>

          <div className="form-field" style={{ marginBottom: 14 }}>
            <label htmlFor="login-name">Full Name</label>
            <input
              id="login-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Morgan"
              autoComplete="name"
            />
          </div>

          <div className="form-field" style={{ marginBottom: 16 }}>
            <label htmlFor="login-email">Corporate Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex.morgan@company.com"
              autoComplete="email"
            />
          </div>

          {error && (
            <div
              className="alert-banner"
              style={{ padding: "9px 12px", marginBottom: 14, fontSize: 12.5 }}
            >
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn-gold" style={{ width: "100%", padding: "11px 16px" }}>
            Enter Workspace
            <ArrowRightIcon size={16} />
          </button>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              margin: "16px 0",
              color: "var(--muted)",
              fontSize: 11.5,
            }}
          >
            <span style={{ flex: 1, height: 1, background: "var(--line-soft)" }} />
            <span>OR</span>
            <span style={{ flex: 1, height: 1, background: "var(--line-soft)" }} />
          </div>

          <button
            type="button"
            className="btn-secondary"
            style={{ width: "100%" }}
            onClick={handleDemoAccess}
          >
            Continue with Executive Workspace
          </button>
        </form>
      </section>
    </div>
  );
}

import { useLocation } from "wouter";
import { Shield, Search, QrCode, Lock, Eye, BarChart2, ArrowRight, LogIn, LogOut as LogOutIcon } from "lucide-react";
import { useAuth } from "@/lib/auth";

const FEATURES = [
  {
    icon: <Search className="w-6 h-6 text-white" />,
    title: "Instant lookup",
    body: "Search by CPLID, reference, phone, or invoice. Results in milliseconds.",
  },
  {
    icon: <QrCode className="w-6 h-6 text-white" />,
    title: "QR confirmation",
    body: "Every transaction gets a globally-unique CPLID and a scannable QR code.",
  },
  {
    icon: <Lock className="w-6 h-6 text-white" />,
    title: "Role-based access",
    body: "Sales reps verify. Account officers report. Admins move money. Cleanly separated.",
  },
  {
    icon: <Eye className="w-6 h-6 text-white" />,
    title: "Field masking",
    body: "Public verifications never reveal totals, balances, or tax data.",
  },
  {
    icon: <BarChart2 className="w-6 h-6 text-white" />,
    title: "Audit-ready",
    body: "Every lookup, transfer, and permission change is logged automatically.",
  },
  {
    icon: <Shield className="w-6 h-6 text-white" />,
    title: "Built on Cloud",
    body: "JWT auth, RLS, encrypted at rest. Production-grade from day one.",
  },
];

export default function Landing() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif" }} className="min-h-screen">

      {/* ── Hero (dark navy gradient) ── */}
      <div
        style={{
          background: "linear-gradient(160deg, #0a1628 0%, #0d2144 40%, #0f3060 70%, #1a4a8a 100%)",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Navbar */}
        <nav
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 28px",
            borderBottom: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "#1e40af",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span style={{ color: "white", fontWeight: 700, fontSize: 18, letterSpacing: "-0.3px" }}>
              Bankit
            </span>
          </div>

          {/* Right nav */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button
              onClick={() => setLocation("/check")}
              style={{
                background: "none",
                border: "none",
                color: "rgba(255,255,255,0.75)",
                fontSize: 15,
                cursor: "pointer",
                fontWeight: 500,
                padding: "4px 8px",
              }}
            >
              Verify
            </button>

            {user ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <button
                  onClick={() => setLocation("/dashboard")}
                  style={{
                    background: "#1d4ed8",
                    border: "none",
                    color: "white",
                    fontSize: 14,
                    fontWeight: 600,
                    padding: "9px 20px",
                    borderRadius: 8,
                    cursor: "pointer",
                  }}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => logout()}
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    color: "rgba(255,255,255,0.7)",
                    fontSize: 13,
                    fontWeight: 500,
                    padding: "8px 14px",
                    borderRadius: 8,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <LogOutIcon className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>
            ) : (
              <button
                onClick={() => setLocation("/login")}
                style={{
                  background: "#1d4ed8",
                  border: "none",
                  color: "white",
                  fontSize: 14,
                  fontWeight: 600,
                  padding: "9px 22px",
                  borderRadius: 8,
                  cursor: "pointer",
                }}
              >
                Sign in
              </button>
            )}
          </div>
        </nav>

        {/* Hero content */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "60px 24px 80px",
          }}
        >
          {/* Trust badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: 999,
              padding: "6px 16px",
              marginBottom: 36,
              color: "rgba(255,255,255,0.8)",
              fontSize: 13,
              fontWeight: 500,
              backdropFilter: "blur(4px)",
              background: "rgba(255,255,255,0.05)",
            }}
          >
            <Shield className="w-3.5 h-3.5" />
            Built for trust
          </div>

          {/* Headline */}
          <h1
            style={{
              color: "white",
              fontWeight: 800,
              fontSize: "clamp(36px, 6vw, 60px)",
              lineHeight: 1.1,
              letterSpacing: "-1px",
              maxWidth: 680,
              margin: "0 0 24px",
            }}
          >
            Verify every payment.{" "}
            <br />
            Expose nothing else.
          </h1>

          {/* Subtext */}
          <p
            style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: 18,
              lineHeight: 1.65,
              maxWidth: 480,
              margin: "0 0 48px",
            }}
          >
            Bankit gives your sales team a single ID to confirm any customer
            payment — without revealing balances, revenue, or financial reports.
          </p>

          {/* CTAs */}
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
            <button
              onClick={() => setLocation("/check")}
              style={{
                background: "white",
                border: "none",
                color: "#0d2144",
                fontSize: 16,
                fontWeight: 700,
                padding: "14px 28px",
                borderRadius: 10,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 8,
                boxShadow: "0 4px 24px rgba(0,0,0,0.2)",
              }}
            >
              Verify a payment
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setLocation(user ? "/dashboard" : "/login")}
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.2)",
                color: "white",
                fontSize: 16,
                fontWeight: 600,
                padding: "14px 28px",
                borderRadius: 10,
                cursor: "pointer",
                backdropFilter: "blur(4px)",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <LogIn className="w-4 h-4" />
              Staff sign in
            </button>
          </div>
        </div>
      </div>

      {/* ── Features section (light background) ── */}
      <div style={{ background: "#f8fafc", padding: "72px 24px 80px" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 52 }}>
            <p style={{ color: "#6b7280", fontSize: 13, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>
              Platform features
            </p>
            <h2 style={{ color: "#0f172a", fontWeight: 800, fontSize: 30, letterSpacing: "-0.5px", margin: 0 }}>
              Everything your team needs
            </h2>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {FEATURES.map((f) => (
              <div
                key={f.title}
                style={{
                  background: "white",
                  borderRadius: 16,
                  padding: "24px 28px",
                  display: "flex",
                  gap: 20,
                  alignItems: "flex-start",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.04)",
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 14,
                    background: "#0d2144",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {f.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 17, color: "#0f172a", marginBottom: 6 }}>
                    {f.title}
                  </div>
                  <div style={{ color: "#6b7280", fontSize: 15, lineHeight: 1.55 }}>
                    {f.body}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Footer CTA ── */}
      <div
        style={{
          background: "#0a1628",
          padding: "60px 24px",
          textAlign: "center",
        }}
      >
        <h2 style={{ color: "white", fontWeight: 800, fontSize: 28, marginBottom: 12, letterSpacing: "-0.5px" }}>
          Ready to get started?
        </h2>
        <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 16, marginBottom: 32, maxWidth: 380, margin: "0 auto 32px" }}>
          Sign in to your staff account or verify a payment right now — no account needed.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button
            onClick={() => setLocation("/check")}
            style={{
              background: "#1d4ed8",
              border: "none",
              color: "white",
              fontSize: 15,
              fontWeight: 600,
              padding: "12px 24px",
              borderRadius: 9,
              cursor: "pointer",
            }}
          >
            Verify a payment
          </button>
          <button
            onClick={() => setLocation(user ? "/dashboard" : "/login")}
            style={{
              background: "transparent",
              border: "1px solid rgba(255,255,255,0.2)",
              color: "rgba(255,255,255,0.8)",
              fontSize: 15,
              fontWeight: 600,
              padding: "12px 24px",
              borderRadius: 9,
              cursor: "pointer",
            }}
          >
            {user ? "Go to dashboard" : "Staff sign in"}
          </button>
        </div>

        <p style={{ color: "rgba(255,255,255,0.2)", fontSize: 13, marginTop: 48 }}>
          © {new Date().getFullYear()} Bankit · Payment Operations Terminal
        </p>
      </div>
    </div>
  );
}

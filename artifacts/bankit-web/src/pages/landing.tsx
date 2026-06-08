import { useLocation } from "wouter";
import { Shield, Search, QrCode, Lock, Eye, BarChart2, ArrowRight, LogIn, LogOut as LogOutIcon, ChevronRight } from "lucide-react";
import { useAuth } from "@/lib/auth";

const FEATURES = [
  {
    icon: <Search className="w-5 h-5 text-primary" />,
    title: "Instant lookup",
    body: "Search by CPLID, reference, phone, or invoice. Results in milliseconds.",
  },
  {
    icon: <QrCode className="w-5 h-5 text-primary" />,
    title: "QR confirmation",
    body: "Every transaction gets a globally-unique CPLID and a scannable QR code.",
  },
  {
    icon: <Lock className="w-5 h-5 text-primary" />,
    title: "Role-based access",
    body: "Sales reps verify. Account officers report. Admins move money. Cleanly separated.",
  },
  {
    icon: <Eye className="w-5 h-5 text-primary" />,
    title: "Field masking",
    body: "Public verifications never reveal totals, balances, or tax data.",
  },
  {
    icon: <BarChart2 className="w-5 h-5 text-primary" />,
    title: "Audit-ready",
    body: "Every lookup, transfer, and permission change is logged automatically.",
  },
  {
    icon: <Shield className="w-5 h-5 text-primary" />,
    title: "Built on Cloud",
    body: "JWT auth, RLS, encrypted at rest. Production-grade from day one.",
  },
];

export default function Landing() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* ── Navbar ── */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-border/50 sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Shield className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg tracking-tight text-foreground">Bankit</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setLocation("/check")}
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5"
          >
            Verify
          </button>

          {user ? (
            <>
              <button
                onClick={() => setLocation("/dashboard")}
                className="text-sm font-semibold bg-primary text-primary-foreground px-4 py-2 rounded-md hover:opacity-90 transition-opacity"
              >
                Dashboard
              </button>
              <button
                onClick={() => logout()}
                className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground border border-border rounded-md px-3 py-2 transition-colors"
              >
                <LogOutIcon className="w-3.5 h-3.5" />
                Sign out
              </button>
            </>
          ) : (
            <button
              onClick={() => setLocation("/login")}
              className="text-sm font-semibold bg-primary text-primary-foreground px-5 py-2 rounded-md hover:opacity-90 transition-opacity"
            >
              Sign in
            </button>
          )}
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 py-28 overflow-hidden">
        {/* Subtle radial glow behind headline */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 50% 40%, hsl(150 100% 40% / 0.08) 0%, transparent 70%)",
          }}
        />

        {/* Trust badge */}
        <div className="inline-flex items-center gap-2 border border-border rounded-full px-4 py-1.5 mb-8 text-xs font-medium text-muted-foreground bg-muted/30">
          <Shield className="w-3 h-3 text-primary" />
          Built for trust
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight leading-[1.08] max-w-2xl mb-6 text-foreground">
          Verify every payment.{" "}
          <span className="text-primary">Expose nothing else.</span>
        </h1>

        {/* Subtext */}
        <p className="text-muted-foreground text-lg leading-relaxed max-w-md mb-10">
          Bankit gives your sales team a single ID to confirm any customer payment —
          without revealing balances, revenue, or financial reports.
        </p>

        {/* CTAs */}
        <div className="flex flex-wrap gap-3 justify-center">
          <button
            onClick={() => setLocation("/check")}
            className="flex items-center gap-2 bg-primary text-primary-foreground font-semibold text-base px-7 py-3.5 rounded-lg hover:opacity-90 transition-opacity shadow-lg shadow-primary/20"
          >
            Verify a payment
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setLocation(user ? "/dashboard" : "/login")}
            className="flex items-center gap-2 border border-border text-foreground font-semibold text-base px-7 py-3.5 rounded-lg hover:bg-muted/40 transition-colors"
          >
            <LogIn className="w-4 h-4" />
            Staff sign in
          </button>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="px-6 py-20 border-t border-border/50">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold tracking-widest uppercase text-primary mb-3">Platform features</p>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Everything your team needs</h2>
          </div>

          <div className="flex flex-col gap-3">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="flex items-start gap-5 p-5 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors group"
              >
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/15 transition-colors">
                  {f.icon}
                </div>
                <div>
                  <div className="font-semibold text-sm text-foreground mb-1">{f.title}</div>
                  <div className="text-sm text-muted-foreground leading-relaxed">{f.body}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer CTA ── */}
      <section className="border-t border-border/50 px-6 py-20 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-foreground mb-3">Ready to get started?</h2>
        <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
          Sign in to your staff account or verify a payment right now — no account needed.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <button
            onClick={() => setLocation("/check")}
            className="bg-primary text-primary-foreground font-semibold px-6 py-2.5 rounded-lg text-sm hover:opacity-90 transition-opacity"
          >
            Verify a payment
          </button>
          <button
            onClick={() => setLocation(user ? "/dashboard" : "/login")}
            className="border border-border text-foreground font-semibold px-6 py-2.5 rounded-lg text-sm hover:bg-muted/40 transition-colors"
          >
            {user ? "Go to dashboard" : "Staff sign in"}
          </button>
        </div>

        <p className="text-muted-foreground/40 text-xs mt-14">
          © {new Date().getFullYear()} Bankit · Payment Operations Terminal
        </p>
      </section>
    </div>
  );
}

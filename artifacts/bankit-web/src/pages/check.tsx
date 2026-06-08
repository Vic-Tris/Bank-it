import { useState } from "react";
import { useLocation } from "wouter";
import { Shield, Search, ArrowRight, ArrowLeft, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useVerifyPayment } from "@workspace/api-client-react";
import { formatCurrency, formatDate } from "@/lib/format";

export default function PublicCheck() {
  const [, setLocation] = useLocation();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const verifyMutation = useVerifyPayment();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setResult(null);
    setError(null);
    try {
      const data = await verifyMutation.mutateAsync({ data: { query: query.trim() } });
      setResult(data);
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "No payment found for that reference.");
    }
  };

  const statusIcon = (status: string) => {
    if (status === "verified") return <CheckCircle2 className="w-8 h-8" style={{ color: "#16a34a" }} />;
    if (status === "failed") return <XCircle className="w-8 h-8" style={{ color: "#dc2626" }} />;
    return <Clock className="w-8 h-8" style={{ color: "#d97706" }} />;
  };

  const statusLabel: Record<string, { label: string; color: string; bg: string }> = {
    verified: { label: "Verified", color: "#15803d", bg: "#f0fdf4" },
    failed:   { label: "Failed",   color: "#b91c1c", bg: "#fef2f2" },
    pending:  { label: "Pending",  color: "#b45309", bg: "#fffbeb" },
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(160deg, #0a1628 0%, #0d2144 50%, #0f3060 100%)",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      {/* Navbar */}
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 28px" }}>
        <button
          onClick={() => setLocation("/")}
          style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", cursor: "pointer" }}
        >
          <div style={{ width: 34, height: 34, borderRadius: 9, background: "#1e40af", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span style={{ color: "white", fontWeight: 700, fontSize: 17 }}>Bankit</span>
        </button>

        <button
          onClick={() => setLocation("/")}
          style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.75)", fontSize: 13, fontWeight: 500, padding: "7px 14px", borderRadius: 7, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>
      </nav>

      {/* Content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px" }}>
        <div style={{ width: "100%", maxWidth: 480 }}>
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "#1e40af", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
              <Search className="w-7 h-7 text-white" />
            </div>
            <h1 style={{ color: "white", fontWeight: 800, fontSize: 28, margin: "0 0 10px", letterSpacing: "-0.5px" }}>
              Verify a Payment
            </h1>
            <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 15, margin: 0 }}>
              Enter a CPLID, reference number, or phone number to confirm a payment.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleVerify}>
            <div style={{ display: "flex", gap: 10 }}>
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="BKT-XXXXXXXX, REF-XXXX, or 080..."
                style={{
                  flex: 1,
                  padding: "14px 16px",
                  borderRadius: 10,
                  border: "1px solid rgba(255,255,255,0.15)",
                  background: "rgba(255,255,255,0.07)",
                  color: "white",
                  fontSize: 15,
                  outline: "none",
                  backdropFilter: "blur(4px)",
                  fontFamily: "inherit",
                }}
              />
              <button
                type="submit"
                disabled={!query.trim() || verifyMutation.isPending}
                style={{
                  background: "#1d4ed8",
                  border: "none",
                  color: "white",
                  fontSize: 15,
                  fontWeight: 600,
                  padding: "14px 20px",
                  borderRadius: 10,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  opacity: (!query.trim() || verifyMutation.isPending) ? 0.6 : 1,
                  transition: "opacity 0.15s",
                }}
              >
                {verifyMutation.isPending ? "..." : <><Search className="w-4 h-4" /><ArrowRight className="w-4 h-4" /></>}
              </button>
            </div>
          </form>

          {/* Error */}
          {error && (
            <div style={{ marginTop: 20, background: "rgba(220,38,38,0.12)", border: "1px solid rgba(220,38,38,0.25)", borderRadius: 10, padding: "14px 18px", color: "#fca5a5", fontSize: 14 }}>
              {error}
            </div>
          )}

          {/* Result */}
          {result && (() => {
            const s = statusLabel[result.status] ?? statusLabel.pending;
            return (
              <div style={{ marginTop: 20, background: "white", borderRadius: 16, overflow: "hidden", boxShadow: "0 8px 32px rgba(0,0,0,0.3)" }}>
                {/* Status bar */}
                <div style={{ background: s.bg, padding: "20px 24px", display: "flex", alignItems: "center", gap: 14, borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
                  {statusIcon(result.status)}
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 18, color: s.color }}>{s.label}</div>
                    <div style={{ color: "#6b7280", fontSize: 13 }}>Payment {result.status}</div>
                  </div>
                </div>

                {/* Details */}
                <div style={{ padding: "20px 24px" }}>
                  {[
                    { label: "CPLID", value: result.cplid },
                    { label: "Amount", value: formatCurrency(result.amount) },
                    { label: "Date", value: formatDate(result.date) },
                    { label: "Reference", value: result.referenceNumber },
                    result.customerName && { label: "Customer", value: result.customerName },
                    result.verifiedBy && { label: "Verified By", value: result.verifiedBy },
                  ].filter(Boolean).map((row: any) => (
                    <div key={row.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}>
                      <span style={{ color: "#6b7280", fontSize: 14 }}>{row.label}</span>
                      <span style={{ fontWeight: 600, fontSize: 14, color: "#0f172a", fontFamily: row.label === "CPLID" || row.label === "Reference" ? "monospace" : "inherit" }}>
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div style={{ padding: "12px 24px 20px" }}>
                  <button
                    onClick={() => { setResult(null); setQuery(""); }}
                    style={{ width: "100%", background: "#f1f5f9", border: "none", color: "#475569", fontSize: 14, fontWeight: 600, padding: "11px", borderRadius: 8, cursor: "pointer" }}
                  >
                    Verify another payment
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Staff sign in link */}
          {!result && (
            <p style={{ textAlign: "center", marginTop: 32, color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
              Staff?{" "}
              <button
                onClick={() => setLocation("/login")}
                style={{ background: "none", border: "none", color: "rgba(255,255,255,0.65)", fontSize: 13, fontWeight: 600, cursor: "pointer", textDecoration: "underline" }}
              >
                Sign in to your account
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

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

  const STATUS = {
    verified: { icon: <CheckCircle2 className="w-7 h-7 text-primary" />, label: "Verified",  labelClass: "text-primary" },
    failed:   { icon: <XCircle    className="w-7 h-7 text-destructive" />, label: "Failed",    labelClass: "text-destructive" },
    pending:  { icon: <Clock      className="w-7 h-7 text-yellow-400" />,  label: "Pending",   labelClass: "text-yellow-400" },
  } as const;

  const s = result ? (STATUS[result.status as keyof typeof STATUS] ?? STATUS.pending) : null;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">

      {/* ── Navbar ── */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-border/50">
        <button
          onClick={() => setLocation("/")}
          className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
        >
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Shield className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg tracking-tight">Bankit</span>
        </button>

        <button
          onClick={() => setLocation("/")}
          className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground border border-border rounded-md px-3 py-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>
      </nav>

      {/* ── Content ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">

          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
              <Search className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight mb-2">Verify a Payment</h1>
            <p className="text-muted-foreground text-sm">
              Enter a CPLID, reference number, or phone number.
            </p>
          </div>

          {/* Search form */}
          <form onSubmit={handleVerify} className="flex gap-2 mb-4">
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="BKT-XXXXXXXX, REF-XXXX, 080..."
              className="flex-1 bg-card border border-border rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all font-mono"
            />
            <button
              type="submit"
              disabled={!query.trim() || verifyMutation.isPending}
              className="flex items-center gap-1.5 bg-primary text-primary-foreground font-semibold px-4 py-3 rounded-lg text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              {verifyMutation.isPending
                ? <span className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                : <><Search className="w-4 h-4" /><ArrowRight className="w-3.5 h-3.5" /></>
              }
            </button>
          </form>

          {/* Error */}
          {error && (
            <div className="border border-destructive/30 bg-destructive/10 text-destructive rounded-lg px-4 py-3 text-sm mb-4">
              {error}
            </div>
          )}

          {/* Result */}
          {result && s && (
            <div className="border border-border rounded-xl overflow-hidden bg-card mt-4">
              {/* Status bar */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-muted/20">
                {s.icon}
                <div>
                  <div className={`font-bold text-base ${s.labelClass}`}>{s.label}</div>
                  <div className="text-xs text-muted-foreground">Payment {result.status}</div>
                </div>
              </div>

              {/* Details */}
              <div className="px-5 py-4 space-y-3">
                {([
                  { label: "CPLID",      value: result.cplid,           mono: true  },
                  { label: "Amount",     value: formatCurrency(result.amount)        },
                  { label: "Date",       value: formatDate(result.date)              },
                  { label: "Reference",  value: result.referenceNumber,  mono: true  },
                  result.customerName && { label: "Customer",  value: result.customerName              },
                  result.verifiedBy  && { label: "Verified By", value: result.verifiedBy             },
                ] as any[]).filter(Boolean).map((row: any) => (
                  <div key={row.label} className="flex items-center justify-between gap-4">
                    <span className="text-xs text-muted-foreground">{row.label}</span>
                    <span className={`text-sm font-semibold text-foreground text-right ${row.mono ? "font-mono" : ""}`}>
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="px-5 pb-5">
                <button
                  onClick={() => { setResult(null); setQuery(""); }}
                  className="w-full bg-muted/40 hover:bg-muted/60 border border-border text-muted-foreground hover:text-foreground font-medium text-sm py-2.5 rounded-lg transition-colors"
                >
                  Verify another payment
                </button>
              </div>
            </div>
          )}

          {/* Staff link */}
          {!result && (
            <p className="text-center text-xs text-muted-foreground/60 mt-8">
              Staff?{" "}
              <button
                onClick={() => setLocation("/login")}
                className="text-muted-foreground font-semibold hover:text-foreground transition-colors underline underline-offset-2"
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

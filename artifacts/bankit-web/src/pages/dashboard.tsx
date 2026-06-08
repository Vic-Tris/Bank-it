import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import {
  useGetDashboardStats,
  getGetDashboardStatsQueryKey,
  useCreateCustomer,
  getListCustomersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Search,
  FileText,
  ArrowRightLeft,
  BarChart3,
  Calculator,
  ShieldCheck,
  Users,
  Building2,
  Landmark,
  Plus,
  ChevronRight,
  Zap,
  Lock,
  QrCode,
  TrendingUp,
} from "lucide-react";
import { formatCurrency } from "@/lib/format";

const companySchema = z.object({
  name: z.string().min(2, "Company name is required"),
  rcNumber: z.string().optional(),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  contactPerson: z.string().optional(),
  notes: z.string().optional(),
});
type CompanyFormValues = z.infer<typeof companySchema>;

const ROLE_LABELS: Record<string, string> = {
  admin: "Administrator",
  account_officer: "Account Officer",
  sales_rep: "Sales Representative",
};

const ROLE_COLORS: Record<string, string> = {
  admin: "bg-primary/10 text-primary border-primary/20",
  account_officer: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  sales_rep: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

type Feature = {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
  roles: string[];
  badge?: string;
};

const FEATURES: Feature[] = [
  {
    icon: <Search className="w-5 h-5" />,
    title: "Verify Payment",
    description: "Instantly confirm any customer payment using a CPLID, reference number, or phone — no financial data exposed.",
    href: "/verify",
    roles: ["admin", "account_officer", "sales_rep"],
  },
  {
    icon: <FileText className="w-5 h-5" />,
    title: "Transaction History",
    description: "Browse all verified payments, filter by status or date, and access individual receipts.",
    href: "/transactions",
    roles: ["admin", "account_officer", "sales_rep"],
  },
  {
    icon: <Building2 className="w-5 h-5" />,
    title: "Customer Profiles",
    description: "Manage client company profiles and link their transactions for easy tracking.",
    href: "/customers",
    roles: ["admin", "account_officer", "sales_rep"],
  },
  {
    icon: <BarChart3 className="w-5 h-5" />,
    title: "Revenue Reports",
    description: "View daily, weekly, monthly and annual revenue breakdowns. Export data as JSON.",
    href: "/reports",
    roles: ["admin", "account_officer"],
    badge: "Officers+",
  },
  {
    icon: <ArrowRightLeft className="w-5 h-5" />,
    title: "Fund Transfers",
    description: "Initiate, approve, and reject outgoing fund transfers with a full approval workflow.",
    href: "/transfers",
    roles: ["admin"],
    badge: "Admin only",
  },
  {
    icon: <Calculator className="w-5 h-5" />,
    title: "Tax & VAT Dashboard",
    description: "Track VAT obligations, compute tax liabilities, and maintain compliance records.",
    href: "/tax",
    roles: ["admin"],
    badge: "Admin only",
  },
  {
    icon: <Users className="w-5 h-5" />,
    title: "User Management",
    description: "Create and manage staff accounts. Assign roles: Admin, Account Officer, Sales Rep.",
    href: "/users",
    roles: ["admin"],
    badge: "Admin only",
  },
  {
    icon: <Landmark className="w-5 h-5" />,
    title: "Bank Accounts",
    description: "Link and manage company bank accounts used for receiving and initiating transfers.",
    href: "/accounts",
    roles: ["admin"],
    badge: "Admin only",
  },
  {
    icon: <ShieldCheck className="w-5 h-5" />,
    title: "Audit Logs",
    description: "Full tamper-evident trail of every sensitive action: logins, verifications, role changes.",
    href: "/audit",
    roles: ["admin"],
    badge: "Admin only",
  },
];

const PLATFORM_HIGHLIGHTS = [
  {
    icon: <Zap className="w-5 h-5 text-primary" />,
    title: "Instant Verification",
    body: "Confirm payments in seconds using CPLID codes generated per transaction — works via QR code too.",
  },
  {
    icon: <Lock className="w-5 h-5 text-primary" />,
    title: "Role-Based Access",
    body: "Sales reps verify payments without ever seeing balances or revenue. Data is masked per role automatically.",
  },
  {
    icon: <QrCode className="w-5 h-5 text-primary" />,
    title: "Public Verify Link",
    body: "Every payment gets a public /verify/:cplid URL — safe to print on receipts or embed in a QR code.",
  },
  {
    icon: <TrendingUp className="w-5 h-5 text-primary" />,
    title: "Financial Reporting",
    body: "Daily, weekly, monthly and annual revenue summaries for officers and admins with JSON export.",
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({
    query: { queryKey: getGetDashboardStatsQueryKey() },
  });

  const createMutation = useCreateCustomer();

  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: { name: "", rcNumber: "", email: "", phone: "", address: "", contactPerson: "", notes: "" },
  });

  const handleRegister = async (values: CompanyFormValues) => {
    await createMutation.mutateAsync({
      data: {
        name: values.name,
        rcNumber: values.rcNumber || undefined,
        email: values.email || undefined,
        phone: values.phone || undefined,
        address: values.address || undefined,
        contactPerson: values.contactPerson || undefined,
        notes: values.notes || undefined,
      },
    });
    toast({ title: "Company registered", description: `${values.name} has been added to the system.` });
    form.reset();
    setIsRegisterOpen(false);
    queryClient.invalidateQueries({ queryKey: getListCustomersQueryKey() });
    setLocation("/customers");
  };

  const visibleFeatures = FEATURES.filter(f => user?.role && f.roles.includes(user.role));
  const isFirstTimer = !statsLoading && (stats?.verifiedToday ?? 0) === 0 && (stats?.totalTransactions ?? 0) === 0;

  return (
    <div className="space-y-10">

      {/* ── Hero ── */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold font-mono text-base shadow shadow-primary/30">B</div>
            <span className="text-xl font-bold tracking-tight">Bankit</span>
            <Badge variant="outline" className={`text-xs font-medium ${ROLE_COLORS[user?.role ?? "sales_rep"]}`}>
              {ROLE_LABELS[user?.role ?? "sales_rep"]}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            {isFirstTimer ? "Welcome to Bankit" : `Welcome back, ${user?.name?.split(" ")[0]}`}
          </h1>
          <p className="text-muted-foreground mt-2 max-w-xl">
            {isFirstTimer
              ? "Your multi-role payment verification and financial visibility platform. Here's everything you can do."
              : "Your payment operations terminal. Here's a snapshot of today's activity."}
          </p>
        </div>

        {user?.role === "admin" && (
          <Button size="lg" onClick={() => setIsRegisterOpen(true)} className="shrink-0">
            <Plus className="w-4 h-4 mr-2" />
            Register New Company
          </Button>
        )}
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Verified Today</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono">
              {statsLoading ? <span className="opacity-30">—</span> : (stats?.verifiedToday ?? 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Payments confirmed today</p>
          </CardContent>
        </Card>

        {user?.role !== "sales_rep" && (
          <Card className="bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Today's Revenue</CardTitle>
              <ArrowUpRight className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono">
                {statsLoading ? <span className="opacity-30">—</span> : formatCurrency(stats?.todayRevenue ?? 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Sum of verified payments</p>
            </CardContent>
          </Card>
        )}

        {user?.role === "admin" && (
          <Card className="bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Pending Transfers</CardTitle>
              <Clock className="h-4 w-4 text-amber-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono">
                {statsLoading ? <span className="opacity-30">—</span> : (stats?.pendingTransfers ?? 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Awaiting approval</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* ── Platform highlights (shown to first-timers or always on dashboard) ── */}
      <div>
        <h2 className="text-lg font-semibold mb-4">How Bankit works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PLATFORM_HIGHLIGHTS.map(h => (
            <div key={h.title} className="flex gap-3 p-4 rounded-lg border border-border/60 bg-card">
              <div className="mt-0.5 shrink-0">{h.icon}</div>
              <div>
                <div className="font-semibold text-sm">{h.title}</div>
                <div className="text-sm text-muted-foreground mt-0.5">{h.body}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Feature tiles (role-filtered) ── */}
      <div>
        <h2 className="text-lg font-semibold mb-1">Your tools</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Everything available to you as a{" "}
          <span className="font-medium text-foreground">{ROLE_LABELS[user?.role ?? "sales_rep"]}</span>.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleFeatures.map(f => (
            <button
              key={f.href}
              onClick={() => setLocation(f.href)}
              className="group text-left p-4 rounded-lg border border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5 transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="p-2 rounded-md bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
                  {f.icon}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  {f.badge && (
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-normal text-muted-foreground">
                      {f.badge}
                    </Badge>
                  )}
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </div>
              <div className="mt-3">
                <div className="font-semibold text-sm">{f.title}</div>
                <div className="text-xs text-muted-foreground mt-1 leading-relaxed">{f.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Admin: Register New Company CTA (also shown at bottom) ── */}
      {user?.role === "admin" && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-6">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-md bg-primary/15 text-primary mt-0.5">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="font-semibold">Register a new company</div>
                <div className="text-sm text-muted-foreground mt-0.5 max-w-md">
                  Onboard a client company into Bankit. Once registered, their transactions can be linked, verified, and tracked — with receipts and reports available immediately.
                </div>
              </div>
            </div>
            <Button onClick={() => setIsRegisterOpen(true)} className="shrink-0">
              <Plus className="w-4 h-4 mr-2" />
              Register Company
            </Button>
          </CardContent>
        </Card>
      )}

      {/* ── Register Company Dialog ── */}
      <Dialog open={isRegisterOpen} onOpenChange={(open) => { if (!open) { setIsRegisterOpen(false); form.reset(); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Register New Company</DialogTitle>
            <DialogDescription>
              Onboard a new client company. Once created, you can link their payments and generate reports.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleRegister)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Company Name <span className="text-destructive">*</span></FormLabel>
                    <FormControl><Input placeholder="e.g. Apex Logistics Ltd" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="rcNumber" render={({ field }) => (
                  <FormItem>
                    <FormLabel>RC Number</FormLabel>
                    <FormControl><Input placeholder="RC-1234567" className="font-mono" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="contactPerson" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Person</FormLabel>
                    <FormControl><Input placeholder="Primary contact" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl><Input type="email" placeholder="billing@company.ng" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl><Input placeholder="080XXXXXXXX" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="address" render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Address</FormLabel>
                    <FormControl><Input placeholder="Street, City, State" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="notes" render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Notes <span className="text-muted-foreground font-normal">— optional</span></FormLabel>
                    <FormControl><Textarea rows={2} placeholder="Payment terms, special instructions..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => { setIsRegisterOpen(false); form.reset(); }}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Registering..." : "Register Company"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useState } from "react";
import { useParams, useLocation, Link } from "wouter";
import {
  useGetCustomer,
  getGetCustomerQueryKey,
  useUpdateCustomer,
  useDeleteCustomer,
  useLinkTransactionToCustomer,
  useListTransactions,
  getListCustomersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Phone,
  Mail,
  MapPin,
  User,
  FileText,
  Building2,
  Hash,
  Edit2,
  Trash2,
  Link2,
  Search,
  ExternalLink,
  TrendingUp,
  BadgeCheck,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { CustomerDetail, CustomerTransaction } from "@workspace/api-client-react";

const editSchema = z.object({
  name: z.string().min(2, "Company name is required"),
  rcNumber: z.string().optional(),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  contactPerson: z.string().optional(),
  notes: z.string().optional(),
});
type EditFormValues = z.infer<typeof editSchema>;

function StatusBadge({ status }: { status: string }) {
  if (status === "verified")
    return (
      <Badge className="bg-primary/15 text-primary border-primary/20 gap-1">
        <CheckCircle2 className="w-3 h-3" /> Verified
      </Badge>
    );
  if (status === "failed")
    return (
      <Badge variant="destructive" className="bg-destructive/15 text-destructive border-destructive/20 gap-1">
        <XCircle className="w-3 h-3" /> Failed
      </Badge>
    );
  return (
    <Badge variant="secondary" className="gap-1 text-muted-foreground">
      <Clock className="w-3 h-3" /> Pending
    </Badge>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-2.5">
      <div className="text-muted-foreground mt-0.5 shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
        <p className="text-sm font-medium text-foreground break-all">{value}</p>
      </div>
    </div>
  );
}

function EditDialog({
  customer,
  open,
  onOpenChange,
  onSuccess,
}: {
  customer: CustomerDetail;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSuccess: () => void;
}) {
  const updateMutation = useUpdateCustomer();
  const { toast } = useToast();

  const form = useForm<EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      name: customer.name,
      rcNumber: customer.rcNumber ?? "",
      email: customer.email ?? "",
      phone: customer.phone ?? "",
      address: customer.address ?? "",
      contactPerson: customer.contactPerson ?? "",
      notes: customer.notes ?? "",
    },
  });

  const handleSubmit = async (values: EditFormValues) => {
    await updateMutation.mutateAsync({ id: customer.id, data: { ...values, email: values.email || undefined } });
    toast({ title: "Customer updated" });
    onOpenChange(false);
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Customer Profile</DialogTitle>
          <DialogDescription>Update {customer.name}'s details.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Company Name <span className="text-destructive">*</span></FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="rcNumber" render={({ field }) => (
                <FormItem>
                  <FormLabel>RC Number</FormLabel>
                  <FormControl><Input className="font-mono" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="contactPerson" render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Person</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl><Input type="email" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="address" render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Address</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="notes" render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Notes</FormLabel>
                  <FormControl><Textarea rows={2} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function LinkTransactionDialog({
  customerId,
  open,
  onOpenChange,
  onSuccess,
}: {
  customerId: number;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSuccess: () => void;
}) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<{ id: number; cplid: string; amount: number; referenceNumber: string } | null>(null);
  const linkMutation = useLinkTransactionToCustomer();
  const { toast } = useToast();

  const { data: transactions, isLoading } = useListTransactions(
    { search: search || undefined, limit: 20 },
    { query: { enabled: open, queryKey: ["listTransactions", "link-dialog", search] } }
  );

  const handleLink = async () => {
    if (!selected) return;
    await linkMutation.mutateAsync({ id: customerId, data: { transactionId: selected.id } });
    toast({ title: "Transaction linked", description: `${selected.cplid} linked to customer.` });
    setSelected(null);
    setSearch("");
    onOpenChange(false);
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) { setSelected(null); setSearch(""); } onOpenChange(v); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Link a Transaction</DialogTitle>
          <DialogDescription>Search and select a transaction to associate with this customer.</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by CPLID, reference or amount..."
              value={search}
              onChange={e => { setSearch(e.target.value); setSelected(null); }}
              className="pl-9"
              autoFocus
            />
          </div>

          <div className="border border-border rounded-lg overflow-hidden max-h-72 overflow-y-auto">
            {isLoading ? (
              <div className="text-center py-8 text-sm text-muted-foreground">Searching...</div>
            ) : !transactions?.data?.length ? (
              <div className="text-center py-8 text-sm text-muted-foreground">No transactions found</div>
            ) : (
              <div className="divide-y divide-border">
                {transactions.data.map((tx: any) => {
                  const isSelected = selected?.id === tx.id;
                  return (
                    <button
                      key={tx.id}
                      onClick={() => setSelected(isSelected ? null : { id: tx.id, cplid: tx.cplid, amount: tx.amount, referenceNumber: tx.referenceNumber })}
                      className={`w-full text-left px-4 py-3 transition-colors ${isSelected ? "bg-primary/10 border-l-2 border-primary" : "hover:bg-muted/40"}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-mono text-xs text-primary font-semibold">{tx.cplid}</div>
                          <div className="text-xs text-muted-foreground mt-0.5 truncate">
                            {tx.customerName} · {tx.referenceNumber}
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="text-sm font-semibold">{formatCurrency(tx.amount)}</div>
                          <StatusBadge status={tx.status} />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {selected && (
            <div className="bg-primary/5 border border-primary/20 rounded-lg px-4 py-3 text-sm">
              <span className="text-muted-foreground">Selected: </span>
              <span className="font-mono font-semibold text-primary">{selected.cplid}</span>
              <span className="text-muted-foreground"> — {formatCurrency(selected.amount)}</span>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleLink} disabled={!selected || linkMutation.isPending}>
            <Link2 className="w-4 h-4 mr-2" />
            {linkMutation.isPending ? "Linking..." : "Link Transaction"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function CustomerDetailPage() {
  const params = useParams();
  const id = parseInt(params.id ?? "0", 10);
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isLinkOpen, setIsLinkOpen] = useState(false);

  const canEdit = user?.role === "admin" || user?.role === "account_officer";

  const { data: customer, isLoading, refetch } = useGetCustomer(id, {
    query: { enabled: !!id, queryKey: getGetCustomerQueryKey(id) },
  });

  const deleteMutation = useDeleteCustomer();

  const handleDelete = async () => {
    if (!customer) return;
    if (!confirm(`Delete "${customer.name}"? Their transactions will be unlinked but preserved.`)) return;
    await deleteMutation.mutateAsync({ id });
    toast({ title: "Customer deleted" });
    queryClient.invalidateQueries({ queryKey: getListCustomersQueryKey() });
    setLocation("/customers");
  };

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getGetCustomerQueryKey(id) });
    queryClient.invalidateQueries({ queryKey: getListCustomersQueryKey() });
    refetch();
  };

  /* ── Loading / Not found ── */
  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded w-48" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <div key={i} className="h-24 bg-muted rounded-xl" />)}
        </div>
        <div className="h-64 bg-muted rounded-xl" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Building2 className="w-12 h-12 text-muted-foreground opacity-20 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Customer not found</h2>
        <p className="text-muted-foreground mb-6">This company profile doesn't exist or was deleted.</p>
        <Button variant="outline" onClick={() => setLocation("/customers")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Customers
        </Button>
      </div>
    );
  }

  /* ── Stats ── */
  const totalAmount = customer.transactions.reduce((s: number, t: CustomerTransaction) => s + t.amount, 0);
  const verifiedCount = customer.transactions.filter((t: CustomerTransaction) => t.status === "verified").length;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button variant="outline" size="icon" onClick={() => setLocation("/customers")} className="shrink-0 mt-1">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold tracking-tight">{customer.name}</h1>
              {customer.rcNumber && (
                <Badge variant="outline" className="font-mono text-xs">{customer.rcNumber}</Badge>
              )}
            </div>
            <p className="text-muted-foreground text-sm mt-1">
              Registered {formatDate(customer.createdAt)}
            </p>
          </div>
        </div>

        {canEdit && (
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={() => setIsLinkOpen(true)}>
              <Link2 className="w-3.5 h-3.5 mr-1.5" /> Link Transaction
            </Button>
            <Button variant="outline" size="sm" onClick={() => setIsEditOpen(true)}>
              <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit
            </Button>
            {user?.role === "admin" && (
              <Button variant="outline" size="sm" className="text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/5" onClick={handleDelete}>
                <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Delete
              </Button>
            )}
          </div>
        )}
      </div>

      {/* ── Summary stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-card">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Transactions</span>
              <FileText className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="text-3xl font-bold font-mono">{customer.transactions.length}</div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Verified</span>
              <BadgeCheck className="w-4 h-4 text-primary" />
            </div>
            <div className="text-3xl font-bold font-mono text-primary">{verifiedCount}</div>
          </CardContent>
        </Card>
        {user?.role !== "sales_rep" && (
          <Card className="bg-card">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Amount</span>
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold font-mono">{formatCurrency(totalAmount)}</div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Company profile card ── */}
        <Card className="bg-card lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Company Profile</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border/50">
            {customer.contactPerson && (
              <InfoRow icon={<User className="w-4 h-4" />} label="Contact Person" value={customer.contactPerson} />
            )}
            {customer.email && (
              <InfoRow icon={<Mail className="w-4 h-4" />} label="Email" value={customer.email} />
            )}
            {customer.phone && (
              <InfoRow icon={<Phone className="w-4 h-4" />} label="Phone" value={customer.phone} />
            )}
            {customer.rcNumber && (
              <InfoRow icon={<Hash className="w-4 h-4" />} label="RC Number" value={customer.rcNumber} />
            )}
            {customer.address && (
              <InfoRow icon={<MapPin className="w-4 h-4" />} label="Address" value={customer.address} />
            )}
            {customer.notes && (
              <>
                <Separator className="bg-border/50" />
                <div className="py-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">
                    <FileText className="w-3.5 h-3.5" /> Notes
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">{customer.notes}</p>
                </div>
              </>
            )}
            {!customer.contactPerson && !customer.email && !customer.phone && !customer.rcNumber && !customer.address && !customer.notes && (
              <p className="text-sm text-muted-foreground py-4 text-center">No contact details added yet.</p>
            )}
          </CardContent>
        </Card>

        {/* ── Transactions ── */}
        <Card className="bg-card lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Linked Transactions</CardTitle>
              {canEdit && (
                <Button variant="ghost" size="sm" className="text-xs h-7 px-2" onClick={() => setIsLinkOpen(true)}>
                  <Link2 className="w-3 h-3 mr-1" /> Link more
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {customer.transactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center px-6">
                <Link2 className="w-10 h-10 text-muted-foreground opacity-20 mb-3" />
                <p className="font-medium mb-1">No transactions linked yet</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Link existing transactions to track this company's payment history.
                </p>
                {canEdit && (
                  <Button size="sm" variant="outline" onClick={() => setIsLinkOpen(true)}>
                    <Link2 className="w-3.5 h-3.5 mr-1.5" /> Link a Transaction
                  </Button>
                )}
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="text-xs uppercase tracking-wider font-mono pl-5">CPLID</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider">Date</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider text-right">Amount</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider">Status</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customer.transactions.map((tx: CustomerTransaction) => (
                    <TableRow key={tx.id} className="group">
                      <TableCell className="pl-5">
                        <div className="font-mono text-xs text-primary font-semibold">{tx.cplid}</div>
                        <div className="text-xs text-muted-foreground mt-0.5 font-mono">{tx.referenceNumber}</div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(tx.date)}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold text-sm">
                        {formatCurrency(tx.amount)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={tx.status} />
                      </TableCell>
                      <TableCell>
                        <Link href={`/transactions/${tx.id}`}>
                          <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Dialogs ── */}
      <EditDialog
        customer={customer}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        onSuccess={invalidate}
      />
      <LinkTransactionDialog
        customerId={id}
        open={isLinkOpen}
        onOpenChange={setIsLinkOpen}
        onSuccess={invalidate}
      />
    </div>
  );
}

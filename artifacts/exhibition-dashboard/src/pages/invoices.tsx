import { useState } from "react";
import {
  useGetInvoices, getGetInvoicesQueryKey,
  useCreateInvoice, useCreatePayment,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Receipt, ChevronLeft, ChevronRight, CreditCard } from "lucide-react";
import { toast } from "sonner";

const INVOICE_STATUSES = ["Draft", "Issued", "Paid", "Cancelled"];
const STATUS_VARIANTS: Record<string, any> = { Draft: "secondary", Issued: "default", Paid: "outline", Cancelled: "destructive" };

export default function Invoices() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [payOpen, setPayOpen] = useState<any>(null);
  const [createForm, setCreateForm] = useState({ reservationId: "", notes: "" });
  const [payAmount, setPayAmount] = useState("");
  const qc = useQueryClient();

  const params = { pageNumber: page, pageSize: 10, search: search || undefined, status: statusFilter !== "all" ? statusFilter : undefined };
  const { data, isLoading } = useGetInvoices(params, { query: { queryKey: getGetInvoicesQueryKey(params) } });
  const createMutation = useCreateInvoice();
  const payMutation = useCreatePayment();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["invoices"] });

  const items = (data as any)?.items || (Array.isArray(data) ? data : []);
  const totalPages = (data as any)?.totalPages || 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Invoices</h2>
          <p className="text-muted-foreground">Financial invoices and payments</p>
        </div>
        <Button data-testid="button-create-invoice" onClick={() => setCreateOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />Create Invoice
        </Button>
      </div>
      <Card>
        <CardHeader className="pb-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input data-testid="input-search-invoices" className="pl-9" placeholder="Search invoices..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
            </div>
            <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-36"><SelectValue placeholder="All" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {INVOICE_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>Exhibitor</TableHead>
                <TableHead>Exhibition</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Paid</TableHead>
                <TableHead>Due</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 6 }).map((_, i) => (
                <TableRow key={i}>{Array.from({ length: 8 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>
              )) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                    <Receipt className="w-8 h-8 mx-auto mb-2 opacity-30" />No invoices found
                  </TableCell>
                </TableRow>
              ) : items.map((inv: any) => (
                <TableRow key={inv.invoiceID} data-testid={`row-invoice-${inv.invoiceID}`}>
                  <TableCell className="font-mono font-medium">{inv.invoiceNumber || `#${inv.invoiceID}`}</TableCell>
                  <TableCell>{inv.exhibitorName}</TableCell>
                  <TableCell className="text-muted-foreground">{inv.exhibitionName}</TableCell>
                  <TableCell>{inv.currencyCode} {inv.totalAmount?.toLocaleString()}</TableCell>
                  <TableCell className="text-green-600">{inv.currencyCode} {inv.paidAmount?.toLocaleString()}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "—"}</TableCell>
                  <TableCell><Badge variant={STATUS_VARIANTS[inv.status] || "secondary"}>{inv.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    {inv.status !== "Paid" && inv.status !== "Cancelled" && (
                      <Button data-testid={`button-pay-invoice-${inv.invoiceID}`} size="sm" variant="outline" onClick={() => setPayOpen(inv)}>
                        <CreditCard className="w-3 h-3 mr-1" />Pay
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t">
              <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(p => p - 1)}><ChevronLeft className="w-4 h-4" /></Button>
                <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight className="w-4 h-4" /></Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Create Invoice</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1"><Label>Reservation ID</Label><Input type="number" placeholder="Reservation ID" value={createForm.reservationId} onChange={e => setCreateForm({ ...createForm, reservationId: e.target.value })} /></div>
            <div className="space-y-1"><Label>Notes</Label><Input placeholder="Optional notes" value={createForm.notes} onChange={e => setCreateForm({ ...createForm, notes: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button disabled={createMutation.isPending} onClick={() => {
              createMutation.mutate({ data: { reservationID: Number(createForm.reservationId), currencyCode: "USD" } }, {
                onSuccess: () => { toast.success("Invoice created"); setCreateOpen(false); invalidate(); },
                onError: (e: any) => toast.error(e?.message || "Failed"),
              });
            }}>{createMutation.isPending ? "Creating..." : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!payOpen} onOpenChange={() => setPayOpen(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Record Payment</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Invoice <strong>{payOpen?.invoiceNumber || `#${payOpen?.invoiceID}`}</strong> — Balance: {payOpen?.currencyCode} {((payOpen?.totalAmount || 0) - (payOpen?.paidAmount || 0)).toLocaleString()}</p>
            <div className="space-y-1"><Label>Payment Amount</Label><Input type="number" placeholder="0.00" value={payAmount} onChange={e => setPayAmount(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayOpen(null)}>Cancel</Button>
            <Button disabled={payMutation.isPending} onClick={() => {
              payMutation.mutate({ invoiceId: payOpen.invoiceID, data: { amount: Number(payAmount), currencyCode: payOpen.currencyCode || "USD", method: "Cash" } }, {
                onSuccess: () => { toast.success("Payment recorded"); setPayOpen(null); setPayAmount(""); invalidate(); },
                onError: (e: any) => toast.error(e?.message || "Failed"),
              });
            }}>{payMutation.isPending ? "Recording..." : "Record Payment"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useState } from "react";
import {
  useGetTickets, getGetTicketsQueryKey,
  useCreateTicket, useDeleteTicket,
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
import { Plus, Search, Trash2, Ticket, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

const TICKET_STATUSES = ["Active", "Used", "Cancelled"];
const STATUS_VARIANTS: Record<string, any> = { Active: "default", Used: "secondary", Cancelled: "destructive" };

function TicketForm({ onSave, onCancel, loading }: any) {
  const [form, setForm] = useState({ visitorId: "", exhibitionId: "", ticketType: "General", price: "" });
  const f = (key: string) => ({ value: form[key as keyof typeof form] || "", onChange: (e: any) => setForm({ ...form, [key]: e.target.value }) });
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1"><Label>Visitor ID</Label><Input type="number" placeholder="Visitor ID" {...f("visitorId")} /></div>
        <div className="space-y-1"><Label>Exhibition ID</Label><Input type="number" placeholder="Exhibition ID" {...f("exhibitionId")} /></div>
        <div className="space-y-1"><Label>Ticket Type</Label><Input placeholder="e.g. General, VIP" {...f("ticketType")} /></div>
        <div className="space-y-1"><Label>Price</Label><Input type="number" placeholder="0.00" {...f("price")} /></div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button data-testid="button-save-ticket" disabled={loading} onClick={() => onSave({ ...form, visitorId: Number(form.visitorId), exhibitionId: Number(form.exhibitionId), price: Number(form.price) })}>{loading ? "Issuing..." : "Issue Ticket"}</Button>
      </DialogFooter>
    </div>
  );
}

export default function Tickets() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const qc = useQueryClient();

  const params = { pageNumber: page, pageSize: 10, search: search || undefined, status: statusFilter !== "all" ? statusFilter : undefined };
  const { data, isLoading } = useGetTickets(params, { query: { queryKey: getGetTicketsQueryKey(params) } });
  const createMutation = useCreateTicket();
  const deleteMutation = useDeleteTicket();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["tickets"] });

  const items = (data as any)?.items || (Array.isArray(data) ? data : []);
  const totalPages = (data as any)?.totalPages || 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Tickets</h2>
          <p className="text-muted-foreground">Issue and manage visitor tickets</p>
        </div>
        <Button data-testid="button-issue-ticket" onClick={() => setDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />Issue Ticket
        </Button>
      </div>
      <Card>
        <CardHeader className="pb-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input data-testid="input-search-tickets" className="pl-9" placeholder="Search tickets..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
            </div>
            <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-36"><SelectValue placeholder="All" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {TICKET_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Visitor</TableHead>
                <TableHead>Exhibition</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Issued</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 6 }).map((_, i) => (
                <TableRow key={i}>{Array.from({ length: 8 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>
              )) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                    <Ticket className="w-8 h-8 mx-auto mb-2 opacity-30" />No tickets found
                  </TableCell>
                </TableRow>
              ) : items.map((t: any) => (
                <TableRow key={t.ticketID} data-testid={`row-ticket-${t.ticketID}`}>
                  <TableCell className="font-mono text-sm text-muted-foreground">#{t.ticketID}</TableCell>
                  <TableCell className="font-medium">{t.visitorName}</TableCell>
                  <TableCell className="text-muted-foreground">{t.exhibitionName}</TableCell>
                  <TableCell><Badge variant="outline">{t.ticketType}</Badge></TableCell>
                  <TableCell>{t.currencyCode} {t.price?.toLocaleString()}</TableCell>
                  <TableCell><Badge variant={STATUS_VARIANTS[t.status] || "secondary"}>{t.status}</Badge></TableCell>
                  <TableCell className="text-muted-foreground text-sm">{t.issuedAt ? new Date(t.issuedAt).toLocaleDateString() : "—"}</TableCell>
                  <TableCell className="text-right">
                    <Button data-testid={`button-delete-ticket-${t.ticketID}`} size="icon" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setDeleteTarget(t)}><Trash2 className="w-4 h-4" /></Button>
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Issue Ticket</DialogTitle></DialogHeader>
          <TicketForm
            onSave={(form: any) => createMutation.mutate({ data: form }, {
              onSuccess: () => { toast.success("Ticket issued"); setDialogOpen(false); invalidate(); },
              onError: (e: any) => toast.error(e?.message || "Failed"),
            })}
            onCancel={() => setDialogOpen(false)}
            loading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Cancel Ticket</DialogTitle></DialogHeader>
          <p className="text-muted-foreground">Cancel ticket <strong>#{deleteTarget?.ticketID}</strong> for {deleteTarget?.visitorName}?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Keep</Button>
            <Button variant="destructive" disabled={deleteMutation.isPending} onClick={() => {
              deleteMutation.mutate({ ticketId: deleteTarget.ticketID }, {
                onSuccess: () => { toast.success("Ticket cancelled"); setDeleteTarget(null); invalidate(); },
                onError: (e: any) => toast.error(e?.message || "Failed"),
              });
            }}>{deleteMutation.isPending ? "Cancelling..." : "Cancel Ticket"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

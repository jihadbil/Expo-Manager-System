import { useState } from "react";
import {
  useGetExhibitions,
  getGetExhibitionsQueryKey,
  useCreateExhibition,
  useUpdateExhibition,
  useDeleteExhibition,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Pencil, Trash2, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  Draft: "secondary",
  Published: "default",
  Ongoing: "default",
  Completed: "outline",
  Cancelled: "destructive",
};

const STATUSES = ["Draft", "Published", "Ongoing", "Completed", "Cancelled"];

function ExhibitionForm({ initial, onSave, onCancel, loading }: any) {
  const [form, setForm] = useState(
    initial || { name: "", description: "", startDate: "", endDate: "", status: "Draft", venueId: undefined }
  );
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label>Name</Label>
        <Input data-testid="input-exhibition-name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Exhibition name" />
      </div>
      <div className="space-y-1">
        <Label>Description</Label>
        <Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Description" rows={3} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label>Start Date</Label>
          <Input type="date" value={form.startDate?.slice(0, 10) || ""} onChange={e => setForm({ ...form, startDate: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label>End Date</Label>
          <Input type="date" value={form.endDate?.slice(0, 10) || ""} onChange={e => setForm({ ...form, endDate: e.target.value })} />
        </div>
      </div>
      <div className="space-y-1">
        <Label>Status</Label>
        <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
          <SelectTrigger data-testid="select-exhibition-status"><SelectValue /></SelectTrigger>
          <SelectContent>
            {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button data-testid="button-save-exhibition" disabled={loading} onClick={() => onSave(form)}>
          {loading ? "Saving..." : "Save"}
        </Button>
      </DialogFooter>
    </div>
  );
}

export default function Exhibitions() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const qc = useQueryClient();

  const { data, isLoading } = useGetExhibitions(
    { pageNumber: page, pageSize: 10, search: search || undefined, status: statusFilter !== "all" ? statusFilter : undefined },
    { query: { queryKey: getGetExhibitionsQueryKey({ pageNumber: page, pageSize: 10, search: search || undefined, status: statusFilter !== "all" ? statusFilter : undefined }) } }
  );

  const createMutation = useCreateExhibition();
  const updateMutation = useUpdateExhibition();
  const deleteMutation = useDeleteExhibition();

  const invalidate = () => qc.invalidateQueries({ queryKey: ["exhibitions"] });

  const handleSave = (form: any) => {
    if (editing?.exhibitionID) {
      updateMutation.mutate({ exhibitionId: editing.exhibitionID, data: form }, {
        onSuccess: () => { toast.success("Exhibition updated"); setDialogOpen(false); invalidate(); },
        onError: (e: any) => toast.error(e?.message || "Failed to update"),
      });
    } else {
      createMutation.mutate({ data: form }, {
        onSuccess: () => { toast.success("Exhibition created"); setDialogOpen(false); invalidate(); },
        onError: (e: any) => toast.error(e?.message || "Failed to create"),
      });
    }
  };

  const handleDelete = () => {
    deleteMutation.mutate({ exhibitionId: deleteTarget.exhibitionID }, {
      onSuccess: () => { toast.success("Deleted"); setDeleteTarget(null); invalidate(); },
      onError: (e: any) => toast.error(e?.message || "Failed to delete"),
    });
  };

  const exhibitions = (data as any)?.items || (Array.isArray(data) ? data : []);
  const totalPages = (data as any)?.totalPages || 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Exhibitions</h2>
          <p className="text-muted-foreground">Manage all your exhibitions</p>
        </div>
        <Button data-testid="button-add-exhibition" onClick={() => { setEditing(null); setDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />New Exhibition
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input data-testid="input-search-exhibitions" className="pl-9" placeholder="Search exhibitions..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
            </div>
            <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger data-testid="select-filter-status" className="w-40"><SelectValue placeholder="All statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Venue</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Booths</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : exhibitions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    <Calendar className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    No exhibitions found
                  </TableCell>
                </TableRow>
              ) : exhibitions.map((ex: any) => (
                <TableRow key={ex.exhibitionID} data-testid={`row-exhibition-${ex.exhibitionID}`}>
                  <TableCell className="font-medium">{ex.name}</TableCell>
                  <TableCell className="text-muted-foreground">{ex.venueName || "—"}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {ex.startDate ? new Date(ex.startDate).toLocaleDateString() : "—"} — {ex.endDate ? new Date(ex.endDate).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={(STATUS_COLORS[ex.status] as any) || "secondary"}>{ex.status}</Badge>
                  </TableCell>
                  <TableCell>{ex.reservedBooths ?? 0}/{ex.totalBooths ?? 0}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button data-testid={`button-edit-exhibition-${ex.exhibitionID}`} size="icon" variant="ghost" onClick={() => { setEditing(ex); setDialogOpen(true); }}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button data-testid={`button-delete-exhibition-${ex.exhibitionID}`} size="icon" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setDeleteTarget(ex)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Exhibition" : "New Exhibition"}</DialogTitle>
          </DialogHeader>
          <ExhibitionForm
            initial={editing}
            onSave={handleSave}
            onCancel={() => setDialogOpen(false)}
            loading={createMutation.isPending || updateMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Exhibition</DialogTitle></DialogHeader>
          <p className="text-muted-foreground">Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This action cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" disabled={deleteMutation.isPending} onClick={handleDelete}>
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

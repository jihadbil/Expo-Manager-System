import { useState } from "react";
import {
  useGetExhibitors,
  getGetExhibitorsQueryKey,
  useCreateExhibitor,
  useUpdateExhibitor,
  useDeleteExhibitor,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Pencil, Trash2, Building2, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

function ExhibitorForm({ initial, onSave, onCancel, loading }: any) {
  const [form, setForm] = useState(initial || { companyName: "", contactPerson: "", email: "", phone: "", country: "", sector: "" });
  const f = (key: string) => ({ value: form[key] || "", onChange: (e: any) => setForm({ ...form, [key]: e.target.value }) });
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1 col-span-2"><Label>Company Name</Label><Input data-testid="input-company-name" placeholder="Company name" {...f("companyName")} /></div>
        <div className="space-y-1"><Label>Contact Person</Label><Input placeholder="Contact" {...f("contactPerson")} /></div>
        <div className="space-y-1"><Label>Email</Label><Input type="email" placeholder="Email" {...f("email")} /></div>
        <div className="space-y-1"><Label>Phone</Label><Input placeholder="Phone" {...f("phone")} /></div>
        <div className="space-y-1"><Label>Country</Label><Input placeholder="Country" {...f("country")} /></div>
        <div className="space-y-1 col-span-2"><Label>Sector</Label><Input placeholder="Industry sector" {...f("sector")} /></div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button data-testid="button-save-exhibitor" disabled={loading} onClick={() => onSave(form)}>{loading ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </div>
  );
}

export default function Exhibitors() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const qc = useQueryClient();

  const { data, isLoading } = useGetExhibitors(
    { pageNumber: page, pageSize: 10, search: search || undefined },
    { query: { queryKey: getGetExhibitorsQueryKey({ pageNumber: page, pageSize: 10, search: search || undefined }) } }
  );

  const createMutation = useCreateExhibitor();
  const updateMutation = useUpdateExhibitor();
  const deleteMutation = useDeleteExhibitor();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["exhibitors"] });

  const handleSave = (form: any) => {
    if (editing?.exhibitorID) {
      updateMutation.mutate({ exhibitorId: editing.exhibitorID, data: form }, {
        onSuccess: () => { toast.success("Exhibitor updated"); setDialogOpen(false); invalidate(); },
        onError: (e: any) => toast.error(e?.message || "Failed"),
      });
    } else {
      createMutation.mutate({ data: form }, {
        onSuccess: () => { toast.success("Exhibitor created"); setDialogOpen(false); invalidate(); },
        onError: (e: any) => toast.error(e?.message || "Failed"),
      });
    }
  };

  const handleDelete = () => {
    deleteMutation.mutate({ exhibitorId: deleteTarget.exhibitorID }, {
      onSuccess: () => { toast.success("Deleted"); setDeleteTarget(null); invalidate(); },
      onError: (e: any) => toast.error(e?.message || "Failed"),
    });
  };

  const items = (data as any)?.items || (Array.isArray(data) ? data : []);
  const totalPages = (data as any)?.totalPages || 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Exhibitors</h2>
          <p className="text-muted-foreground">Company exhibitor directory</p>
        </div>
        <Button data-testid="button-add-exhibitor" onClick={() => { setEditing(null); setDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />New Exhibitor
        </Button>
      </div>
      <Card>
        <CardHeader className="pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
            <Input data-testid="input-search-exhibitors" className="pl-9" placeholder="Search by company or contact..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Sector</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>{Array.from({ length: 7 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>
              )) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    <Building2 className="w-8 h-8 mx-auto mb-2 opacity-30" />No exhibitors found
                  </TableCell>
                </TableRow>
              ) : items.map((ex: any) => (
                <TableRow key={ex.exhibitorID} data-testid={`row-exhibitor-${ex.exhibitorID}`}>
                  <TableCell className="font-medium">{ex.companyName}</TableCell>
                  <TableCell>{ex.contactPerson}</TableCell>
                  <TableCell className="text-muted-foreground">{ex.email}</TableCell>
                  <TableCell>{ex.country}</TableCell>
                  <TableCell>{ex.sector}</TableCell>
                  <TableCell><Badge variant={ex.isActive ? "default" : "secondary"}>{ex.isActive ? "Active" : "Inactive"}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button data-testid={`button-edit-exhibitor-${ex.exhibitorID}`} size="icon" variant="ghost" onClick={() => { setEditing(ex); setDialogOpen(true); }}><Pencil className="w-4 h-4" /></Button>
                      <Button data-testid={`button-delete-exhibitor-${ex.exhibitorID}`} size="icon" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setDeleteTarget(ex)}><Trash2 className="w-4 h-4" /></Button>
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
          <DialogHeader><DialogTitle>{editing ? "Edit Exhibitor" : "New Exhibitor"}</DialogTitle></DialogHeader>
          <ExhibitorForm initial={editing} onSave={handleSave} onCancel={() => setDialogOpen(false)} loading={createMutation.isPending || updateMutation.isPending} />
        </DialogContent>
      </Dialog>
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Exhibitor</DialogTitle></DialogHeader>
          <p className="text-muted-foreground">Delete <strong>{deleteTarget?.companyName}</strong>?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" disabled={deleteMutation.isPending} onClick={handleDelete}>{deleteMutation.isPending ? "Deleting..." : "Delete"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

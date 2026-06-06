import { useState } from "react";
import {
  useGetServices, getGetServicesQueryKey,
  useCreateService, useUpdateService, useDeleteService,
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
import { Switch } from "@/components/ui/switch";
import { Plus, Search, Pencil, Trash2, Package, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

function ServiceForm({ initial, onSave, onCancel, loading }: any) {
  const [form, setForm] = useState(initial || { serviceName: "", category: "", unit: "", defaultPrice: "", isMandatory: false, isActive: true });
  const f = (key: string) => ({ value: form[key] || "", onChange: (e: any) => setForm({ ...form, [key]: e.target.value }) });
  return (
    <div className="space-y-4">
      <div className="space-y-1"><Label>Service Name</Label><Input data-testid="input-service-name" placeholder="Service name" {...f("serviceName")} /></div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1"><Label>Category</Label><Input placeholder="e.g. Electrical, Marketing" {...f("category")} /></div>
        <div className="space-y-1"><Label>Unit</Label><Input placeholder="e.g. per sqm, per day" {...f("unit")} /></div>
        <div className="space-y-1"><Label>Default Price</Label><Input type="number" placeholder="0.00" {...f("defaultPrice")} /></div>
      </div>
      <div className="flex items-center justify-between">
        <Label>Mandatory</Label>
        <Switch checked={form.isMandatory} onCheckedChange={v => setForm({ ...form, isMandatory: v })} />
      </div>
      <div className="flex items-center justify-between">
        <Label>Active</Label>
        <Switch checked={form.isActive} onCheckedChange={v => setForm({ ...form, isActive: v })} />
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button data-testid="button-save-service" disabled={loading} onClick={() => onSave({ ...form, defaultPrice: Number(form.defaultPrice) || 0 })}>{loading ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </div>
  );
}

export default function Services() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const qc = useQueryClient();

  const params = { pageNumber: page, pageSize: 10, search: search || undefined };
  const { data, isLoading } = useGetServices(params, { query: { queryKey: getGetServicesQueryKey(params) } });
  const createMutation = useCreateService();
  const updateMutation = useUpdateService();
  const deleteMutation = useDeleteService();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["services"] });

  const handleSave = (form: any) => {
    if (editing?.serviceID) {
      updateMutation.mutate({ serviceId: editing.serviceID, data: form }, {
        onSuccess: () => { toast.success("Service updated"); setDialogOpen(false); invalidate(); },
        onError: (e: any) => toast.error(e?.message || "Failed"),
      });
    } else {
      createMutation.mutate({ data: form }, {
        onSuccess: () => { toast.success("Service created"); setDialogOpen(false); invalidate(); },
        onError: (e: any) => toast.error(e?.message || "Failed"),
      });
    }
  };

  const items = (data as any)?.items || (Array.isArray(data) ? data : []);
  const totalPages = (data as any)?.totalPages || 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Services</h2>
          <p className="text-muted-foreground">Service catalog and pricing</p>
        </div>
        <Button data-testid="button-add-service" onClick={() => { setEditing(null); setDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />New Service
        </Button>
      </div>
      <Card>
        <CardHeader className="pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
            <Input data-testid="input-search-services" className="pl-9" placeholder="Search services..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Default Price</TableHead>
                <TableHead>Mandatory</TableHead>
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
                    <Package className="w-8 h-8 mx-auto mb-2 opacity-30" />No services found
                  </TableCell>
                </TableRow>
              ) : items.map((s: any) => (
                <TableRow key={s.serviceID} data-testid={`row-service-${s.serviceID}`}>
                  <TableCell className="font-medium">{s.serviceName}</TableCell>
                  <TableCell>{s.category}</TableCell>
                  <TableCell className="text-muted-foreground">{s.unit}</TableCell>
                  <TableCell>{s.defaultPrice?.toLocaleString()}</TableCell>
                  <TableCell>{s.isMandatory ? <Badge variant="default">Yes</Badge> : <Badge variant="outline">No</Badge>}</TableCell>
                  <TableCell><Badge variant={s.isActive ? "default" : "secondary"}>{s.isActive ? "Active" : "Inactive"}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button data-testid={`button-edit-service-${s.serviceID}`} size="icon" variant="ghost" onClick={() => { setEditing(s); setDialogOpen(true); }}><Pencil className="w-4 h-4" /></Button>
                      <Button data-testid={`button-delete-service-${s.serviceID}`} size="icon" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setDeleteTarget(s)}><Trash2 className="w-4 h-4" /></Button>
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
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? "Edit Service" : "New Service"}</DialogTitle></DialogHeader>
          <ServiceForm initial={editing} onSave={handleSave} onCancel={() => setDialogOpen(false)} loading={createMutation.isPending || updateMutation.isPending} />
        </DialogContent>
      </Dialog>
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Service</DialogTitle></DialogHeader>
          <p className="text-muted-foreground">Delete <strong>{deleteTarget?.serviceName}</strong>?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" disabled={deleteMutation.isPending} onClick={() => {
              deleteMutation.mutate({ serviceId: deleteTarget.serviceID }, {
                onSuccess: () => { toast.success("Deleted"); setDeleteTarget(null); invalidate(); },
                onError: (e: any) => toast.error(e?.message || "Failed"),
              });
            }}>{deleteMutation.isPending ? "Deleting..." : "Delete"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

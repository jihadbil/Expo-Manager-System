import React, { useState } from "react";
import {
  useGetVenues, getGetVenuesQueryKey,
  useCreateVenue, useUpdateVenue, useDeleteVenue,
  useGetHallsByVenue, getGetHallsByVenueQueryKey,
  useCreateHall, useUpdateHall, useDeleteHall,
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
import { Plus, Search, Pencil, Trash2, Building2, ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";

function VenueForm({ initial, onSave, onCancel, loading }: any) {
  const [form, setForm] = useState(initial || { name: "", address: "", city: "", country: "", totalCapacity: "" });
  const f = (key: string) => ({ value: form[key] || "", onChange: (e: any) => setForm({ ...form, [key]: e.target.value }) });
  return (
    <div className="space-y-4">
      <div className="space-y-1"><Label>Venue Name</Label><Input data-testid="input-venue-name" placeholder="Venue name" {...f("name")} /></div>
      <div className="space-y-1"><Label>Address</Label><Input placeholder="Address" {...f("address")} /></div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1"><Label>City</Label><Input placeholder="City" {...f("city")} /></div>
        <div className="space-y-1"><Label>Country</Label><Input placeholder="Country" {...f("country")} /></div>
      </div>
      <div className="space-y-1"><Label>Total Capacity</Label><Input type="number" placeholder="0" {...f("totalCapacity")} /></div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button data-testid="button-save-venue" disabled={loading} onClick={() => onSave({ ...form, totalCapacity: Number(form.totalCapacity) || 0 })}>{loading ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </div>
  );
}

function HallsPanel({ venueId }: { venueId: number }) {
  const [hallDialog, setHallDialog] = useState(false);
  const [editingHall, setEditingHall] = useState<any>(null);
  const [deleteHall, setDeleteHall] = useState<any>(null);
  const qc = useQueryClient();
  const { data: halls, isLoading } = useGetHallsByVenue(venueId, { query: { queryKey: getGetHallsByVenueQueryKey(venueId) } });
  const createHall = useCreateHall();
  const updateHall = useUpdateHall();
  const deleteHallMutation = useDeleteHall();
  const invalidate = () => qc.invalidateQueries({ queryKey: getGetHallsByVenueQueryKey(venueId) });

  const hallItems = Array.isArray(halls) ? halls : ((halls as any)?.items || []);

  const handleSaveHall = (form: any) => {
    const payload = { ...form, venueId, capacity: Number(form.capacity) || 0, areaSqM: Number(form.areaSqM) || 0 };
    if (editingHall?.hallID) {
      updateHall.mutate({ hallId: editingHall.hallID, data: payload }, {
        onSuccess: () => { toast.success("Hall updated"); setHallDialog(false); invalidate(); },
        onError: (e: any) => toast.error(e?.message || "Failed"),
      });
    } else {
      createHall.mutate({ data: payload }, {
        onSuccess: () => { toast.success("Hall added"); setHallDialog(false); invalidate(); },
        onError: (e: any) => toast.error(e?.message || "Failed"),
      });
    }
  };

  return (
    <div className="mt-3 ml-6 border-l pl-4 space-y-2">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-muted-foreground">Halls</span>
        <Button size="sm" variant="ghost" onClick={() => { setEditingHall(null); setHallDialog(true); }}>
          <Plus className="w-3 h-3 mr-1" />Add Hall
        </Button>
      </div>
      {isLoading ? <Skeleton className="h-8 w-full" /> : hallItems.map((h: any) => (
        <div key={h.hallID} data-testid={`row-hall-${h.hallID}`} className="flex items-center justify-between text-sm bg-muted/50 rounded px-3 py-2">
          <span className="font-medium">{h.hallName}</span>
          <div className="flex items-center gap-4 text-muted-foreground">
            <span>{h.capacity} capacity</span>
            <span>{h.areaSqM} m²</span>
            <span>Floor {h.floor}</span>
            <Badge variant={h.isActive ? "default" : "secondary"} className="text-xs">{h.isActive ? "Active" : "Inactive"}</Badge>
          </div>
          <div className="flex gap-1">
            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => { setEditingHall(h); setHallDialog(true); }}><Pencil className="w-3 h-3" /></Button>
            <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive" onClick={() => setDeleteHall(h)}><Trash2 className="w-3 h-3" /></Button>
          </div>
        </div>
      ))}

      <Dialog open={hallDialog} onOpenChange={setHallDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editingHall ? "Edit Hall" : "Add Hall"}</DialogTitle></DialogHeader>
          <HallForm initial={editingHall} onSave={handleSaveHall} onCancel={() => setHallDialog(false)} loading={createHall.isPending || updateHall.isPending} />
        </DialogContent>
      </Dialog>
      <Dialog open={!!deleteHall} onOpenChange={() => setDeleteHall(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Hall</DialogTitle></DialogHeader>
          <p className="text-muted-foreground">Delete hall <strong>{deleteHall?.hallName}</strong>?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteHall(null)}>Cancel</Button>
            <Button variant="destructive" disabled={deleteHallMutation.isPending} onClick={() => {
              deleteHallMutation.mutate({ hallId: deleteHall.hallID }, {
                onSuccess: () => { toast.success("Hall deleted"); setDeleteHall(null); invalidate(); },
                onError: (e: any) => toast.error(e?.message || "Failed"),
              });
            }}>{deleteHallMutation.isPending ? "Deleting..." : "Delete"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function HallForm({ initial, onSave, onCancel, loading }: any) {
  const [form, setForm] = useState(initial || { hallName: "", capacity: "", areaSqM: "", floor: "" });
  const f = (key: string) => ({ value: form[key] || "", onChange: (e: any) => setForm({ ...form, [key]: e.target.value }) });
  return (
    <div className="space-y-4">
      <div className="space-y-1"><Label>Hall Name</Label><Input placeholder="Hall name" {...f("hallName")} /></div>
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1"><Label>Capacity</Label><Input type="number" placeholder="0" {...f("capacity")} /></div>
        <div className="space-y-1"><Label>Area (m²)</Label><Input type="number" placeholder="0" {...f("areaSqM")} /></div>
        <div className="space-y-1"><Label>Floor</Label><Input type="number" placeholder="1" {...f("floor")} /></div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button disabled={loading} onClick={() => onSave(form)}>{loading ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </div>
  );
}

export default function Venues() {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const qc = useQueryClient();

  const { data, isLoading } = useGetVenues({ search: search || undefined }, { query: { queryKey: getGetVenuesQueryKey({ search: search || undefined }) } });
  const createMutation = useCreateVenue();
  const updateMutation = useUpdateVenue();
  const deleteMutation = useDeleteVenue();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["venues"] });

  const handleSave = (form: any) => {
    if (editing?.venueID) {
      updateMutation.mutate({ venueId: editing.venueID, data: form }, {
        onSuccess: () => { toast.success("Venue updated"); setDialogOpen(false); invalidate(); },
        onError: (e: any) => toast.error(e?.message || "Failed"),
      });
    } else {
      createMutation.mutate({ data: form }, {
        onSuccess: () => { toast.success("Venue created"); setDialogOpen(false); invalidate(); },
        onError: (e: any) => toast.error(e?.message || "Failed"),
      });
    }
  };

  const items = Array.isArray(data) ? data : ((data as any)?.items || []);

  const toggleExpand = (id: number) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Venues & Halls</h2>
          <p className="text-muted-foreground">Manage venues and their halls</p>
        </div>
        <Button data-testid="button-add-venue" onClick={() => { setEditing(null); setDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />New Venue
        </Button>
      </div>
      <Card>
        <CardHeader className="pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
            <Input data-testid="input-search-venues" className="pl-9" placeholder="Search venues..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8"></TableHead>
                <TableHead>Venue</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Halls</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>{Array.from({ length: 8 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>
              )) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                    <Building2 className="w-8 h-8 mx-auto mb-2 opacity-30" />No venues found
                  </TableCell>
                </TableRow>
              ) : items.map((v: any) => (
                <React.Fragment key={v.venueID}>
                  <TableRow data-testid={`row-venue-${v.venueID}`}>
                    <TableCell>
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => toggleExpand(v.venueID)}>
                        {expanded.has(v.venueID) ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </Button>
                    </TableCell>
                    <TableCell className="font-medium">{v.name}</TableCell>
                    <TableCell>{v.city}</TableCell>
                    <TableCell>{v.country}</TableCell>
                    <TableCell>{v.totalCapacity?.toLocaleString()}</TableCell>
                    <TableCell>{v.hallsCount ?? 0}</TableCell>
                    <TableCell><Badge variant={v.isActive ? "default" : "secondary"}>{v.isActive ? "Active" : "Inactive"}</Badge></TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button data-testid={`button-edit-venue-${v.venueID}`} size="icon" variant="ghost" onClick={() => { setEditing(v); setDialogOpen(true); }}><Pencil className="w-4 h-4" /></Button>
                        <Button data-testid={`button-delete-venue-${v.venueID}`} size="icon" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setDeleteTarget(v)}><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  {expanded.has(v.venueID) && (
                    <TableRow>
                      <TableCell colSpan={8} className="bg-muted/20 p-0">
                        <HallsPanel venueId={v.venueID} />
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit Venue" : "New Venue"}</DialogTitle></DialogHeader>
          <VenueForm initial={editing} onSave={handleSave} onCancel={() => setDialogOpen(false)} loading={createMutation.isPending || updateMutation.isPending} />
        </DialogContent>
      </Dialog>
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Venue</DialogTitle></DialogHeader>
          <p className="text-muted-foreground">Delete <strong>{deleteTarget?.name}</strong> and all its halls?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" disabled={deleteMutation.isPending} onClick={() => {
              deleteMutation.mutate({ venueId: deleteTarget.venueID }, {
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

import { useState } from "react";
import {
  useGetUsers, getGetUsersQueryKey,
  useGetRoles, getGetRolesQueryKey,
  useCreateUser, useUpdateUser, useDeleteUser, useAssignUserRole,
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
import { Plus, Search, Pencil, Trash2, Users, ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

function UserForm({ initial, onSave, onCancel, loading }: any) {
  const [form, setForm] = useState(initial || { firstName: "", lastName: "", email: "", password: "" });
  const f = (k: string) => ({ value: form[k] || "", onChange: (e: any) => setForm({ ...form, [k]: e.target.value }) });
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1"><Label>First Name</Label><Input data-testid="input-first-name" placeholder="First name" {...f("firstName")} /></div>
        <div className="space-y-1"><Label>Last Name</Label><Input placeholder="Last name" {...f("lastName")} /></div>
        <div className="space-y-1 col-span-2"><Label>Email</Label><Input type="email" placeholder="Email" {...f("email")} /></div>
        {!initial && <div className="space-y-1 col-span-2"><Label>Password</Label><Input type="password" placeholder="Password" {...f("password")} /></div>}
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button data-testid="button-save-user" disabled={loading} onClick={() => onSave(form)}>{loading ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </div>
  );
}

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [roleTarget, setRoleTarget] = useState<any>(null);
  const [selectedRole, setSelectedRole] = useState("");
  const qc = useQueryClient();

  const params = { pageNumber: page, pageSize: 10, search: search || undefined };
  const { data, isLoading } = useGetUsers(params, { query: { queryKey: getGetUsersQueryKey(params) } });
  const { data: roles } = useGetRoles({ query: { queryKey: getGetRolesQueryKey() } });
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const deleteMutation = useDeleteUser();
  const assignRoleMutation = useAssignUserRole();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["users"] });

  const roleItems = Array.isArray(roles) ? roles : ((roles as any)?.items || []);

  const handleSave = (form: any) => {
    if (editing?.id) {
      updateMutation.mutate({ userId: editing.id, data: form }, {
        onSuccess: () => { toast.success("User updated"); setDialogOpen(false); invalidate(); },
        onError: (e: any) => toast.error(e?.message || "Failed"),
      });
    } else {
      createMutation.mutate({ data: form }, {
        onSuccess: () => { toast.success("User created"); setDialogOpen(false); invalidate(); },
        onError: (e: any) => toast.error(e?.message || "Failed"),
      });
    }
  };

  const handleAssignRole = () => {
    if (!selectedRole) return;
    assignRoleMutation.mutate({ userId: roleTarget.id, data: { roleId: selectedRole } }, {
      onSuccess: () => { toast.success("Role assigned"); setRoleTarget(null); invalidate(); },
      onError: (e: any) => toast.error(e?.message || "Failed"),
    });
  };

  const items = (data as any)?.items || (Array.isArray(data) ? data : []);
  const totalPages = (data as any)?.totalPages || 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Users</h2>
          <p className="text-muted-foreground">Manage system users and roles</p>
        </div>
        <Button data-testid="button-add-user" onClick={() => { setEditing(null); setDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />New User
        </Button>
      </div>
      <Card>
        <CardHeader className="pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
            <Input data-testid="input-search-users" className="pl-9" placeholder="Search users..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Roles</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>{Array.from({ length: 5 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>
              )) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />No users found
                  </TableCell>
                </TableRow>
              ) : items.map((u: any) => (
                <TableRow key={u.id} data-testid={`row-user-${u.id}`}>
                  <TableCell className="font-medium">{u.firstName} {u.lastName}</TableCell>
                  <TableCell className="text-muted-foreground">{u.email}</TableCell>
                  <TableCell>
                    <div className="flex gap-1 flex-wrap">
                      {(u.roles || []).map((r: string) => <Badge key={r} variant="secondary" className="text-xs">{r}</Badge>)}
                    </div>
                  </TableCell>
                  <TableCell><Badge variant={u.isActive ? "default" : "secondary"}>{u.isActive ? "Active" : "Inactive"}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button data-testid={`button-role-user-${u.id}`} size="icon" variant="ghost" title="Assign Role" onClick={() => { setRoleTarget(u); setSelectedRole(""); }}><ShieldCheck className="w-4 h-4" /></Button>
                      <Button data-testid={`button-edit-user-${u.id}`} size="icon" variant="ghost" onClick={() => { setEditing(u); setDialogOpen(true); }}><Pencil className="w-4 h-4" /></Button>
                      <Button data-testid={`button-delete-user-${u.id}`} size="icon" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setDeleteTarget(u)}><Trash2 className="w-4 h-4" /></Button>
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
          <DialogHeader><DialogTitle>{editing ? "Edit User" : "New User"}</DialogTitle></DialogHeader>
          <UserForm initial={editing} onSave={handleSave} onCancel={() => setDialogOpen(false)} loading={createMutation.isPending || updateMutation.isPending} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!roleTarget} onOpenChange={() => setRoleTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Assign Role</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Assign a role to <strong>{roleTarget?.firstName} {roleTarget?.lastName}</strong></p>
            <Select value={selectedRole} onValueChange={setSelectedRole}>
              <SelectTrigger><SelectValue placeholder="Select role..." /></SelectTrigger>
              <SelectContent>
                {roleItems.map((r: any) => <SelectItem key={r.name || r} value={r.name || r}>{r.name || r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleTarget(null)}>Cancel</Button>
            <Button disabled={!selectedRole || assignRoleMutation.isPending} onClick={handleAssignRole}>{assignRoleMutation.isPending ? "Assigning..." : "Assign"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete User</DialogTitle></DialogHeader>
          <p className="text-muted-foreground">Delete user <strong>{deleteTarget?.firstName} {deleteTarget?.lastName}</strong>?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" disabled={deleteMutation.isPending} onClick={() => {
              deleteMutation.mutate({ userId: deleteTarget.id }, {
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

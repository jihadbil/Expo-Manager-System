import { useState } from "react";
import {
  useGetPricingPackages, getGetPricingPackagesQueryKey,
  useGetPricingBoothRules, getGetPricingBoothRulesQueryKey,
  useCreatePricingPackage, useUpdatePricingPackage, useDeletePricingPackage,
  useCreatePricingBoothRule, useUpdatePricingBoothRule, useDeletePricingBoothRule,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";
import { toast } from "sonner";

function PackageForm({ initial, onSave, onCancel, loading }: any) {
  const [form, setForm] = useState(initial || { packageName: "", description: "", price: "", maxBooths: "" });
  const f = (k: string) => ({ value: form[k] || "", onChange: (e: any) => setForm({ ...form, [k]: e.target.value }) });
  return (
    <div className="space-y-4">
      <div className="space-y-1"><Label>Package Name</Label><Input data-testid="input-package-name" placeholder="Package name" {...f("packageName")} /></div>
      <div className="space-y-1"><Label>Description</Label><Input placeholder="Description" {...f("description")} /></div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1"><Label>Price</Label><Input type="number" placeholder="0.00" {...f("price")} /></div>
        <div className="space-y-1"><Label>Max Booths</Label><Input type="number" placeholder="0" {...f("maxBooths")} /></div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button data-testid="button-save-package" disabled={loading} onClick={() => onSave({ ...form, price: Number(form.price), maxBooths: Number(form.maxBooths) })}>{loading ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </div>
  );
}

function BoothRuleForm({ initial, onSave, onCancel, loading }: any) {
  const [form, setForm] = useState(initial || { ruleName: "", boothType: "", pricePerSqm: "", minArea: "", maxArea: "" });
  const f = (k: string) => ({ value: form[k] || "", onChange: (e: any) => setForm({ ...form, [k]: e.target.value }) });
  return (
    <div className="space-y-4">
      <div className="space-y-1"><Label>Rule Name</Label><Input placeholder="Rule name" {...f("ruleName")} /></div>
      <div className="space-y-1"><Label>Booth Type</Label><Input placeholder="e.g. Standard, Corner" {...f("boothType")} /></div>
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1"><Label>Price/sqm</Label><Input type="number" placeholder="0" {...f("pricePerSqm")} /></div>
        <div className="space-y-1"><Label>Min Area</Label><Input type="number" placeholder="0" {...f("minArea")} /></div>
        <div className="space-y-1"><Label>Max Area</Label><Input type="number" placeholder="0" {...f("maxArea")} /></div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button disabled={loading} onClick={() => onSave({ ...form, pricePerSqm: Number(form.pricePerSqm), minArea: Number(form.minArea), maxArea: Number(form.maxArea) })}>{loading ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </div>
  );
}

export default function Pricing() {
  const [pkgDialog, setPkgDialog] = useState(false);
  const [editPkg, setEditPkg] = useState<any>(null);
  const [deletePkg, setDeletePkg] = useState<any>(null);
  const [ruleDialog, setRuleDialog] = useState(false);
  const [editRule, setEditRule] = useState<any>(null);
  const [deleteRule, setDeleteRule] = useState<any>(null);
  const qc = useQueryClient();

  const { data: packages, isLoading: pkgLoading } = useGetPricingPackages({}, { query: { queryKey: getGetPricingPackagesQueryKey({}) } });
  const { data: rules, isLoading: rulesLoading } = useGetPricingBoothRules({}, { query: { queryKey: getGetPricingBoothRulesQueryKey({}) } });

  const createPkg = useCreatePricingPackage();
  const updatePkg = useUpdatePricingPackage();
  const deletePkgMutation = useDeletePricingPackage();
  const createRule = useCreatePricingBoothRule();
  const updateRule = useUpdatePricingBoothRule();
  const deleteRuleMutation = useDeletePricingBoothRule();

  const pkgItems = Array.isArray(packages) ? packages : ((packages as any)?.items || []);
  const ruleItems = Array.isArray(rules) ? rules : ((rules as any)?.items || []);

  const savePkg = (form: any) => {
    if (editPkg?.packageID) {
      updatePkg.mutate({ packageId: editPkg.packageID, data: form }, {
        onSuccess: () => { toast.success("Updated"); setPkgDialog(false); qc.invalidateQueries({ queryKey: ["pricing", "packages"] }); },
        onError: (e: any) => toast.error(e?.message || "Failed"),
      });
    } else {
      createPkg.mutate({ data: form }, {
        onSuccess: () => { toast.success("Created"); setPkgDialog(false); qc.invalidateQueries({ queryKey: ["pricing", "packages"] }); },
        onError: (e: any) => toast.error(e?.message || "Failed"),
      });
    }
  };

  const saveRule = (form: any) => {
    if (editRule?.ruleID) {
      updateRule.mutate({ ruleId: editRule.ruleID, data: form }, {
        onSuccess: () => { toast.success("Updated"); setRuleDialog(false); qc.invalidateQueries({ queryKey: ["pricing", "booth-rules"] }); },
        onError: (e: any) => toast.error(e?.message || "Failed"),
      });
    } else {
      createRule.mutate({ data: form }, {
        onSuccess: () => { toast.success("Created"); setRuleDialog(false); qc.invalidateQueries({ queryKey: ["pricing", "booth-rules"] }); },
        onError: (e: any) => toast.error(e?.message || "Failed"),
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Pricing</h2>
        <p className="text-muted-foreground">Manage packages and booth pricing rules</p>
      </div>
      <Tabs defaultValue="packages">
        <TabsList>
          <TabsTrigger value="packages">Packages</TabsTrigger>
          <TabsTrigger value="booth-rules">Booth Rules</TabsTrigger>
        </TabsList>
        <TabsContent value="packages" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Pricing Packages</CardTitle>
              <Button size="sm" data-testid="button-add-package" onClick={() => { setEditPkg(null); setPkgDialog(true); }}>
                <Plus className="w-4 h-4 mr-1" />Add Package
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Package Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Max Booths</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pkgLoading ? Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 5 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>
                  )) : pkgItems.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground"><Tag className="w-6 h-6 mx-auto mb-2 opacity-30" />No packages</TableCell></TableRow>
                  ) : pkgItems.map((p: any) => (
                    <TableRow key={p.packageID}>
                      <TableCell className="font-medium">{p.packageName}</TableCell>
                      <TableCell className="text-muted-foreground">{p.description}</TableCell>
                      <TableCell>{p.price?.toLocaleString()}</TableCell>
                      <TableCell>{p.maxBooths}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button size="icon" variant="ghost" onClick={() => { setEditPkg(p); setPkgDialog(true); }}><Pencil className="w-4 h-4" /></Button>
                          <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setDeletePkg(p)}><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="booth-rules" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Booth Price Rules</CardTitle>
              <Button size="sm" data-testid="button-add-booth-rule" onClick={() => { setEditRule(null); setRuleDialog(true); }}>
                <Plus className="w-4 h-4 mr-1" />Add Rule
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rule Name</TableHead>
                    <TableHead>Booth Type</TableHead>
                    <TableHead>Price/sqm</TableHead>
                    <TableHead>Area Range</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rulesLoading ? Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 5 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>
                  )) : ruleItems.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground">No booth rules</TableCell></TableRow>
                  ) : ruleItems.map((r: any) => (
                    <TableRow key={r.ruleID}>
                      <TableCell className="font-medium">{r.ruleName}</TableCell>
                      <TableCell><Badge variant="secondary">{r.boothType}</Badge></TableCell>
                      <TableCell>{r.pricePerSqm?.toLocaleString()}</TableCell>
                      <TableCell className="text-muted-foreground">{r.minArea}–{r.maxArea} m²</TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button size="icon" variant="ghost" onClick={() => { setEditRule(r); setRuleDialog(true); }}><Pencil className="w-4 h-4" /></Button>
                          <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setDeleteRule(r)}><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={pkgDialog} onOpenChange={setPkgDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editPkg ? "Edit Package" : "New Package"}</DialogTitle></DialogHeader>
          <PackageForm initial={editPkg} onSave={savePkg} onCancel={() => setPkgDialog(false)} loading={createPkg.isPending || updatePkg.isPending} />
        </DialogContent>
      </Dialog>
      <Dialog open={!!deletePkg} onOpenChange={() => setDeletePkg(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Package</DialogTitle></DialogHeader>
          <p className="text-muted-foreground">Delete <strong>{deletePkg?.packageName}</strong>?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletePkg(null)}>Cancel</Button>
            <Button variant="destructive" disabled={deletePkgMutation.isPending} onClick={() => {
              deletePkgMutation.mutate({ packageId: deletePkg.packageID }, {
                onSuccess: () => { toast.success("Deleted"); setDeletePkg(null); qc.invalidateQueries({ queryKey: ["pricing"] }); },
                onError: (e: any) => toast.error(e?.message || "Failed"),
              });
            }}>{deletePkgMutation.isPending ? "Deleting..." : "Delete"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={ruleDialog} onOpenChange={setRuleDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editRule ? "Edit Rule" : "New Rule"}</DialogTitle></DialogHeader>
          <BoothRuleForm initial={editRule} onSave={saveRule} onCancel={() => setRuleDialog(false)} loading={createRule.isPending || updateRule.isPending} />
        </DialogContent>
      </Dialog>
      <Dialog open={!!deleteRule} onOpenChange={() => setDeleteRule(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Rule</DialogTitle></DialogHeader>
          <p className="text-muted-foreground">Delete <strong>{deleteRule?.ruleName}</strong>?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteRule(null)}>Cancel</Button>
            <Button variant="destructive" disabled={deleteRuleMutation.isPending} onClick={() => {
              deleteRuleMutation.mutate({ ruleId: deleteRule.ruleID }, {
                onSuccess: () => { toast.success("Deleted"); setDeleteRule(null); qc.invalidateQueries({ queryKey: ["pricing"] }); },
                onError: (e: any) => toast.error(e?.message || "Failed"),
              });
            }}>{deleteRuleMutation.isPending ? "Deleting..." : "Delete"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

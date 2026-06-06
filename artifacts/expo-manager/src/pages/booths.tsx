import {
  useGetBooths, getGetBoothsQueryKey,
  useCreateBooth, useUpdateBooth, useDeleteBooth,
  useGetExhibitions, getGetExhibitionsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type BoothForm = { boothNumber: string; hallID: string; exhibitionID: string; boothType: string; currentAreaSqM: string; status: string; };
const emptyForm: BoothForm = { boothNumber: "", hallID: "", exhibitionID: "none", boothType: "", currentAreaSqM: "", status: "Available" };

export default function Booths() {
  const [filterExhibitionId, setFilterExhibitionId] = useState<number | undefined>();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<BoothForm>(emptyForm);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const boothParams = filterExhibitionId ? { exhibitionId: filterExhibitionId } : {};
  const { data, isLoading } = useGetBooths(boothParams, { query: { queryKey: getGetBoothsQueryKey(boothParams) } });
  const { data: exhibitionsData } = useGetExhibitions({}, { query: { queryKey: getGetExhibitionsQueryKey({}) } });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetBoothsQueryKey() });

  const createMutation = useCreateBooth({ mutation: { onSuccess: () => { toast({ title: "تم إضافة الجناح بنجاح" }); invalidate(); setOpen(false); } } });
  const updateMutation = useUpdateBooth({ mutation: { onSuccess: () => { toast({ title: "تم تحديث الجناح بنجاح" }); invalidate(); setOpen(false); } } });
  const deleteMutation = useDeleteBooth({ mutation: { onSuccess: () => { toast({ title: "تم حذف الجناح" }); invalidate(); setDeleteId(null); } } });

  const openCreate = () => { setForm(emptyForm); setEditId(null); setOpen(true); };
  const openEdit = (b: any) => {
    setForm({ boothNumber: b.boothNumber || "", hallID: String(b.hallID ?? ""), exhibitionID: String(b.exhibitionID ?? "none"), boothType: b.boothType || "", currentAreaSqM: String(b.currentAreaSqM ?? ""), status: b.status || "Available" });
    setEditId(b.boothID!); setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      updateMutation.mutate({ boothId: editId, data: { boothNumber: form.boothNumber || undefined, boothType: form.boothType || undefined, currentAreaSqM: form.currentAreaSqM ? Number(form.currentAreaSqM) : undefined, status: form.status || undefined } });
    } else {
      createMutation.mutate({ data: { hallID: Number(form.hallID), boothNumber: form.boothNumber, exhibitionID: (form.exhibitionID && form.exhibitionID !== "none") ? Number(form.exhibitionID) : undefined, boothType: form.boothType || undefined, currentAreaSqM: form.currentAreaSqM ? Number(form.currentAreaSqM) : undefined, status: form.status || undefined } });
    }
  };

  const f = (k: keyof BoothForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value }));

  const getStatusBadge = (s?: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      Available: { label: "متاح", cls: "bg-emerald-100 text-emerald-800" },
      Reserved: { label: "محجوز", cls: "bg-amber-100 text-amber-800" },
      Occupied: { label: "مشغول", cls: "bg-blue-100 text-blue-800" },
      Maintenance: { label: "صيانة", cls: "bg-gray-100 text-gray-800" },
    };
    const item = map[s ?? "Available"] ?? { label: s || "متاح", cls: "bg-emerald-100 text-emerald-800" };
    return <Badge className={`${item.cls} hover:${item.cls}`}>{item.label}</Badge>;
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">الأجنحة</h1>
          <p className="text-muted-foreground text-sm">إدارة أجنحة المعارض ومساحاتها</p>
        </div>
        <Button onClick={openCreate} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" /> إضافة جناح
        </Button>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <Select
          value={filterExhibitionId ? String(filterExhibitionId) : "all"}
          onValueChange={v => setFilterExhibitionId(v === "all" ? undefined : Number(v))}
        >
          <SelectTrigger className="min-w-[220px]"><SelectValue placeholder="تصفية حسب المعرض" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع المعارض</SelectItem>
            {exhibitionsData?.items?.map(e => <SelectItem key={e.exhibitionID} value={String(e.exhibitionID)}>{e.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead className="text-right font-semibold">رقم الجناح</TableHead>
              <TableHead className="text-right font-semibold">القاعة</TableHead>
              <TableHead className="text-right font-semibold">المعرض</TableHead>
              <TableHead className="text-right font-semibold">النوع</TableHead>
              <TableHead className="text-right font-semibold">المساحة (م²)</TableHead>
              <TableHead className="text-right font-semibold">الحالة</TableHead>
              <TableHead className="text-right font-semibold">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? [1,2,3,4,5].map(i => (
              <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-10 w-full" /></TableCell></TableRow>
            )) : data?.items?.length ? data.items.map((booth) => (
              <TableRow key={booth.boothID} className="hover:bg-secondary/20">
                <TableCell className="font-medium text-indigo-600">{booth.boothNumber}</TableCell>
                <TableCell>{booth.hallName || "-"}</TableCell>
                <TableCell>{booth.exhibitionName || "-"}</TableCell>
                <TableCell>{booth.boothType || "-"}</TableCell>
                <TableCell dir="ltr" className="text-right">{booth.currentAreaSqM ?? "-"}</TableCell>
                <TableCell>{getStatusBadge(booth.status)}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-indigo-600 hover:bg-indigo-50" onClick={() => openEdit(booth)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-red-50" onClick={() => setDeleteId(booth.boothID!)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow><TableCell colSpan={7} className="h-32 text-center text-muted-foreground">لا توجد أجنحة مطابقة</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>{editId ? "تعديل الجناح" : "إضافة جناح جديد"}</DialogTitle>
            <DialogDescription>أدخل بيانات الجناح أدناه</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>رقم الجناح <span className="text-destructive">*</span></Label>
                <Input value={form.boothNumber} onChange={f("boothNumber")} placeholder="A-101" required />
              </div>
              <div className="space-y-1">
                <Label>رقم القاعة (hallID){!editId && <span className="text-destructive"> *</span>}</Label>
                <Input type="number" value={form.hallID} onChange={f("hallID")} placeholder="1" required={!editId} disabled={!!editId} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>المعرض</Label>
                <Select value={form.exhibitionID} onValueChange={v => setForm(p => ({ ...p, exhibitionID: v }))}>
                  <SelectTrigger><SelectValue placeholder="اختر المعرض (اختياري)" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">بدون معرض</SelectItem>
                    {exhibitionsData?.items?.map(e => <SelectItem key={e.exhibitionID} value={String(e.exhibitionID)}>{e.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>نوع الجناح</Label>
                <Input value={form.boothType} onChange={f("boothType")} placeholder="standard / premium" dir="ltr" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>المساحة (م²)</Label>
                <Input type="number" step="0.1" value={form.currentAreaSqM} onChange={f("currentAreaSqM")} placeholder="25" />
              </div>
              <div className="space-y-1">
                <Label>الحالة</Label>
                <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Available">متاح</SelectItem>
                    <SelectItem value="Reserved">محجوز</SelectItem>
                    <SelectItem value="Occupied">مشغول</SelectItem>
                    <SelectItem value="Maintenance">صيانة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={isPending} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                {isPending ? "جارٍ الحفظ..." : editId ? "حفظ التغييرات" : "إضافة الجناح"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
            <AlertDialogDescription>سيتم حذف الجناح نهائياً ولا يمكن التراجع.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => deleteMutation.mutate({ boothId: deleteId! })} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? "جارٍ الحذف..." : "تأكيد الحذف"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

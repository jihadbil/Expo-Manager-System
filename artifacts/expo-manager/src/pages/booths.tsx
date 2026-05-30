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
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type BoothForm = { number: string; exhibitionId: string; width: string; height: string; price: string; status: string; amenities: string; description: string; };
const emptyForm: BoothForm = { number: "", exhibitionId: "", width: "", height: "", price: "", status: "0", amenities: "", description: "" };

export default function Booths() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<BoothForm>(emptyForm);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useGetBooths({ search }, { query: { queryKey: getGetBoothsQueryKey({ search }) } });
  const { data: exhibitionsData } = useGetExhibitions({}, { query: { queryKey: getGetExhibitionsQueryKey({}) } });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetBoothsQueryKey() });

  const createMutation = useCreateBooth({ mutation: { onSuccess: () => { toast({ title: "تم إضافة الجناح بنجاح" }); invalidate(); setOpen(false); } } });
  const updateMutation = useUpdateBooth({ mutation: { onSuccess: () => { toast({ title: "تم تحديث الجناح بنجاح" }); invalidate(); setOpen(false); } } });
  const deleteMutation = useDeleteBooth({ mutation: { onSuccess: () => { toast({ title: "تم حذف الجناح" }); invalidate(); setDeleteId(null); } } });

  const openCreate = () => { setForm(emptyForm); setEditId(null); setOpen(true); };
  const openEdit = (b: any) => {
    setForm({ number: b.number || "", exhibitionId: String(b.exhibitionId ?? ""), width: String(b.width ?? ""), height: String(b.height ?? ""), price: String(b.price ?? ""), status: String(b.status ?? 0), amenities: b.amenities || "", description: b.description || "" });
    setEditId(b.id!); setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { number: form.number, exhibitionId: Number(form.exhibitionId), width: Number(form.width), height: Number(form.height), price: Number(form.price), status: Number(form.status), amenities: form.amenities || undefined, description: form.description || undefined };
    if (editId) updateMutation.mutate({ id: editId, data: payload });
    else createMutation.mutate({ data: payload });
  };

  const f = (k: keyof BoothForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value }));

  const getStatusBadge = (s?: number) => {
    const map: Record<number, { label: string; cls: string }> = { 0: { label: "متاح", cls: "bg-emerald-100 text-emerald-800" }, 1: { label: "محجوز", cls: "bg-amber-100 text-amber-800" }, 2: { label: "مشغول", cls: "bg-blue-100 text-blue-800" }, 3: { label: "صيانة", cls: "bg-gray-100 text-gray-800" } };
    const item = map[s ?? 0];
    return <Badge className={`${item?.cls} hover:${item?.cls}`}>{item?.label}</Badge>;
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
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="ابحث برقم الجناح..." value={search} onChange={e => setSearch(e.target.value)} className="pl-3 pr-9" />
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead className="text-right font-semibold">رقم الجناح</TableHead>
              <TableHead className="text-right font-semibold">المعرض</TableHead>
              <TableHead className="text-right font-semibold">القاعة</TableHead>
              <TableHead className="text-right font-semibold">المساحة</TableHead>
              <TableHead className="text-right font-semibold">السعر</TableHead>
              <TableHead className="text-right font-semibold">الحالة</TableHead>
              <TableHead className="text-right font-semibold">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? [1,2,3,4,5].map(i => (
              <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-10 w-full" /></TableCell></TableRow>
            )) : data?.data?.length ? data.data.map((booth) => (
              <TableRow key={booth.id} className="hover:bg-secondary/20">
                <TableCell className="font-medium text-indigo-600">{booth.number}</TableCell>
                <TableCell>{booth.exhibitionName}</TableCell>
                <TableCell>{booth.hallName || "-"}</TableCell>
                <TableCell dir="ltr" className="text-right">{booth.area} m²</TableCell>
                <TableCell>{booth.price?.toLocaleString()} ر.س</TableCell>
                <TableCell>{getStatusBadge(booth.status)}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-indigo-600 hover:bg-indigo-50" onClick={() => openEdit(booth)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-red-50" onClick={() => setDeleteId(booth.id!)}><Trash2 className="h-4 w-4" /></Button>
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
                <Input value={form.number} onChange={f("number")} placeholder="مثال: A-101" required />
              </div>
              <div className="space-y-1">
                <Label>المعرض <span className="text-destructive">*</span></Label>
                <Select value={form.exhibitionId} onValueChange={v => setForm(p => ({ ...p, exhibitionId: v }))}>
                  <SelectTrigger><SelectValue placeholder="اختر المعرض" /></SelectTrigger>
                  <SelectContent>
                    {exhibitionsData?.data?.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.nameAr || e.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <Label>العرض (م) <span className="text-destructive">*</span></Label>
                <Input type="number" step="0.1" value={form.width} onChange={f("width")} placeholder="5" required />
              </div>
              <div className="space-y-1">
                <Label>الطول (م) <span className="text-destructive">*</span></Label>
                <Input type="number" step="0.1" value={form.height} onChange={f("height")} placeholder="5" required />
              </div>
              <div className="space-y-1">
                <Label>السعر (ر.س) <span className="text-destructive">*</span></Label>
                <Input type="number" value={form.price} onChange={f("price")} placeholder="5000" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>الحالة</Label>
                <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">متاح</SelectItem>
                    <SelectItem value="1">محجوز</SelectItem>
                    <SelectItem value="2">مشغول</SelectItem>
                    <SelectItem value="3">صيانة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>المرافق</Label>
                <Input value={form.amenities} onChange={f("amenities")} placeholder="كهرباء، إنترنت، ماء" />
              </div>
            </div>
            <div className="space-y-1">
              <Label>الوصف</Label>
              <Input value={form.description} onChange={f("description")} placeholder="وصف الجناح" />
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
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => deleteMutation.mutate({ id: deleteId! })} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? "جارٍ الحذف..." : "تأكيد الحذف"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

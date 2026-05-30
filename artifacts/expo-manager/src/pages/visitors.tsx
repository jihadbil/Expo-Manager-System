import {
  useGetVisitors, getGetVisitorsQueryKey,
  useCreateVisitor, useUpdateVisitor, useDeleteVisitor,
  useGetExhibitions, getGetExhibitionsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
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

type VisitorForm = { fullName: string; email: string; phone: string; nationality: string; company: string; jobTitle: string; exhibitionId: string; };
const emptyForm: VisitorForm = { fullName: "", email: "", phone: "", nationality: "", company: "", jobTitle: "", exhibitionId: "" };

export default function Visitors() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<VisitorForm>(emptyForm);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useGetVisitors({ search }, { query: { queryKey: getGetVisitorsQueryKey({ search }) } });
  const { data: exhibitionsData } = useGetExhibitions({}, { query: { queryKey: getGetExhibitionsQueryKey({}) } });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetVisitorsQueryKey() });

  const createMutation = useCreateVisitor({ mutation: { onSuccess: () => { toast({ title: "تم تسجيل الزائر بنجاح" }); invalidate(); setOpen(false); } } });
  const updateMutation = useUpdateVisitor({ mutation: { onSuccess: () => { toast({ title: "تم تحديث بيانات الزائر" }); invalidate(); setOpen(false); } } });
  const deleteMutation = useDeleteVisitor({ mutation: { onSuccess: () => { toast({ title: "تم حذف الزائر" }); invalidate(); setDeleteId(null); } } });

  const openCreate = () => { setForm(emptyForm); setEditId(null); setOpen(true); };
  const openEdit = (v: any) => {
    setForm({ fullName: v.fullName || "", email: v.email || "", phone: v.phone || "", nationality: v.nationality || "", company: v.company || "", jobTitle: v.jobTitle || "", exhibitionId: String(v.exhibitionId ?? "") });
    setEditId(v.id!); setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { fullName: form.fullName, email: form.email, phone: form.phone || undefined, nationality: form.nationality || undefined, company: form.company || undefined, jobTitle: form.jobTitle || undefined, exhibitionId: form.exhibitionId ? Number(form.exhibitionId) : undefined };
    if (editId) updateMutation.mutate({ id: editId, data: payload });
    else createMutation.mutate({ data: payload });
  };

  const f = (k: keyof VisitorForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value }));
  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">الزوار</h1>
          <p className="text-muted-foreground text-sm">إدارة تسجيل الزوار والحضور</p>
        </div>
        <Button onClick={openCreate} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" /> تسجيل زائر جديد
        </Button>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="ابحث بالاسم أو البريد..." value={search} onChange={e => setSearch(e.target.value)} className="pl-3 pr-9" />
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead className="text-right font-semibold">الاسم</TableHead>
              <TableHead className="text-right font-semibold">البريد الإلكتروني</TableHead>
              <TableHead className="text-right font-semibold">رقم الجوال</TableHead>
              <TableHead className="text-right font-semibold">الشركة</TableHead>
              <TableHead className="text-right font-semibold">تاريخ التسجيل</TableHead>
              <TableHead className="text-right font-semibold">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? [1,2,3,4,5].map(i => (
              <TableRow key={i}><TableCell colSpan={6}><Skeleton className="h-10 w-full" /></TableCell></TableRow>
            )) : data?.data?.length ? data.data.map((v) => (
              <TableRow key={v.id} className="hover:bg-secondary/20">
                <TableCell className="font-medium">{v.fullName}</TableCell>
                <TableCell dir="ltr" className="text-right">{v.email}</TableCell>
                <TableCell dir="ltr" className="text-right">{v.phone || "-"}</TableCell>
                <TableCell>{v.company || "-"}</TableCell>
                <TableCell>{new Date(v.registrationDate!).toLocaleDateString('ar-SA')}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-indigo-600 hover:bg-indigo-50" onClick={() => openEdit(v)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-red-50" onClick={() => setDeleteId(v.id!)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow><TableCell colSpan={6} className="h-32 text-center text-muted-foreground">لا يوجد زوار مسجلون</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>{editId ? "تعديل بيانات الزائر" : "تسجيل زائر جديد"}</DialogTitle>
            <DialogDescription>أدخل بيانات الزائر أدناه</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>الاسم الكامل <span className="text-destructive">*</span></Label>
                <Input value={form.fullName} onChange={f("fullName")} placeholder="الاسم الكامل" required />
              </div>
              <div className="space-y-1">
                <Label>البريد الإلكتروني <span className="text-destructive">*</span></Label>
                <Input type="email" value={form.email} onChange={f("email")} placeholder="email@example.com" dir="ltr" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>رقم الجوال</Label>
                <Input value={form.phone} onChange={f("phone")} placeholder="+966 5X XXX XXXX" dir="ltr" />
              </div>
              <div className="space-y-1">
                <Label>الجنسية</Label>
                <Input value={form.nationality} onChange={f("nationality")} placeholder="سعودي" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>الشركة / الجهة</Label>
                <Input value={form.company} onChange={f("company")} placeholder="اسم الشركة" />
              </div>
              <div className="space-y-1">
                <Label>المسمى الوظيفي</Label>
                <Input value={form.jobTitle} onChange={f("jobTitle")} placeholder="مدير تسويق" />
              </div>
            </div>
            <div className="space-y-1">
              <Label>المعرض</Label>
              <Select value={form.exhibitionId} onValueChange={v => setForm(p => ({ ...p, exhibitionId: v }))}>
                <SelectTrigger><SelectValue placeholder="اختر المعرض" /></SelectTrigger>
                <SelectContent>
                  {exhibitionsData?.data?.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.nameAr || e.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={isPending} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                {isPending ? "جارٍ الحفظ..." : editId ? "حفظ التغييرات" : "تسجيل الزائر"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
            <AlertDialogDescription>سيتم حذف بيانات الزائر نهائياً.</AlertDialogDescription>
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

import {
  useGetExhibitions, getGetExhibitionsQueryKey,
  useCreateExhibition, useUpdateExhibition, useDeleteExhibition,
  useGetVenues, getGetVenuesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, MapPin, Calendar, Box, Users, Store, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type ExhibitionForm = {
  name: string; nameAr: string; startDate: string; endDate: string;
  status: string; venueId: string; description: string;
};
const emptyForm: ExhibitionForm = { name: "", nameAr: "", startDate: "", endDate: "", status: "0", venueId: "", description: "" };

export default function Exhibitions() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<ExhibitionForm>(emptyForm);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const { data, isLoading } = useGetExhibitions({ search }, { query: { queryKey: getGetExhibitionsQueryKey({ search }) } });
  const { data: venuesData } = useGetVenues({}, { query: { queryKey: getGetVenuesQueryKey({}) } });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetExhibitionsQueryKey() });

  const createMutation = useCreateExhibition({ mutation: { onSuccess: () => { toast({ title: "تم إنشاء المعرض بنجاح" }); invalidate(); setOpen(false); } } });
  const updateMutation = useUpdateExhibition({ mutation: { onSuccess: () => { toast({ title: "تم تحديث المعرض بنجاح" }); invalidate(); setOpen(false); } } });
  const deleteMutation = useDeleteExhibition({ mutation: { onSuccess: () => { toast({ title: "تم حذف المعرض" }); invalidate(); setDeleteId(null); } } });

  const openCreate = () => { setForm(emptyForm); setEditId(null); setOpen(true); };
  const openEdit = (exh: any) => {
    setForm({
      name: exh.name || "", nameAr: exh.nameAr || "",
      startDate: exh.startDate?.slice(0, 16) || "", endDate: exh.endDate?.slice(0, 16) || "",
      status: String(exh.status ?? 0), venueId: String(exh.venueId ?? ""), description: exh.description || "",
    });
    setEditId(exh.id!); setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name, nameAr: form.nameAr || undefined,
      startDate: form.startDate, endDate: form.endDate,
      status: Number(form.status),
      venueId: form.venueId ? Number(form.venueId) : undefined,
      description: form.description || undefined,
    };
    if (editId) updateMutation.mutate({ id: editId, data: payload });
    else createMutation.mutate({ data: payload });
  };

  const f = (k: keyof ExhibitionForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(p => ({ ...p, [k]: e.target.value }));

  const getStatusBadge = (status?: number) => {
    const map: Record<number, { label: string; cls: string }> = {
      0: { label: "مسودة", cls: "bg-gray-100 text-gray-800" },
      1: { label: "نشط", cls: "bg-emerald-100 text-emerald-800" },
      2: { label: "مكتمل", cls: "bg-blue-100 text-blue-800" },
      3: { label: "ملغي", cls: "bg-red-100 text-red-800" },
    };
    const s = map[status ?? 0];
    return <Badge variant="outline" className={s?.cls}>{s?.label}</Badge>;
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">المعارض</h1>
          <p className="text-muted-foreground text-sm">إدارة وتتبع جميع المعارض</p>
        </div>
        <Button onClick={openCreate} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" /> معرض جديد
        </Button>
      </div>

      <div className="flex gap-4">
        <Input placeholder="ابحث عن معرض..." value={search} onChange={e => setSearch(e.target.value)} className="max-w-md" />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      ) : data?.data?.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.data.map((exh) => (
            <Card key={exh.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <div className="h-2 bg-gradient-to-r from-indigo-500 to-purple-500" />
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{exh.nameAr || exh.name}</CardTitle>
                  {getStatusBadge(exh.status)}
                </div>
                <CardDescription className="flex items-center gap-1 mt-1 text-xs">
                  <MapPin className="w-3 h-3" /> {exh.venueName || "موقع غير محدد"}
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm space-y-3">
                <div className="flex items-center gap-2 text-muted-foreground bg-secondary/50 p-2 rounded-md">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  <span>{new Date(exh.startDate!).toLocaleDateString('ar-SA')} - {new Date(exh.endDate!).toLocaleDateString('ar-SA')}</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <div className="flex flex-col items-center p-2 bg-secondary/30 rounded flex-1 ml-1">
                    <Box className="w-4 h-4 text-gray-500 mb-1" />
                    <span className="font-semibold">{exh.totalBooths || 0}</span>
                    <span className="text-[10px] text-muted-foreground">جناح</span>
                  </div>
                  <div className="flex flex-col items-center p-2 bg-secondary/30 rounded flex-1 mr-1">
                    <Users className="w-4 h-4 text-gray-500 mb-1" />
                    <span className="font-semibold text-emerald-600">{exh.availableBooths || 0}</span>
                    <span className="text-[10px] text-muted-foreground">متاح</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-0 border-t border-border mt-2 flex gap-2 p-4">
                <Button variant="outline" size="sm" className="flex-1 text-indigo-600 border-indigo-200 hover:bg-indigo-50" onClick={() => navigate(`/exhibitions/${exh.id}`)}>
                  التفاصيل
                </Button>
                <Button variant="ghost" size="sm" className="text-indigo-600 hover:bg-indigo-50 px-3" onClick={() => openEdit(exh)}>
                  <Pencil className="w-3 h-3" />
                </Button>
                <Button variant="ghost" size="sm" className="text-destructive hover:bg-red-50 px-3" onClick={() => setDeleteId(exh.id!)}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center p-12 bg-white rounded-xl border border-border">
          <Store className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium">لا توجد معارض</h3>
          <p className="text-sm text-muted-foreground mt-1">ابدأ بإضافة معرض جديد.</p>
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>{editId ? "تعديل المعرض" : "إضافة معرض جديد"}</DialogTitle>
            <DialogDescription>أدخل بيانات المعرض أدناه</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>اسم المعرض <span className="text-destructive">*</span></Label>
                <Input value={form.name} onChange={f("name")} placeholder="اسم المعرض بالإنجليزية" required />
              </div>
              <div className="space-y-1">
                <Label>الاسم بالعربية</Label>
                <Input value={form.nameAr} onChange={f("nameAr")} placeholder="اسم المعرض بالعربية" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>تاريخ البداية <span className="text-destructive">*</span></Label>
                <Input type="datetime-local" value={form.startDate} onChange={f("startDate")} required />
              </div>
              <div className="space-y-1">
                <Label>تاريخ النهاية <span className="text-destructive">*</span></Label>
                <Input type="datetime-local" value={form.endDate} onChange={f("endDate")} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>الحالة</Label>
                <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">مسودة</SelectItem>
                    <SelectItem value="1">نشط</SelectItem>
                    <SelectItem value="2">مكتمل</SelectItem>
                    <SelectItem value="3">ملغي</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>الموقع</Label>
                <Select value={form.venueId} onValueChange={v => setForm(p => ({ ...p, venueId: v }))}>
                  <SelectTrigger><SelectValue placeholder="اختر الموقع" /></SelectTrigger>
                  <SelectContent>
                    {venuesData?.data?.map(v => (
                      <SelectItem key={v.id} value={String(v.id)}>{v.nameAr || v.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label>الوصف</Label>
              <Input value={form.description} onChange={f("description")} placeholder="وصف المعرض" />
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={isPending} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                {isPending ? "جارٍ الحفظ..." : editId ? "حفظ التغييرات" : "إنشاء المعرض"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
            <AlertDialogDescription>سيتم حذف المعرض نهائياً ولا يمكن التراجع عن هذا الإجراء.</AlertDialogDescription>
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

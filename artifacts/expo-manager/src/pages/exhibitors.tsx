import {
  useGetExhibitors, getGetExhibitorsQueryKey,
  useCreateExhibitor, useUpdateExhibitor, useDeleteExhibitor,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Search, Building2, Mail, Phone, MapPin, Pencil, Trash2, Globe } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type ExhibitorForm = { companyName: string; companyNameAr: string; contactName: string; email: string; phone: string; website: string; industry: string; country: string; description: string; };
const emptyForm: ExhibitorForm = { companyName: "", companyNameAr: "", contactName: "", email: "", phone: "", website: "", industry: "", country: "", description: "" };

export default function Exhibitors() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<ExhibitorForm>(emptyForm);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const { data, isLoading } = useGetExhibitors({ search }, { query: { queryKey: getGetExhibitorsQueryKey({ search }) } });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetExhibitorsQueryKey() });

  const createMutation = useCreateExhibitor({ mutation: { onSuccess: () => { toast({ title: "تم إضافة العارض بنجاح" }); invalidate(); setOpen(false); } } });
  const updateMutation = useUpdateExhibitor({ mutation: { onSuccess: () => { toast({ title: "تم تحديث العارض بنجاح" }); invalidate(); setOpen(false); } } });
  const deleteMutation = useDeleteExhibitor({ mutation: { onSuccess: () => { toast({ title: "تم حذف العارض" }); invalidate(); setDeleteId(null); } } });

  const openCreate = () => { setForm(emptyForm); setEditId(null); setOpen(true); };
  const openEdit = (ex: any) => {
    setForm({ companyName: ex.companyName || "", companyNameAr: ex.companyNameAr || "", contactName: ex.contactName || "", email: ex.email || "", phone: ex.phone || "", website: ex.website || "", industry: ex.industry || "", country: ex.country || "", description: ex.description || "" });
    setEditId(ex.id!); setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, website: form.website || undefined, phone: form.phone || undefined, industry: form.industry || undefined, country: form.country || undefined, description: form.description || undefined, companyNameAr: form.companyNameAr || undefined };
    if (editId) updateMutation.mutate({ id: editId, data: payload });
    else createMutation.mutate({ data: payload });
  };

  const f = (k: keyof ExhibitorForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value }));
  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">العارضون</h1>
          <p className="text-muted-foreground text-sm">إدارة الشركات والجهات العارضة</p>
        </div>
        <Button onClick={openCreate} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" /> إضافة عارض
        </Button>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="ابحث عن شركة..." value={search} onChange={e => setSearch(e.target.value)} className="pl-3 pr-9" />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      ) : data?.data?.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.data.map((ex) => (
            <Card key={ex.id} className="hover:border-indigo-200 hover:shadow-md transition-all">
              <CardContent className="p-5">
                <div className="flex gap-4 items-start mb-3">
                  <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-500 flex-shrink-0">
                    {ex.logoUrl ? <img src={ex.logoUrl} alt={ex.companyNameAr || ex.companyName} className="w-full h-full object-contain rounded-lg" /> : <Building2 className="w-6 h-6" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg truncate">{ex.companyNameAr || ex.companyName}</h3>
                    <p className="text-sm text-muted-foreground truncate">{ex.industry || "غير محدد"}</p>
                  </div>
                </div>
                <div className="space-y-2 text-sm text-muted-foreground mb-3">
                  {ex.country && <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" /><span>{ex.country}</span></div>}
                  <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-gray-400 flex-shrink-0" /><span dir="ltr" className="truncate">{ex.email}</span></div>
                  {ex.phone && <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-gray-400 flex-shrink-0" /><span dir="ltr">{ex.phone}</span></div>}
                  {ex.website && <div className="flex items-center gap-2"><Globe className="w-4 h-4 text-gray-400 flex-shrink-0" /><span dir="ltr" className="truncate text-indigo-600">{ex.website}</span></div>}
                </div>
                <div className="border-t border-border pt-3 flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 text-indigo-600 border-indigo-200 hover:bg-indigo-50 text-xs" onClick={() => navigate(`/exhibitors/${ex.id}`)}>
                    التفاصيل
                  </Button>
                  <Button variant="ghost" size="sm" className="text-indigo-600 hover:bg-indigo-50 px-3" onClick={() => openEdit(ex)}>
                    <Pencil className="w-3 h-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-destructive hover:bg-red-50 px-3" onClick={() => setDeleteId(ex.id!)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center p-12 bg-white rounded-xl border border-border">
          <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium">لا يوجد عارضون</h3>
          <p className="text-sm text-muted-foreground mt-1">ابدأ بإضافة عارض جديد.</p>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>{editId ? "تعديل بيانات العارض" : "إضافة عارض جديد"}</DialogTitle>
            <DialogDescription>أدخل بيانات الشركة العارضة أدناه</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>اسم الشركة <span className="text-destructive">*</span></Label>
                <Input value={form.companyName} onChange={f("companyName")} placeholder="Company Name" required />
              </div>
              <div className="space-y-1">
                <Label>الاسم بالعربية</Label>
                <Input value={form.companyNameAr} onChange={f("companyNameAr")} placeholder="اسم الشركة" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>اسم المسؤول <span className="text-destructive">*</span></Label>
                <Input value={form.contactName} onChange={f("contactName")} placeholder="الاسم الكامل" required />
              </div>
              <div className="space-y-1">
                <Label>البريد الإلكتروني <span className="text-destructive">*</span></Label>
                <Input type="email" value={form.email} onChange={f("email")} placeholder="email@company.com" dir="ltr" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>رقم الجوال</Label>
                <Input value={form.phone} onChange={f("phone")} placeholder="+966 5X XXX XXXX" dir="ltr" />
              </div>
              <div className="space-y-1">
                <Label>الموقع الإلكتروني</Label>
                <Input value={form.website} onChange={f("website")} placeholder="https://company.com" dir="ltr" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>القطاع الصناعي</Label>
                <Input value={form.industry} onChange={f("industry")} placeholder="تقنية المعلومات" />
              </div>
              <div className="space-y-1">
                <Label>الدولة</Label>
                <Input value={form.country} onChange={f("country")} placeholder="المملكة العربية السعودية" />
              </div>
            </div>
            <div className="space-y-1">
              <Label>الوصف</Label>
              <Input value={form.description} onChange={f("description")} placeholder="نبذة عن الشركة" />
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={isPending} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                {isPending ? "جارٍ الحفظ..." : editId ? "حفظ التغييرات" : "إضافة العارض"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
            <AlertDialogDescription>سيتم حذف بيانات العارض نهائياً.</AlertDialogDescription>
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

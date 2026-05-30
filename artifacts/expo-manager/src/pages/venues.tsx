import {
  useGetVenues, getGetVenuesQueryKey,
  useCreateVenue, useUpdateVenue, useDeleteVenue,
  useGetVenueHalls, getGetVenueHallsQueryKey,
  useCreateHall,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Plus, Search, MapPin, Users, LayoutDashboard, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type VenueForm = { name: string; nameAr: string; address: string; city: string; country: string; capacity: string; phone: string; email: string; website: string; };
type HallForm = { name: string; nameAr: string; capacity: string; area: string; };
const emptyVenue: VenueForm = { name: "", nameAr: "", address: "", city: "", country: "", capacity: "", phone: "", email: "", website: "" };
const emptyHall: HallForm = { name: "", nameAr: "", capacity: "", area: "" };

function HallsSection({ venueId }: { venueId: number }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<HallForm>(emptyHall);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: halls } = useGetVenueHalls(venueId, { query: { queryKey: getGetVenueHallsQueryKey(venueId) } });
  const createHall = useCreateHall({ mutation: { onSuccess: () => { toast({ title: "تم إضافة القاعة" }); queryClient.invalidateQueries({ queryKey: getGetVenueHallsQueryKey(venueId) }); queryClient.invalidateQueries({ queryKey: getGetVenuesQueryKey() }); setOpen(false); setForm(emptyHall); } } });
  const f = (k: keyof HallForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <>
      <div className="space-y-2">
        <h4 className="text-sm font-semibold flex items-center gap-2 justify-between">
          <span className="flex items-center gap-2"><LayoutDashboard className="w-4 h-4 text-indigo-500" /> القاعات ({halls?.length || 0})</span>
          <Button variant="ghost" size="sm" className="h-7 text-xs text-indigo-600 hover:bg-indigo-50 px-2" onClick={() => setOpen(true)}>
            <Plus className="w-3 h-3 ml-1" /> إضافة قاعة
          </Button>
        </h4>
        <div className="flex flex-wrap gap-2">
          {halls?.length ? halls.map(h => (
            <Badge key={h.id} variant="secondary" className="font-normal border-indigo-100 bg-indigo-50 text-indigo-700">
              {h.nameAr || h.name}{h.capacity ? ` - ${h.capacity} شخص` : ""}
            </Badge>
          )) : <span className="text-xs text-muted-foreground">لا توجد قاعات مضافة</span>}
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إضافة قاعة جديدة</DialogTitle>
            <DialogDescription>أدخل بيانات القاعة</DialogDescription>
          </DialogHeader>
          <form onSubmit={e => { e.preventDefault(); createHall.mutate({ id: venueId, data: { name: form.name, nameAr: form.nameAr || undefined, capacity: form.capacity ? Number(form.capacity) : undefined, area: form.area ? Number(form.area) : undefined } }); }} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label>اسم القاعة <span className="text-destructive">*</span></Label><Input value={form.name} onChange={f("name")} placeholder="Hall A" required /></div>
              <div className="space-y-1"><Label>الاسم بالعربية</Label><Input value={form.nameAr} onChange={f("nameAr")} placeholder="قاعة أ" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label>السعة</Label><Input type="number" value={form.capacity} onChange={f("capacity")} placeholder="500" /></div>
              <div className="space-y-1"><Label>المساحة (م²)</Label><Input type="number" value={form.area} onChange={f("area")} placeholder="1000" /></div>
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={createHall.isPending} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                {createHall.isPending ? "جارٍ الإضافة..." : "إضافة القاعة"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function Venues() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<VenueForm>(emptyVenue);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const { data, isLoading } = useGetVenues({ search }, { query: { queryKey: getGetVenuesQueryKey({ search }) } });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetVenuesQueryKey() });

  const createMutation = useCreateVenue({ mutation: { onSuccess: () => { toast({ title: "تم إضافة الموقع بنجاح" }); invalidate(); setOpen(false); } } });
  const updateMutation = useUpdateVenue({ mutation: { onSuccess: () => { toast({ title: "تم تحديث الموقع بنجاح" }); invalidate(); setOpen(false); } } });
  const deleteMutation = useDeleteVenue({ mutation: { onSuccess: () => { toast({ title: "تم حذف الموقع" }); invalidate(); setDeleteId(null); } } });

  const openCreate = () => { setForm(emptyVenue); setEditId(null); setOpen(true); };
  const openEdit = (v: any) => {
    setForm({ name: v.name || "", nameAr: v.nameAr || "", address: v.address || "", city: v.city || "", country: v.country || "", capacity: String(v.capacity ?? ""), phone: v.phone || "", email: v.email || "", website: v.website || "" });
    setEditId(v.id!); setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { name: form.name, nameAr: form.nameAr || undefined, address: form.address || undefined, city: form.city || undefined, country: form.country || undefined, capacity: form.capacity ? Number(form.capacity) : undefined, phone: form.phone || undefined, email: form.email || undefined, website: form.website || undefined };
    if (editId) updateMutation.mutate({ id: editId, data: payload });
    else createMutation.mutate({ data: payload });
  };

  const f = (k: keyof VenueForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value }));
  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">المواقع والقاعات</h1>
          <p className="text-muted-foreground text-sm">إدارة مواقع المعارض وقاعاتها</p>
        </div>
        <Button onClick={openCreate} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" /> إضافة موقع جديد
        </Button>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="ابحث عن موقع..." value={search} onChange={e => setSearch(e.target.value)} className="pl-3 pr-9" />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      ) : data?.data?.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.data.map((venue) => (
            <Card key={venue.id} className="overflow-hidden hover:border-indigo-200 transition-colors">
              <CardHeader className="bg-secondary/30 pb-4">
                <CardTitle className="text-xl flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-indigo-500" />{venue.nameAr || venue.name}
                </CardTitle>
                {(venue.city || venue.country) && (
                  <CardDescription>{[venue.city, venue.country].filter(Boolean).join(", ")}</CardDescription>
                )}
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                {venue.capacity && (
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span className="flex items-center gap-2"><Users className="w-4 h-4" /> السعة الإجمالية:</span>
                    <span className="font-semibold text-foreground">{venue.capacity.toLocaleString()} شخص</span>
                  </div>
                )}
                <HallsSection venueId={venue.id!} />
                <div className="border-t border-border pt-3 flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 text-indigo-600 border-indigo-200 hover:bg-indigo-50 text-xs" onClick={() => navigate(`/venues/${venue.id}`)}>
                    التفاصيل
                  </Button>
                  <Button variant="ghost" size="sm" className="text-indigo-600 hover:bg-indigo-50 px-3" onClick={() => openEdit(venue)}>
                    <Pencil className="w-3 h-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-destructive hover:bg-red-50 px-3" onClick={() => setDeleteId(venue.id!)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center p-12 bg-white rounded-xl border border-border">
          <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium">لا توجد مواقع</h3>
          <p className="text-sm text-muted-foreground mt-1">ابدأ بإضافة موقع جديد.</p>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>{editId ? "تعديل بيانات الموقع" : "إضافة موقع جديد"}</DialogTitle>
            <DialogDescription>أدخل بيانات الموقع أدناه</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label>اسم الموقع <span className="text-destructive">*</span></Label><Input value={form.name} onChange={f("name")} placeholder="Venue Name" required /></div>
              <div className="space-y-1"><Label>الاسم بالعربية</Label><Input value={form.nameAr} onChange={f("nameAr")} placeholder="اسم الموقع" /></div>
            </div>
            <div className="space-y-1"><Label>العنوان</Label><Input value={form.address} onChange={f("address")} placeholder="العنوان التفصيلي" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label>المدينة</Label><Input value={form.city} onChange={f("city")} placeholder="الرياض" /></div>
              <div className="space-y-1"><Label>الدولة</Label><Input value={form.country} onChange={f("country")} placeholder="المملكة العربية السعودية" /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1"><Label>الطاقة الاستيعابية</Label><Input type="number" value={form.capacity} onChange={f("capacity")} placeholder="5000" /></div>
              <div className="space-y-1"><Label>الهاتف</Label><Input value={form.phone} onChange={f("phone")} placeholder="+966 11 XXX" dir="ltr" /></div>
              <div className="space-y-1"><Label>البريد الإلكتروني</Label><Input type="email" value={form.email} onChange={f("email")} placeholder="venue@email.com" dir="ltr" /></div>
            </div>
            <div className="space-y-1"><Label>الموقع الإلكتروني</Label><Input value={form.website} onChange={f("website")} placeholder="https://venue.com" dir="ltr" /></div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={isPending} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                {isPending ? "جارٍ الحفظ..." : editId ? "حفظ التغييرات" : "إضافة الموقع"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
            <AlertDialogDescription>سيتم حذف الموقع وجميع قاعاته نهائياً.</AlertDialogDescription>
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

import {
  useGetEvents, getGetEventsQueryKey,
  useCreateEvent, useUpdateEvent, useDeleteEvent,
  useGetExhibitions, getGetExhibitionsQueryKey,
  useGetVenues, getGetVenuesQueryKey,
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

type EventForm = { title: string; titleAr: string; exhibitionId: string; venueId: string; startTime: string; endTime: string; type: string; capacity: string; speaker: string; description: string; };
const emptyForm: EventForm = { title: "", titleAr: "", exhibitionId: "", venueId: "", startTime: "", endTime: "", type: "conference", capacity: "", speaker: "", description: "" };

const typeMap: Record<string, { label: string; cls: string }> = {
  conference: { label: "مؤتمر", cls: "bg-purple-100 text-purple-800" },
  workshop: { label: "ورشة عمل", cls: "bg-amber-100 text-amber-800" },
  seminar: { label: "ندوة", cls: "bg-blue-100 text-blue-800" },
  networking: { label: "تواصل", cls: "bg-emerald-100 text-emerald-800" },
};

export default function Events() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useGetEvents({ search }, { query: { queryKey: getGetEventsQueryKey({ search }) } });
  const { data: exhibitionsData } = useGetExhibitions({}, { query: { queryKey: getGetExhibitionsQueryKey({}) } });
  const { data: venuesData } = useGetVenues({}, { query: { queryKey: getGetVenuesQueryKey({}) } });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetEventsQueryKey() });

  const createMutation = useCreateEvent({ mutation: { onSuccess: () => { toast({ title: "تم إضافة الفعالية بنجاح" }); invalidate(); setOpen(false); } } });
  const updateMutation = useUpdateEvent({ mutation: { onSuccess: () => { toast({ title: "تم تحديث الفعالية بنجاح" }); invalidate(); setOpen(false); } } });
  const deleteMutation = useDeleteEvent({ mutation: { onSuccess: () => { toast({ title: "تم حذف الفعالية" }); invalidate(); setDeleteId(null); } } });

  const openCreate = () => { setForm(emptyForm); setEditId(null); setOpen(true); };
  const openEdit = (ev: any) => {
    setForm({ title: ev.title || "", titleAr: ev.titleAr || "", exhibitionId: String(ev.exhibitionId ?? ""), venueId: String(ev.venueId ?? ""), startTime: ev.startTime?.slice(0, 16) || "", endTime: ev.endTime?.slice(0, 16) || "", type: ev.type || "conference", capacity: String(ev.capacity ?? ""), speaker: ev.speaker || "", description: ev.description || "" });
    setEditId(ev.id!); setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { title: form.title, titleAr: form.titleAr || undefined, exhibitionId: form.exhibitionId ? Number(form.exhibitionId) : undefined, venueId: form.venueId ? Number(form.venueId) : undefined, startTime: form.startTime, endTime: form.endTime, type: form.type, capacity: form.capacity ? Number(form.capacity) : undefined, speaker: form.speaker || undefined, description: form.description || undefined };
    if (editId) updateMutation.mutate({ id: editId, data: payload });
    else createMutation.mutate({ data: payload });
  };

  const f = (k: keyof EventForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value }));
  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">الفعاليات الجانبية</h1>
          <p className="text-muted-foreground text-sm">إدارة المؤتمرات وورش العمل المصاحبة للمعارض</p>
        </div>
        <Button onClick={openCreate} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" /> إضافة فعالية
        </Button>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="ابحث عن فعالية..." value={search} onChange={e => setSearch(e.target.value)} className="pl-3 pr-9" />
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead className="text-right font-semibold">عنوان الفعالية</TableHead>
              <TableHead className="text-right font-semibold">النوع</TableHead>
              <TableHead className="text-right font-semibold">المعرض</TableHead>
              <TableHead className="text-right font-semibold">الموقع</TableHead>
              <TableHead className="text-right font-semibold">الوقت</TableHead>
              <TableHead className="text-right font-semibold">المتحدث</TableHead>
              <TableHead className="text-right font-semibold">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? [1,2,3,4,5].map(i => (
              <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-10 w-full" /></TableCell></TableRow>
            )) : data?.data?.length ? data.data.map((ev) => {
              const t = typeMap[ev.type ?? ""] ?? { label: ev.type, cls: "bg-gray-100 text-gray-800" };
              return (
                <TableRow key={ev.id} className="hover:bg-secondary/20">
                  <TableCell className="font-medium">{ev.titleAr || ev.title}</TableCell>
                  <TableCell><Badge className={`${t.cls} hover:${t.cls}`}>{t.label}</Badge></TableCell>
                  <TableCell>{ev.exhibitionName}</TableCell>
                  <TableCell>{[ev.venueName, ev.hallName].filter(Boolean).join(" - ") || "-"}</TableCell>
                  <TableCell dir="ltr" className="text-right text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(ev.startTime!).toLocaleString('ar-SA', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </TableCell>
                  <TableCell>{ev.speaker || "-"}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-indigo-600 hover:bg-indigo-50" onClick={() => openEdit(ev)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-red-50" onClick={() => setDeleteId(ev.id!)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            }) : (
              <TableRow><TableCell colSpan={7} className="h-32 text-center text-muted-foreground">لا توجد فعاليات</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>{editId ? "تعديل الفعالية" : "إضافة فعالية جديدة"}</DialogTitle>
            <DialogDescription>أدخل تفاصيل الفعالية أدناه</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>عنوان الفعالية <span className="text-destructive">*</span></Label>
                <Input value={form.title} onChange={f("title")} placeholder="Event Title" required />
              </div>
              <div className="space-y-1">
                <Label>العنوان بالعربية</Label>
                <Input value={form.titleAr} onChange={f("titleAr")} placeholder="عنوان الفعالية" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>النوع <span className="text-destructive">*</span></Label>
                <Select value={form.type} onValueChange={v => setForm(p => ({ ...p, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="conference">مؤتمر</SelectItem>
                    <SelectItem value="workshop">ورشة عمل</SelectItem>
                    <SelectItem value="seminar">ندوة</SelectItem>
                    <SelectItem value="networking">تواصل</SelectItem>
                  </SelectContent>
                </Select>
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
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>وقت البداية <span className="text-destructive">*</span></Label>
                <Input type="datetime-local" value={form.startTime} onChange={f("startTime")} required />
              </div>
              <div className="space-y-1">
                <Label>وقت النهاية <span className="text-destructive">*</span></Label>
                <Input type="datetime-local" value={form.endTime} onChange={f("endTime")} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>الموقع</Label>
                <Select value={form.venueId} onValueChange={v => setForm(p => ({ ...p, venueId: v }))}>
                  <SelectTrigger><SelectValue placeholder="اختر الموقع" /></SelectTrigger>
                  <SelectContent>
                    {venuesData?.data?.map(v => <SelectItem key={v.id} value={String(v.id)}>{v.nameAr || v.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>الطاقة الاستيعابية</Label>
                <Input type="number" value={form.capacity} onChange={f("capacity")} placeholder="200" />
              </div>
            </div>
            <div className="space-y-1">
              <Label>المتحدث / المحاضر</Label>
              <Input value={form.speaker} onChange={f("speaker")} placeholder="اسم المتحدث" />
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={isPending} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                {isPending ? "جارٍ الحفظ..." : editId ? "حفظ التغييرات" : "إضافة الفعالية"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
            <AlertDialogDescription>سيتم حذف الفعالية نهائياً.</AlertDialogDescription>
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

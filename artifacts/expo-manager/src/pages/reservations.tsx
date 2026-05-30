import {
  useGetReservations, getGetReservationsQueryKey,
  useCreateReservation, useDeleteReservation,
  useConfirmReservation, useCancelReservation,
  useGetExhibitions, getGetExhibitionsQueryKey,
  useGetExhibitors, getGetExhibitorsQueryKey,
  useGetAvailableBooths, getGetAvailableBoothsQueryKey,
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
import { Plus, Search, CheckCircle, XCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type ReservationForm = { exhibitionId: string; exhibitorId: string; boothId: string; notes: string; reservationDate: string; };
const emptyForm: ReservationForm = { exhibitionId: "", exhibitorId: "", boothId: "", notes: "", reservationDate: new Date().toISOString().slice(0, 16) };

export default function Reservations() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<ReservationForm>(emptyForm);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useGetReservations({ search }, { query: { queryKey: getGetReservationsQueryKey({ search }) } });
  const { data: exhibitionsData } = useGetExhibitions({}, { query: { queryKey: getGetExhibitionsQueryKey({}) } });
  const { data: exhibitorsData } = useGetExhibitors({}, { query: { queryKey: getGetExhibitorsQueryKey({}) } });
  const { data: boothsData } = useGetAvailableBooths(
    form.exhibitionId ? { exhibitionId: Number(form.exhibitionId) } : {},
    { query: { queryKey: getGetAvailableBoothsQueryKey(form.exhibitionId ? { exhibitionId: Number(form.exhibitionId) } : {}) } }
  );

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetReservationsQueryKey() });

  const createMutation = useCreateReservation({ mutation: { onSuccess: () => { toast({ title: "تم إنشاء الحجز بنجاح" }); invalidate(); setOpen(false); } } });
  const deleteMutation = useDeleteReservation({ mutation: { onSuccess: () => { toast({ title: "تم حذف الحجز" }); invalidate(); setDeleteId(null); } } });

  const confirmMutation = useConfirmReservation({ mutation: { onSuccess: () => { toast({ title: "تم تأكيد الحجز" }); invalidate(); } } });
  const cancelMutation = useCancelReservation({ mutation: { onSuccess: () => { toast({ title: "تم إلغاء الحجز" }); invalidate(); } } });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: { exhibitionId: Number(form.exhibitionId), exhibitorId: Number(form.exhibitorId), boothId: Number(form.boothId), notes: form.notes || undefined, reservationDate: form.reservationDate } });
  };

  const getStatusBadge = (s?: number) => {
    const map: Record<number, { label: string; cls: string }> = { 0: { label: "قيد الانتظار", cls: "bg-amber-100 text-amber-800" }, 1: { label: "مؤكد", cls: "bg-emerald-100 text-emerald-800" }, 2: { label: "ملغي", cls: "bg-red-100 text-red-800" } };
    const item = map[s ?? 0];
    return <Badge className={`${item?.cls} hover:${item?.cls}`}>{item?.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">الحجوزات</h1>
          <p className="text-muted-foreground text-sm">إدارة حجوزات الأجنحة</p>
        </div>
        <Button onClick={() => { setForm(emptyForm); setOpen(true); }} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" /> حجز جديد
        </Button>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="ابحث في الحجوزات..." value={search} onChange={e => setSearch(e.target.value)} className="pl-3 pr-9" />
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead className="text-right font-semibold">رقم الجناح</TableHead>
              <TableHead className="text-right font-semibold">المعرض</TableHead>
              <TableHead className="text-right font-semibold">العارض</TableHead>
              <TableHead className="text-right font-semibold">تاريخ الحجز</TableHead>
              <TableHead className="text-right font-semibold">المبلغ</TableHead>
              <TableHead className="text-right font-semibold">الحالة</TableHead>
              <TableHead className="text-right font-semibold">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? [1,2,3,4,5].map(i => (
              <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-10 w-full" /></TableCell></TableRow>
            )) : data?.data?.length ? data.data.map((res) => (
              <TableRow key={res.id} className="hover:bg-secondary/20">
                <TableCell className="font-medium text-indigo-600">{res.boothNumber}</TableCell>
                <TableCell>{res.exhibitionName}</TableCell>
                <TableCell>{res.exhibitorName}</TableCell>
                <TableCell>{new Date(res.reservationDate!).toLocaleDateString('ar-SA')}</TableCell>
                <TableCell>{res.totalAmount?.toLocaleString()} ر.س</TableCell>
                <TableCell>{getStatusBadge(res.status)}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {res.status === 0 && <>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-emerald-600 hover:bg-emerald-50" onClick={() => confirmMutation.mutate({ id: res.id! })} disabled={confirmMutation.isPending}><CheckCircle className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-amber-600 hover:bg-amber-50" onClick={() => cancelMutation.mutate({ id: res.id! })} disabled={cancelMutation.isPending}><XCircle className="h-4 w-4" /></Button>
                    </>}
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-red-50" onClick={() => setDeleteId(res.id!)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow><TableCell colSpan={7} className="h-32 text-center text-muted-foreground">لا توجد حجوزات</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>إنشاء حجز جديد</DialogTitle>
            <DialogDescription>اختر المعرض والعارض والجناح لإتمام الحجز</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label>المعرض <span className="text-destructive">*</span></Label>
              <Select value={form.exhibitionId} onValueChange={v => setForm(p => ({ ...p, exhibitionId: v, boothId: "" }))}>
                <SelectTrigger><SelectValue placeholder="اختر المعرض" /></SelectTrigger>
                <SelectContent>
                  {exhibitionsData?.data?.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.nameAr || e.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>العارض <span className="text-destructive">*</span></Label>
              <Select value={form.exhibitorId} onValueChange={v => setForm(p => ({ ...p, exhibitorId: v }))}>
                <SelectTrigger><SelectValue placeholder="اختر العارض" /></SelectTrigger>
                <SelectContent>
                  {exhibitorsData?.data?.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.companyNameAr || e.companyName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>الجناح المتاح <span className="text-destructive">*</span></Label>
              <Select value={form.boothId} onValueChange={v => setForm(p => ({ ...p, boothId: v }))} disabled={!form.exhibitionId}>
                <SelectTrigger><SelectValue placeholder={form.exhibitionId ? "اختر الجناح" : "اختر المعرض أولاً"} /></SelectTrigger>
                <SelectContent>
                  {boothsData?.map((b: any) => <SelectItem key={b.id} value={String(b.id)}>جناح {b.number} — {b.area} م² — {b.price?.toLocaleString()} ر.س</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>تاريخ الحجز</Label>
              <Input type="datetime-local" value={form.reservationDate} onChange={e => setForm(p => ({ ...p, reservationDate: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>ملاحظات</Label>
              <Input value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="أي ملاحظات إضافية" />
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={createMutation.isPending || !form.exhibitionId || !form.exhibitorId || !form.boothId} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                {createMutation.isPending ? "جارٍ الحجز..." : "تأكيد الحجز"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
            <AlertDialogDescription>سيتم حذف الحجز نهائياً ولا يمكن التراجع.</AlertDialogDescription>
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

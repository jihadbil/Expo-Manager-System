import {
  useGetReservations, getGetReservationsQueryKey,
  useCreateReservation, useDeleteReservation, useUpdateReservation,
  useGetExhibitions, getGetExhibitionsQueryKey,
  useGetExhibitors, getGetExhibitorsQueryKey,
  useGetExhibitionBooths, getGetExhibitionBoothsQueryKey,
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
import { Plus, CheckCircle, XCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type ReservationForm = { exhibitionID: string; exhibitorID: string; boothID: string; notes: string; currencyCode: string; };
const emptyForm: ReservationForm = { exhibitionID: "", exhibitorID: "", boothID: "", notes: "", currencyCode: "SAR" };

export default function Reservations() {
  const [filterExhibitionId, setFilterExhibitionId] = useState<number | undefined>();
  const [open, setOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<ReservationForm>(emptyForm);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const reservationParams = filterExhibitionId ? { exhibitionId: filterExhibitionId } : {};
  const { data, isLoading } = useGetReservations(reservationParams, { query: { queryKey: getGetReservationsQueryKey(reservationParams) } });
  const { data: exhibitionsData } = useGetExhibitions({}, { query: { queryKey: getGetExhibitionsQueryKey({}) } });
  const { data: exhibitorsData } = useGetExhibitors({}, { query: { queryKey: getGetExhibitorsQueryKey({}) } });
  const exhibitionIdNum = form.exhibitionID ? Number(form.exhibitionID) : 0;
  const { data: boothsData } = useGetExhibitionBooths(
    exhibitionIdNum, {},
    { query: { enabled: !!form.exhibitionID, queryKey: getGetExhibitionBoothsQueryKey(exhibitionIdNum, {}) } }
  );

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetReservationsQueryKey() });

  const createMutation = useCreateReservation({ mutation: { onSuccess: () => { toast({ title: "تم إنشاء الحجز بنجاح" }); invalidate(); setOpen(false); } } });
  const deleteMutation = useDeleteReservation({ mutation: { onSuccess: () => { toast({ title: "تم حذف الحجز" }); invalidate(); setDeleteId(null); } } });
  const updateMutation = useUpdateReservation({ mutation: { onSuccess: () => { toast({ title: "تم تحديث الحجز" }); invalidate(); } } });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: { exhibitionID: Number(form.exhibitionID), exhibitorID: Number(form.exhibitorID), boothID: Number(form.boothID), notes: form.notes || undefined, currencyCode: form.currencyCode || "SAR" } });
  };

  const getStatusBadge = (s?: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      Pending: { label: "قيد الانتظار", cls: "bg-amber-100 text-amber-800" },
      Confirmed: { label: "مؤكد", cls: "bg-emerald-100 text-emerald-800" },
      Cancelled: { label: "ملغي", cls: "bg-red-100 text-red-800" },
    };
    const item = map[s ?? "Pending"] ?? { label: s || "قيد الانتظار", cls: "bg-amber-100 text-amber-800" };
    return <Badge className={`${item.cls} hover:${item.cls}`}>{item.label}</Badge>;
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
            )) : data?.items?.length ? data.items.map((res) => (
              <TableRow key={res.reservationID} className="hover:bg-secondary/20">
                <TableCell className="font-medium text-indigo-600">{res.boothNumber}</TableCell>
                <TableCell>{res.exhibitionName}</TableCell>
                <TableCell>{res.exhibitorName}</TableCell>
                <TableCell>{res.reservationDate ? new Date(res.reservationDate).toLocaleDateString('ar-SA') : "-"}</TableCell>
                <TableCell>{res.totalAmount?.toLocaleString()} {res.currencyCode || "ر.س"}</TableCell>
                <TableCell>{getStatusBadge(res.status)}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {res.status === "Pending" && <>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-emerald-600 hover:bg-emerald-50" title="تأكيد" onClick={() => updateMutation.mutate({ reservationId: res.reservationID!, data: { status: "Confirmed" } })} disabled={updateMutation.isPending}><CheckCircle className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-amber-600 hover:bg-amber-50" title="إلغاء" onClick={() => updateMutation.mutate({ reservationId: res.reservationID!, data: { status: "Cancelled" } })} disabled={updateMutation.isPending}><XCircle className="h-4 w-4" /></Button>
                    </>}
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-red-50" onClick={() => setDeleteId(res.reservationID!)}><Trash2 className="h-4 w-4" /></Button>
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
              <Select value={form.exhibitionID} onValueChange={v => setForm(p => ({ ...p, exhibitionID: v, boothID: "" }))}>
                <SelectTrigger><SelectValue placeholder="اختر المعرض" /></SelectTrigger>
                <SelectContent>
                  {exhibitionsData?.items?.map(e => <SelectItem key={e.exhibitionID} value={String(e.exhibitionID)}>{e.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>العارض <span className="text-destructive">*</span></Label>
              <Select value={form.exhibitorID} onValueChange={v => setForm(p => ({ ...p, exhibitorID: v }))}>
                <SelectTrigger><SelectValue placeholder="اختر العارض" /></SelectTrigger>
                <SelectContent>
                  {exhibitorsData?.items?.map(e => <SelectItem key={e.exhibitorID} value={String(e.exhibitorID)}>{e.companyName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>الجناح <span className="text-destructive">*</span></Label>
              <Select value={form.boothID} onValueChange={v => setForm(p => ({ ...p, boothID: v }))} disabled={!form.exhibitionID}>
                <SelectTrigger><SelectValue placeholder={form.exhibitionID ? "اختر الجناح" : "اختر المعرض أولاً"} /></SelectTrigger>
                <SelectContent>
                  {boothsData?.items?.map((b) => <SelectItem key={b.boothID} value={String(b.boothID)}>جناح {b.boothNumber} — {b.currentAreaSqM} م²</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>ملاحظات</Label>
              <Input value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="أي ملاحظات إضافية" />
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={createMutation.isPending || !form.exhibitionID || !form.exhibitorID || !form.boothID} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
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
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => deleteMutation.mutate({ reservationId: deleteId! })} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? "جارٍ الحذف..." : "تأكيد الحذف"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

import {
  useGetTickets, getGetTicketsQueryKey,
  useCreateTicket, useDeleteTicket, useScanTicket,
  useGetExhibitions, getGetExhibitionsQueryKey,
  useGetVisitors, getGetVisitorsQueryKey,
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
import { Plus, Search, QrCode, Trash2, Zap } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type TicketForm = { exhibitionID: string; visitorID: string; ticketType: string; price: string; validDate: string; currencyCode: string; };
const emptyForm: TicketForm = { exhibitionID: "", visitorID: "", ticketType: "general", price: "", validDate: "", currencyCode: "SAR" };

export default function Tickets() {
  const [filterExhibitionId, setFilterExhibitionId] = useState<number | undefined>();
  const [open, setOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<TicketForm>(emptyForm);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const ticketParams = filterExhibitionId ? { exhibitionId: filterExhibitionId } : {};
  const { data, isLoading } = useGetTickets(ticketParams, { query: { queryKey: getGetTicketsQueryKey(ticketParams) } });
  const { data: exhibitionsData } = useGetExhibitions({}, { query: { queryKey: getGetExhibitionsQueryKey({}) } });
  const { data: visitorsData } = useGetVisitors({}, { query: { queryKey: getGetVisitorsQueryKey({}) } });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetTicketsQueryKey() });

  const createMutation = useCreateTicket({ mutation: { onSuccess: () => { toast({ title: "تم إصدار التذكرة بنجاح" }); invalidate(); setOpen(false); } } });
  const deleteMutation = useDeleteTicket({ mutation: { onSuccess: () => { toast({ title: "تم حذف التذكرة" }); invalidate(); setDeleteId(null); } } });
  const scanMutation = useScanTicket({ mutation: { onSuccess: () => { toast({ title: "تم المسح بنجاح" }); invalidate(); }, onError: () => { toast({ title: "فشل المسح", variant: "destructive" }); } } });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      data: {
        exhibitionID: form.exhibitionID ? Number(form.exhibitionID) : undefined,
        visitorID: form.visitorID ? Number(form.visitorID) : undefined,
        ticketType: form.ticketType,
        price: form.price ? Number(form.price) : undefined,
        currencyCode: form.currencyCode || "SAR",
        validDate: form.validDate || undefined,
      }
    });
  };

  const f = (k: keyof TicketForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value }));

  const getStatusBadge = (s?: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      Active: { label: "نشطة", cls: "bg-emerald-100 text-emerald-800" },
      Used: { label: "مستخدمة", cls: "bg-gray-100 text-gray-800" },
      Cancelled: { label: "ملغية", cls: "bg-red-100 text-red-800" },
      Expired: { label: "منتهية", cls: "bg-amber-100 text-amber-800" },
    };
    const item = map[s ?? "Active"] ?? { label: s || "نشطة", cls: "bg-gray-100 text-gray-800" };
    return <Badge className={`${item.cls} hover:${item.cls}`}>{item.label}</Badge>;
  };

  const getTypeBadge = (type?: string) => {
    const map: Record<string, { label: string; cls: string }> = { vip: { label: "VIP", cls: "bg-purple-100 text-purple-800" }, general: { label: "عامة", cls: "bg-blue-100 text-blue-800" }, exhibitor: { label: "عارض", cls: "bg-amber-100 text-amber-800" }, press: { label: "إعلام", cls: "bg-emerald-100 text-emerald-800" } };
    const item = map[type ?? ""] ?? { label: type, cls: "bg-gray-100 text-gray-800" };
    return <Badge className={`${item.cls} hover:${item.cls}`}>{item.label}</Badge>;
  };

  const handleScan = (ticket: any) => {
    scanMutation.mutate({ data: { qrCode: ticket.qrCode || String(ticket.ticketID), direction: "in", location: null } });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">التذاكر</h1>
          <p className="text-muted-foreground text-sm">إدارة التذاكر والدخول</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="border-indigo-200 text-indigo-700 hover:bg-indigo-50" onClick={() => { const qr = window.prompt("أدخل رمز QR للتذكرة:"); if (qr) scanMutation.mutate({ data: { qrCode: qr, direction: "in", location: null } }); }}>
            <QrCode className="ml-2 w-4 h-4" /> مسح تذكرة
          </Button>
          <Button onClick={() => { setForm(emptyForm); setOpen(true); }} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
            <Plus className="ml-2 w-4 h-4" /> إصدار تذكرة
          </Button>
        </div>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <div className="relative max-w-xs">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Select
            value={filterExhibitionId ? String(filterExhibitionId) : "all"}
            onValueChange={v => setFilterExhibitionId(v === "all" ? undefined : Number(v))}
          >
            <SelectTrigger className="pr-9 min-w-[220px]"><SelectValue placeholder="تصفية حسب المعرض" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع المعارض</SelectItem>
              {exhibitionsData?.items?.map(e => <SelectItem key={e.exhibitionID} value={String(e.exhibitionID)}>{e.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead className="text-right font-semibold">رقم التذكرة</TableHead>
              <TableHead className="text-right font-semibold">المعرض</TableHead>
              <TableHead className="text-right font-semibold">الزائر</TableHead>
              <TableHead className="text-right font-semibold">النوع</TableHead>
              <TableHead className="text-right font-semibold">السعر</TableHead>
              <TableHead className="text-right font-semibold">الحالة</TableHead>
              <TableHead className="text-right font-semibold">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? [1,2,3,4,5].map(i => (
              <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-10 w-full" /></TableCell></TableRow>
            )) : data?.items?.length ? data.items.map((ticket) => (
              <TableRow key={ticket.ticketID} className="hover:bg-secondary/20">
                <TableCell className="font-medium text-indigo-600 font-mono text-sm" dir="ltr">{ticket.qrCode || ticket.ticketID}</TableCell>
                <TableCell>{ticket.exhibitionName}</TableCell>
                <TableCell>{ticket.visitorName || "-"}</TableCell>
                <TableCell>{getTypeBadge(ticket.ticketType)}</TableCell>
                <TableCell>{ticket.price ? `${ticket.price.toLocaleString()} ${ticket.currencySymbol || "ر.س"}` : "مجانية"}</TableCell>
                <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {ticket.status === "Active" && (
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-indigo-600 hover:bg-indigo-50" title="استخدام التذكرة" onClick={() => handleScan(ticket)} disabled={scanMutation.isPending}>
                        <Zap className="h-4 w-4" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-red-50" onClick={() => setDeleteId(ticket.ticketID!)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow><TableCell colSpan={7} className="h-32 text-center text-muted-foreground">لا توجد تذاكر</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>إصدار تذكرة جديدة</DialogTitle>
            <DialogDescription>أدخل بيانات التذكرة أدناه</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>المعرض</Label>
                <Select value={form.exhibitionID} onValueChange={v => setForm(p => ({ ...p, exhibitionID: v }))}>
                  <SelectTrigger><SelectValue placeholder="اختر المعرض" /></SelectTrigger>
                  <SelectContent>
                    {exhibitionsData?.items?.map(e => <SelectItem key={e.exhibitionID} value={String(e.exhibitionID)}>{e.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>نوع التذكرة <span className="text-destructive">*</span></Label>
                <Select value={form.ticketType} onValueChange={v => setForm(p => ({ ...p, ticketType: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">عامة</SelectItem>
                    <SelectItem value="vip">VIP</SelectItem>
                    <SelectItem value="exhibitor">عارض</SelectItem>
                    <SelectItem value="press">إعلام</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label>الزائر</Label>
              <Select value={form.visitorID} onValueChange={v => setForm(p => ({ ...p, visitorID: v }))}>
                <SelectTrigger><SelectValue placeholder="اختر الزائر (اختياري)" /></SelectTrigger>
                <SelectContent>
                  {visitorsData?.items?.map(v => <SelectItem key={v.visitorID} value={String(v.visitorID)}>{v.fullName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>السعر</Label>
                <Input type="number" value={form.price} onChange={f("price")} placeholder="0 للمجانية" />
              </div>
              <div className="space-y-1">
                <Label>رمز العملة</Label>
                <Input value={form.currencyCode} onChange={f("currencyCode")} placeholder="SAR" dir="ltr" />
              </div>
            </div>
            <div className="space-y-1">
              <Label>تاريخ الصلاحية</Label>
              <Input type="date" value={form.validDate} onChange={f("validDate")} />
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={createMutation.isPending || !form.ticketType} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                {createMutation.isPending ? "جارٍ الإصدار..." : "إصدار التذكرة"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>هل أنت متأكد من حذف التذكرة؟</AlertDialogTitle>
            <AlertDialogDescription>سيتم حذف التذكرة نهائياً ولن يتمكن حاملها من الدخول.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => deleteMutation.mutate({ ticketId: deleteId! })} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? "جارٍ الحذف..." : "تأكيد الحذف"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

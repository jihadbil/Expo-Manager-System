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

type TicketForm = { exhibitionId: string; visitorId: string; type: string; price: string; validFrom: string; validTo: string; };
const emptyForm: TicketForm = { exhibitionId: "", visitorId: "", type: "general", price: "", validFrom: "", validTo: "" };

export default function Tickets() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<TicketForm>(emptyForm);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useGetTickets({ search }, { query: { queryKey: getGetTicketsQueryKey({ search }) } });
  const { data: exhibitionsData } = useGetExhibitions({}, { query: { queryKey: getGetExhibitionsQueryKey({}) } });
  const { data: visitorsData } = useGetVisitors({}, { query: { queryKey: getGetVisitorsQueryKey({}) } });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetTicketsQueryKey() });

  const createMutation = useCreateTicket({ mutation: { onSuccess: () => { toast({ title: "تم إصدار التذكرة بنجاح" }); invalidate(); setOpen(false); } } });
  const deleteMutation = useDeleteTicket({ mutation: { onSuccess: () => { toast({ title: "تم حذف التذكرة" }); invalidate(); setDeleteId(null); } } });
  const scanMutation = useScanTicket({ mutation: { onSuccess: (res) => { if (res.valid) toast({ title: "تم المسح بنجاح", description: res.message }); else toast({ title: "تذكرة غير صالحة", description: res.message, variant: "destructive" }); invalidate(); } } });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: { exhibitionId: Number(form.exhibitionId), visitorId: form.visitorId ? Number(form.visitorId) : undefined, type: form.type, price: Number(form.price), validFrom: form.validFrom, validTo: form.validTo } });
  };

  const f = (k: keyof TicketForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value }));

  const getStatusBadge = (s?: number) => {
    const map: Record<number, { label: string; cls: string }> = { 0: { label: "نشطة", cls: "bg-emerald-100 text-emerald-800" }, 1: { label: "مستخدمة", cls: "bg-gray-100 text-gray-800" }, 2: { label: "ملغية", cls: "bg-red-100 text-red-800" }, 3: { label: "منتهية", cls: "bg-amber-100 text-amber-800" } };
    const item = map[s ?? 0];
    return <Badge className={`${item?.cls} hover:${item?.cls}`}>{item?.label}</Badge>;
  };

  const getTypeBadge = (type?: string) => {
    const map: Record<string, { label: string; cls: string }> = { vip: { label: "VIP", cls: "bg-purple-100 text-purple-800" }, general: { label: "عامة", cls: "bg-blue-100 text-blue-800" }, exhibitor: { label: "عارض", cls: "bg-amber-100 text-amber-800" }, press: { label: "إعلام", cls: "bg-emerald-100 text-emerald-800" } };
    const item = map[type ?? ""] ?? { label: type, cls: "bg-gray-100 text-gray-800" };
    return <Badge className={`${item.cls} hover:${item.cls}`}>{item.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">التذاكر</h1>
          <p className="text-muted-foreground text-sm">إدارة التذاكر والدخول</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="border-indigo-200 text-indigo-700 hover:bg-indigo-50" onClick={() => { const n = window.prompt("أدخل رقم التذكرة:"); if (n) scanMutation.mutate({ id: Number(n) }); }}>
            <QrCode className="ml-2 w-4 h-4" /> مسح تذكرة
          </Button>
          <Button onClick={() => { setForm(emptyForm); setOpen(true); }} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
            <Plus className="ml-2 w-4 h-4" /> إصدار تذكرة
          </Button>
        </div>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="ابحث برقم التذكرة أو الزائر..." value={search} onChange={e => setSearch(e.target.value)} className="pl-3 pr-9" />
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
            )) : data?.data?.length ? data.data.map((ticket) => (
              <TableRow key={ticket.id} className="hover:bg-secondary/20">
                <TableCell className="font-medium text-indigo-600 font-mono text-sm" dir="ltr">{ticket.ticketNumber}</TableCell>
                <TableCell>{ticket.exhibitionName}</TableCell>
                <TableCell>{ticket.visitorName || "-"}</TableCell>
                <TableCell>{getTypeBadge(ticket.type)}</TableCell>
                <TableCell>{ticket.price ? `${ticket.price.toLocaleString()} ر.س` : "مجانية"}</TableCell>
                <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {ticket.status === 0 && (
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-indigo-600 hover:bg-indigo-50" title="استخدام التذكرة" onClick={() => scanMutation.mutate({ id: ticket.id! })} disabled={scanMutation.isPending}>
                        <Zap className="h-4 w-4" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-red-50" onClick={() => setDeleteId(ticket.id!)}><Trash2 className="h-4 w-4" /></Button>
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
                <Label>المعرض <span className="text-destructive">*</span></Label>
                <Select value={form.exhibitionId} onValueChange={v => setForm(p => ({ ...p, exhibitionId: v }))}>
                  <SelectTrigger><SelectValue placeholder="اختر المعرض" /></SelectTrigger>
                  <SelectContent>
                    {exhibitionsData?.data?.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.nameAr || e.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>نوع التذكرة <span className="text-destructive">*</span></Label>
                <Select value={form.type} onValueChange={v => setForm(p => ({ ...p, type: v }))}>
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
              <Select value={form.visitorId} onValueChange={v => setForm(p => ({ ...p, visitorId: v }))}>
                <SelectTrigger><SelectValue placeholder="اختر الزائر (اختياري)" /></SelectTrigger>
                <SelectContent>
                  {visitorsData?.data?.map(v => <SelectItem key={v.id} value={String(v.id)}>{v.fullName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>السعر (ر.س) <span className="text-destructive">*</span></Label>
              <Input type="number" value={form.price} onChange={f("price")} placeholder="0 للمجانية" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label>صالحة من <span className="text-destructive">*</span></Label><Input type="date" value={form.validFrom} onChange={f("validFrom")} required /></div>
              <div className="space-y-1"><Label>صالحة حتى <span className="text-destructive">*</span></Label><Input type="date" value={form.validTo} onChange={f("validTo")} required /></div>
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={createMutation.isPending || !form.exhibitionId} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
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
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => deleteMutation.mutate({ id: deleteId! })} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? "جارٍ الحذف..." : "تأكيد الحذف"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

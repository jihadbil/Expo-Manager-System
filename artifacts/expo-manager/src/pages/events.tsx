import {
  useGetExhibitions, getGetExhibitionsQueryKey,
  useGetExhibitionSchedule, getGetExhibitionScheduleQueryKey,
  useCreateExhibitionSchedule,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Clock, Calendar } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type ScheduleForm = { dayDate: string; openTime: string; closeTime: string; notes: string; };
const emptyForm: ScheduleForm = { dayDate: "", openTime: "09:00", closeTime: "18:00", notes: "" };

export default function Events() {
  const [selectedExhibitionId, setSelectedExhibitionId] = useState<number | undefined>();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ScheduleForm>(emptyForm);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: exhibitionsData } = useGetExhibitions({}, { query: { queryKey: getGetExhibitionsQueryKey({}) } });
  const { data: schedule, isLoading: scheduleLoading } = useGetExhibitionSchedule(
    selectedExhibitionId ?? 0,
    { query: { enabled: !!selectedExhibitionId, queryKey: getGetExhibitionScheduleQueryKey(selectedExhibitionId ?? 0) } }
  );

  const createMutation = useCreateExhibitionSchedule({
    mutation: {
      onSuccess: () => {
        toast({ title: "تم إضافة الجدول بنجاح" });
        queryClient.invalidateQueries({ queryKey: getGetExhibitionScheduleQueryKey(selectedExhibitionId ?? 0) });
        setOpen(false);
        setForm(emptyForm);
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExhibitionId) return;
    createMutation.mutate({
      exhibitionId: selectedExhibitionId,
      data: { dayDate: form.dayDate, openTime: form.openTime, closeTime: form.closeTime, notes: form.notes || undefined }
    });
  };

  const f = (k: keyof ScheduleForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">الجدول الزمني للمعارض</h1>
          <p className="text-muted-foreground text-sm">إدارة جداول الفتح والإغلاق للمعارض</p>
        </div>
        <Button onClick={() => setOpen(true)} disabled={!selectedExhibitionId} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" /> إضافة يوم جديد
        </Button>
      </div>

      <div className="bg-card p-4 rounded-lg border border-border">
        <div className="space-y-1">
          <Label>اختر المعرض</Label>
          <Select
            value={selectedExhibitionId ? String(selectedExhibitionId) : ""}
            onValueChange={v => setSelectedExhibitionId(Number(v))}
          >
            <SelectTrigger className="max-w-sm"><SelectValue placeholder="اختر معرضاً لعرض جدوله الزمني" /></SelectTrigger>
            <SelectContent>
              {exhibitionsData?.items?.map(e => <SelectItem key={e.exhibitionID} value={String(e.exhibitionID)}>{e.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {!selectedExhibitionId ? (
        <div className="text-center p-16 bg-white rounded-xl border border-border">
          <Calendar className="w-14 h-14 text-muted-foreground mx-auto mb-4 opacity-40" />
          <h3 className="text-lg font-medium text-muted-foreground">اختر معرضاً</h3>
          <p className="text-sm text-muted-foreground mt-1">اختر معرضاً من القائمة أعلاه لعرض جدوله الزمني</p>
        </div>
      ) : scheduleLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-lg" />)}</div>
      ) : schedule?.length ? (
        <div className="space-y-3">
          {(schedule as any[]).map((item, idx) => (
            <Card key={item.scheduleID ?? idx} className="border hover:border-indigo-200 transition-colors">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-indigo-500" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold">
                    {item.dayDate ? new Date(item.dayDate).toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : "-"}
                  </p>
                  {item.notes && <p className="text-sm text-muted-foreground mt-0.5">{item.notes}</p>}
                </div>
                <div className="text-sm text-muted-foreground flex items-center gap-2 shrink-0" dir="ltr">
                  <Clock className="w-4 h-4 text-indigo-400" />
                  <span>{item.openTime} — {item.closeTime}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border">
          <CardContent className="h-40 flex flex-col items-center justify-center text-muted-foreground gap-2">
            <Clock className="w-10 h-10 opacity-30" />
            <p>لا يوجد جدول زمني لهذا المعرض بعد</p>
            <Button variant="outline" size="sm" className="mt-2 text-indigo-600 border-indigo-200" onClick={() => setOpen(true)}>
              <Plus className="w-4 h-4 ml-1" /> إضافة أول يوم
            </Button>
          </CardContent>
        </Card>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إضافة يوم للجدول الزمني</DialogTitle>
            <DialogDescription>أدخل تفاصيل اليوم وأوقات الفتح والإغلاق</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label>التاريخ <span className="text-destructive">*</span></Label>
              <Input type="date" value={form.dayDate} onChange={f("dayDate")} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>وقت الفتح <span className="text-destructive">*</span></Label>
                <Input type="time" value={form.openTime} onChange={f("openTime")} required />
              </div>
              <div className="space-y-1">
                <Label>وقت الإغلاق <span className="text-destructive">*</span></Label>
                <Input type="time" value={form.closeTime} onChange={f("closeTime")} required />
              </div>
            </div>
            <div className="space-y-1">
              <Label>ملاحظات</Label>
              <Input value={form.notes} onChange={f("notes")} placeholder="ملاحظات خاصة باليوم" />
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={createMutation.isPending} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                {createMutation.isPending ? "جارٍ الإضافة..." : "إضافة اليوم"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

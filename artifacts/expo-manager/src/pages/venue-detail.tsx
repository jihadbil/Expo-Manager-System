import { useParams, useLocation } from "wouter";
import {
  useGetVenueById, getGetVenueByIdQueryKey,
  useGetHallsByVenue, getGetHallsByVenueQueryKey,
  useCreateHall,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  ArrowRight, MapPin, Users,
  LayoutDashboard, Box, Plus,
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

type HallForm = { hallName: string; capacity: string; areaSqM: string; floor: string; };
const emptyHall: HallForm = { hallName: "", capacity: "", areaSqM: "", floor: "" };

export default function VenueDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const numId = Number(id);

  const { data: venue, isLoading: venueLoading } = useGetVenueById(numId, { query: { queryKey: getGetVenueByIdQueryKey(numId) } });
  const { data: halls, isLoading: hallsLoading } = useGetHallsByVenue(numId, { query: { queryKey: getGetHallsByVenueQueryKey(numId) } });

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<HallForm>(emptyHall);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createHall = useCreateHall({
    mutation: {
      onSuccess: () => {
        toast({ title: "تم إضافة القاعة بنجاح" });
        queryClient.invalidateQueries({ queryKey: getGetHallsByVenueQueryKey(numId) });
        setOpen(false);
        setForm(emptyHall);
      }
    }
  });

  const f = (k: keyof HallForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value }));

  const totalHallCapacity = (halls as any[])?.reduce((s, h) => s + (h.capacity ?? 0), 0) ?? 0;

  if (venueLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <div className="grid grid-cols-3 gap-4">{[1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/venues")} className="hover:bg-secondary">
          <ArrowRight className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{venue?.name}</h1>
          {(venue?.city || venue?.country) && (
            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" />{[venue?.city, venue?.country].filter(Boolean).join(", ")}
            </p>
          )}
        </div>
      </div>

      {/* Info banner */}
      <Card className="border-0 bg-gradient-to-l from-indigo-50 to-purple-50 overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-500" />
        <CardContent className="p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 text-sm">
            {(venue?.city || venue?.country) && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">الموقع</p>
                <p className="font-medium flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-indigo-500" />
                  {[venue?.city, venue?.country].filter(Boolean).join(", ")}
                </p>
              </div>
            )}
            {venue?.address && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">العنوان</p>
                <p className="font-medium">{venue.address}</p>
              </div>
            )}
            {venue?.totalCapacity && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">الطاقة الاستيعابية</p>
                <p className="font-medium flex items-center gap-1"><Users className="w-3 h-3 text-indigo-500" />{venue.totalCapacity.toLocaleString()} شخص</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">القاعات</span>
              <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center"><LayoutDashboard className="w-4 h-4 text-indigo-600" /></div>
            </div>
            <p className="text-3xl font-bold">{(halls as any)?.length ?? 0}</p>
            <p className="text-xs text-muted-foreground mt-1">قاعة</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">السعة الإجمالية</span>
              <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center"><Users className="w-4 h-4 text-purple-600" /></div>
            </div>
            <p className="text-3xl font-bold">{venue?.totalCapacity?.toLocaleString() ?? 0}</p>
            <p className="text-xs text-muted-foreground mt-1">شخص</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">سعة القاعات</span>
              <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center"><Box className="w-4 h-4 text-blue-600" /></div>
            </div>
            <p className="text-3xl font-bold">{totalHallCapacity.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">شخص (مجموع القاعات)</p>
          </CardContent>
        </Card>
      </div>

      {/* Halls tab */}
      <Tabs defaultValue="halls" dir="rtl">
        <div className="flex justify-between items-center mb-4">
          <TabsList className="bg-secondary/50 mb-0">
            <TabsTrigger value="halls">القاعات ({(halls as any)?.length ?? 0})</TabsTrigger>
          </TabsList>
          <Button onClick={() => setOpen(true)} className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
            <Plus className="ml-2 w-4 h-4" /> إضافة قاعة جديدة
          </Button>
        </div>

        <TabsContent value="halls" className="mt-4">
          {hallsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{[1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>
          ) : (halls as any[])?.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(halls as any[]).map((h) => (
                <Card key={h.hallID} className="border hover:border-indigo-200 hover:shadow-sm transition-all">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4 text-indigo-500" />
                      {h.hallName}
                    </CardTitle>
                    {h.floor && <p className="text-xs text-muted-foreground">{h.floor}</p>}
                  </CardHeader>
                  <CardContent className="pt-0 space-y-2 text-sm">
                    {h.capacity && (
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" /> السعة</span>
                        <span className="font-semibold text-foreground">{h.capacity.toLocaleString()} شخص</span>
                      </div>
                    )}
                    {h.areaSqM && (
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span className="flex items-center gap-1"><Box className="w-3 h-3" /> المساحة</span>
                        <span className="font-semibold text-foreground" dir="ltr">{h.areaSqM} م²</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border">
              <CardContent className="h-40 flex flex-col items-center justify-center text-muted-foreground gap-2">
                <LayoutDashboard className="w-10 h-10 opacity-30" />
                <p>لا توجد قاعات مضافة لهذا الموقع</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إضافة قاعة جديدة</DialogTitle>
            <DialogDescription>أدخل بيانات القاعة</DialogDescription>
          </DialogHeader>
          <form onSubmit={e => {
            e.preventDefault();
            createHall.mutate({ data: { venueID: numId, hallName: form.hallName, capacity: form.capacity ? Number(form.capacity) : undefined, areaSqM: form.areaSqM ? Number(form.areaSqM) : undefined, floor: form.floor || undefined } });
          }} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label>اسم القاعة <span className="text-destructive">*</span></Label><Input value={form.hallName} onChange={f("hallName")} placeholder="Hall A" required /></div>
              <div className="space-y-1"><Label>الدور / الطابق</Label><Input value={form.floor} onChange={f("floor")} placeholder="الدور الأول" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label>السعة</Label><Input type="number" value={form.capacity} onChange={f("capacity")} placeholder="500" /></div>
              <div className="space-y-1"><Label>المساحة (م²)</Label><Input type="number" value={form.areaSqM} onChange={f("areaSqM")} placeholder="1000" /></div>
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
    </div>
  );
}

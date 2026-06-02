import { useParams, useLocation } from "wouter";
import {
  useGetExhibitionById, getGetExhibitionByIdQueryKey,
  useGetExhibitionSchedule, getGetExhibitionScheduleQueryKey,
  useGetExhibitionBooths, getGetExhibitionBoothsQueryKey,
  useGetReservations, getGetReservationsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  ArrowRight, Calendar, MapPin, Box, Users, Clock,
  LayoutDashboard, TrendingUp,
} from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function ExhibitionDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const numId = Number(id);

  const { data: exh, isLoading: exhLoading } = useGetExhibitionById(numId, { query: { queryKey: getGetExhibitionByIdQueryKey(numId) } });
  const { data: schedule } = useGetExhibitionSchedule(numId, { query: { queryKey: getGetExhibitionScheduleQueryKey(numId) } });
  const { data: booths, isLoading: boothsLoading } = useGetExhibitionBooths(numId, {}, { query: { queryKey: getGetExhibitionBoothsQueryKey(numId, {}) } });
  const { data: reservations, isLoading: resLoading } = useGetReservations({ exhibitionId: numId }, { query: { queryKey: getGetReservationsQueryKey({ exhibitionId: numId }) } });

  const getStatusBadge = (status?: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      Draft: { label: "مسودة", cls: "bg-gray-100 text-gray-800" },
      Active: { label: "نشط", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
      Completed: { label: "مكتمل", cls: "bg-blue-100 text-blue-800 border-blue-200" },
      Cancelled: { label: "ملغي", cls: "bg-red-100 text-red-800 border-red-200" },
    };
    const s = map[status ?? "Draft"] ?? { label: status || "", cls: "bg-gray-100 text-gray-800" };
    return <Badge variant="outline" className={s.cls}>{s.label}</Badge>;
  };

  const getBoothStatus = (s?: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      Available: { label: "متاح", cls: "bg-emerald-100 text-emerald-800" },
      Reserved: { label: "محجوز", cls: "bg-amber-100 text-amber-800" },
      Occupied: { label: "مشغول", cls: "bg-blue-100 text-blue-800" },
      Maintenance: { label: "صيانة", cls: "bg-gray-100 text-gray-800" },
    };
    const item = map[s ?? "Available"] ?? { label: s || "", cls: "bg-gray-100 text-gray-800" };
    return <Badge className={`${item.cls} hover:${item.cls}`}>{item.label}</Badge>;
  };

  const getResStatus = (s?: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      Pending: { label: "قيد الانتظار", cls: "bg-amber-100 text-amber-800" },
      Confirmed: { label: "مؤكد", cls: "bg-emerald-100 text-emerald-800" },
      Cancelled: { label: "ملغي", cls: "bg-red-100 text-red-800" },
    };
    const item = map[s ?? "Pending"] ?? { label: s || "", cls: "bg-amber-100 text-amber-800" };
    return <Badge className={`${item.cls} hover:${item.cls}`}>{item.label}</Badge>;
  };

  const reservedCount = booths?.items?.filter(b => b.status !== "Available").length ?? 0;
  const availableCount = booths?.items?.filter(b => b.status === "Available").length ?? 0;

  const pieData = [
    { name: "متاح", value: availableCount, color: "#10b981" },
    { name: "محجوز/مشغول", value: reservedCount, color: "#6366f1" },
  ].filter(d => d.value > 0);

  if (exhLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <div className="grid grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/exhibitions")} className="hover:bg-secondary">
          <ArrowRight className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{exh?.name}</h1>
            {getStatusBadge(exh?.status)}
          </div>
        </div>
      </div>

      {/* Info banner */}
      <Card className="border-0 bg-gradient-to-l from-indigo-50 to-purple-50 overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-500" />
        <CardContent className="p-5">
          <div className="flex flex-wrap gap-6 text-sm">
            {exh?.venueName && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-4 h-4 text-indigo-500" />
                <span className="font-medium text-foreground">{exh.venueName}</span>
              </div>
            )}
            {exh?.startDate && exh?.endDate && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4 text-indigo-500" />
                <span>
                  {new Date(exh.startDate).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })}
                  {" — "}
                  {new Date(exh.endDate).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
              </div>
            )}
            {exh?.description && (
              <p className="text-muted-foreground w-full">{exh.description}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">إجمالي الأجنحة</span>
              <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center">
                <Box className="w-4 h-4 text-indigo-600" />
              </div>
            </div>
            <p className="text-3xl font-bold">{exh?.totalBooths ?? 0}</p>
            <p className="text-xs text-emerald-600 mt-1">{(exh?.totalBooths ?? 0) - (exh?.reservedBooths ?? 0)} متاح</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">العارضون</span>
              <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center">
                <LayoutDashboard className="w-4 h-4 text-purple-600" />
              </div>
            </div>
            <p className="text-3xl font-bold">{exh?.reservedBooths ?? 0}</p>
            <p className="text-xs text-muted-foreground mt-1">جناح محجوز</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">الزوار</span>
              <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
                <Users className="w-4 h-4 text-blue-600" />
              </div>
            </div>
            <p className="text-3xl font-bold">{exh?.totalVisitors ?? 0}</p>
            <p className="text-xs text-muted-foreground mt-1">زائر مسجل</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">الإيرادات</span>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
            </div>
            <p className="text-2xl font-bold">{(exh?.totalRevenue ?? 0).toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">{exh?.currencyCode || "ريال سعودي"}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="booths" dir="rtl">
        <TabsList className="bg-secondary/50 w-full sm:w-auto grid grid-cols-3 sm:inline-flex">
          <TabsTrigger value="booths">الأجنحة ({booths?.items?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="schedule">الجدول ({(schedule as any)?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="reservations">الحجوزات ({reservations?.items?.length ?? 0})</TabsTrigger>
        </TabsList>

        {/* Booths tab */}
        <TabsContent value="booths" className="mt-4 space-y-4">
          <Card className="border border-border overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead className="text-right font-semibold">رقم الجناح</TableHead>
                  <TableHead className="text-right font-semibold">القاعة</TableHead>
                  <TableHead className="text-right font-semibold">النوع</TableHead>
                  <TableHead className="text-right font-semibold">المساحة (م²)</TableHead>
                  <TableHead className="text-right font-semibold">الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {boothsLoading ? [1,2,3].map(i => (
                  <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-10 w-full" /></TableCell></TableRow>
                )) : booths?.items?.length ? booths.items.map(b => (
                  <TableRow key={b.boothID} className="hover:bg-secondary/20">
                    <TableCell className="font-medium text-indigo-600">{b.boothNumber}</TableCell>
                    <TableCell>{b.hallName || "-"}</TableCell>
                    <TableCell>{b.boothType || "-"}</TableCell>
                    <TableCell dir="ltr" className="text-right">{b.currentAreaSqM ?? "-"}</TableCell>
                    <TableCell>{getBoothStatus(b.status)}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">لا توجد أجنحة</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Card>

          {pieData.length > 0 && (
            <Card className="border border-border">
              <CardHeader className="pb-0">
                <CardTitle className="text-base">توزيع حالة الأجنحة</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {pieData.map((_, i) => <Cell key={i} fill={pieData[i].color} />)}
                    </Pie>
                    <Tooltip formatter={(v: any) => [v, "جناح"]} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Schedule tab */}
        <TabsContent value="schedule" className="mt-4">
          {(schedule as any)?.length ? (
            <div className="space-y-3">
              {(schedule as any[]).map((item, idx) => (
                <Card key={item.scheduleID ?? idx} className="border border-border hover:border-indigo-200 transition-colors">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-5 h-5 text-indigo-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-foreground">
                        {item.dayDate ? new Date(item.dayDate).toLocaleDateString('ar-SA', { weekday: 'long', month: 'long', day: 'numeric' }) : "-"}
                      </h4>
                      {item.notes && <p className="text-sm text-muted-foreground mt-0.5">{item.notes}</p>}
                    </div>
                    <div className="text-sm text-muted-foreground shrink-0" dir="ltr">
                      {item.openTime} — {item.closeTime}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border border-border">
              <CardContent className="h-40 flex flex-col items-center justify-center text-muted-foreground gap-2">
                <Clock className="w-10 h-10 opacity-30" />
                <p>لا يوجد جدول زمني بعد</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Reservations tab */}
        <TabsContent value="reservations" className="mt-4">
          <Card className="border border-border overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead className="text-right font-semibold">الجناح</TableHead>
                  <TableHead className="text-right font-semibold">العارض</TableHead>
                  <TableHead className="text-right font-semibold">تاريخ الحجز</TableHead>
                  <TableHead className="text-right font-semibold">المبلغ</TableHead>
                  <TableHead className="text-right font-semibold">الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {resLoading ? [1,2,3].map(i => (
                  <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-10 w-full" /></TableCell></TableRow>
                )) : reservations?.items?.length ? reservations.items.map(r => (
                  <TableRow key={r.reservationID} className="hover:bg-secondary/20">
                    <TableCell className="font-medium text-indigo-600">{r.boothNumber}</TableCell>
                    <TableCell>{r.exhibitorName}</TableCell>
                    <TableCell>{r.reservationDate ? new Date(r.reservationDate).toLocaleDateString('ar-SA') : "-"}</TableCell>
                    <TableCell>{r.totalAmount?.toLocaleString()} {r.currencyCode || "ر.س"}</TableCell>
                    <TableCell>{getResStatus(r.status)}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">لا توجد حجوزات</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

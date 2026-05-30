import { useParams, useLocation } from "wouter";
import {
  useGetExhibition, getGetExhibitionQueryKey,
  useGetExhibitionStats, getGetExhibitionStatsQueryKey,
  useGetExhibitionSchedule, getGetExhibitionScheduleQueryKey,
  useGetBooths, getGetBoothsQueryKey,
  useGetReservations, getGetReservationsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  ArrowRight, Calendar, MapPin, Box, Users, DollarSign,
  Clock, CheckCircle, XCircle, LayoutDashboard, TrendingUp,
} from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function ExhibitionDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const numId = Number(id);

  const { data: exh, isLoading: exhLoading } = useGetExhibition(numId, { query: { queryKey: getGetExhibitionQueryKey(numId) } });
  const { data: stats, isLoading: statsLoading } = useGetExhibitionStats(numId, { query: { queryKey: getGetExhibitionStatsQueryKey(numId) } });
  const { data: schedule, isLoading: scheduleLoading } = useGetExhibitionSchedule(numId, { query: { queryKey: getGetExhibitionScheduleQueryKey(numId) } });
  const { data: booths, isLoading: boothsLoading } = useGetBooths({ exhibitionId: numId }, { query: { queryKey: getGetBoothsQueryKey({ exhibitionId: numId }) } });
  const { data: reservations, isLoading: resLoading } = useGetReservations({ exhibitionId: numId } as any, { query: { queryKey: getGetReservationsQueryKey({ exhibitionId: numId } as any) } });

  const getStatusBadge = (status?: number) => {
    const map: Record<number, { label: string; cls: string }> = {
      0: { label: "مسودة", cls: "bg-gray-100 text-gray-800" },
      1: { label: "نشط", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
      2: { label: "مكتمل", cls: "bg-blue-100 text-blue-800 border-blue-200" },
      3: { label: "ملغي", cls: "bg-red-100 text-red-800 border-red-200" },
    };
    const s = map[status ?? 0];
    return <Badge variant="outline" className={s?.cls}>{s?.label}</Badge>;
  };

  const getBoothStatus = (s?: number) => {
    const map: Record<number, { label: string; cls: string }> = { 0: { label: "متاح", cls: "bg-emerald-100 text-emerald-800" }, 1: { label: "محجوز", cls: "bg-amber-100 text-amber-800" }, 2: { label: "مشغول", cls: "bg-blue-100 text-blue-800" }, 3: { label: "صيانة", cls: "bg-gray-100 text-gray-800" } };
    const item = map[s ?? 0];
    return <Badge className={`${item?.cls} hover:${item?.cls}`}>{item?.label}</Badge>;
  };

  const getResStatus = (s?: number) => {
    const map: Record<number, { label: string; cls: string }> = { 0: { label: "قيد الانتظار", cls: "bg-amber-100 text-amber-800" }, 1: { label: "مؤكد", cls: "bg-emerald-100 text-emerald-800" }, 2: { label: "ملغي", cls: "bg-red-100 text-red-800" } };
    const item = map[s ?? 0];
    return <Badge className={`${item?.cls} hover:${item?.cls}`}>{item?.label}</Badge>;
  };

  const pieData = stats?.reservationsByStatus?.map((d: any) => ({ name: d.label, value: d.value })) ?? [];
  const PIE_COLORS = ["#f59e0b", "#10b981", "#ef4444"];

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
            <h1 className="text-2xl font-bold">{exh?.nameAr || exh?.name}</h1>
            {getStatusBadge(exh?.status)}
          </div>
          {exh?.name && exh?.nameAr && <p className="text-sm text-muted-foreground mt-0.5">{exh.name}</p>}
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
      {statsLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground">إجمالي الأجنحة</span>
                <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center">
                  <Box className="w-4 h-4 text-indigo-600" />
                </div>
              </div>
              <p className="text-3xl font-bold text-foreground">{stats.totalBooths ?? 0}</p>
              <p className="text-xs text-emerald-600 mt-1">{stats.availableBooths ?? 0} متاح</p>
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
              <p className="text-3xl font-bold text-foreground">{stats.totalExhibitors ?? 0}</p>
              <p className="text-xs text-muted-foreground mt-1">شركة مشاركة</p>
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
              <p className="text-3xl font-bold text-foreground">{stats.totalVisitors ?? 0}</p>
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
              <p className="text-2xl font-bold text-foreground">{(stats.totalRevenue ?? 0).toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-1">ريال سعودي</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue="booths" dir="rtl">
        <TabsList className="bg-secondary/50 w-full sm:w-auto grid grid-cols-3 sm:inline-flex">
          <TabsTrigger value="booths">الأجنحة ({booths?.data?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="schedule">الجدول الزمني ({schedule?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="reservations">الحجوزات ({reservations?.data?.length ?? 0})</TabsTrigger>
        </TabsList>

        {/* Booths tab */}
        <TabsContent value="booths" className="mt-4">
          <Card className="border border-border overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead className="text-right font-semibold">رقم الجناح</TableHead>
                  <TableHead className="text-right font-semibold">القاعة</TableHead>
                  <TableHead className="text-right font-semibold">المساحة</TableHead>
                  <TableHead className="text-right font-semibold">السعر</TableHead>
                  <TableHead className="text-right font-semibold">الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {boothsLoading ? [1,2,3].map(i => (
                  <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-10 w-full" /></TableCell></TableRow>
                )) : booths?.data?.length ? booths.data.map(b => (
                  <TableRow key={b.id} className="hover:bg-secondary/20">
                    <TableCell className="font-medium text-indigo-600">{b.number}</TableCell>
                    <TableCell>{b.hallName || "-"}</TableCell>
                    <TableCell dir="ltr" className="text-right">{b.area} m²</TableCell>
                    <TableCell>{b.price?.toLocaleString()} ر.س</TableCell>
                    <TableCell>{getBoothStatus(b.status)}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">لا توجد أجنحة</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Card>

          {/* Booth occupancy chart */}
          {stats && pieData.length > 0 && (
            <Card className="mt-4 border border-border">
              <CardHeader className="pb-0">
                <CardTitle className="text-base">توزيع حالة الحجوزات</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {pieData.map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v: any) => [v, "حجز"]} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Schedule tab */}
        <TabsContent value="schedule" className="mt-4">
          {scheduleLoading ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-lg" />)}</div>
          ) : schedule?.length ? (
            <div className="space-y-3">
              {schedule.map((item: any) => (
                <Card key={item.id} className="border border-border hover:border-indigo-200 transition-colors">
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-5 h-5 text-indigo-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-foreground">{item.titleAr || item.title}</h4>
                      {item.location && <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1"><MapPin className="w-3 h-3" />{item.location}</p>}
                    </div>
                    <div className="text-left shrink-0 text-sm text-muted-foreground" dir="ltr">
                      <div>{new Date(item.startTime).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' })}</div>
                      <div>{new Date(item.startTime).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })} - {new Date(item.endTime).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</div>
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
                )) : reservations?.data?.length ? reservations.data.map(r => (
                  <TableRow key={r.id} className="hover:bg-secondary/20">
                    <TableCell className="font-medium text-indigo-600">{r.boothNumber}</TableCell>
                    <TableCell>{r.exhibitorName}</TableCell>
                    <TableCell>{new Date(r.reservationDate!).toLocaleDateString('ar-SA')}</TableCell>
                    <TableCell>{r.totalAmount?.toLocaleString()} ر.س</TableCell>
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

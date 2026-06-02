import {
  useGetExhibitions, getGetExhibitionsQueryKey,
  useGetReservations, getGetReservationsQueryKey,
  useGetVisitors, getGetVisitorsQueryKey,
  useGetFinancialReport, getGetFinancialReportQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Store, Users, UserCheck, DollarSign, Calendar, Box, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function Dashboard() {
  const { data: exhibitions, isLoading: exhLoading } = useGetExhibitions({ pageSize: 100 }, { query: { queryKey: getGetExhibitionsQueryKey({ pageSize: 100 }) } });
  const { data: reservations, isLoading: resLoading } = useGetReservations({ pageSize: 5 }, { query: { queryKey: getGetReservationsQueryKey({ pageSize: 5 }) } });
  const { data: visitors, isLoading: visLoading } = useGetVisitors({ pageSize: 1 }, { query: { queryKey: getGetVisitorsQueryKey({ pageSize: 1 }) } });
  const { data: report, isLoading: reportLoading } = useGetFinancialReport({}, { query: { queryKey: getGetFinancialReportQueryKey({}) } });

  const isLoading = exhLoading || resLoading || visLoading || reportLoading;

  const activeExhibitions = exhibitions?.items?.filter(e => e.status === "Active") ?? [];
  const totalBooths = exhibitions?.items?.reduce((s, e) => s + (e.totalBooths ?? 0), 0) ?? 0;
  const reservedBooths = exhibitions?.items?.reduce((s, e) => s + (e.reservedBooths ?? 0), 0) ?? 0;

  const pieData = [
    { name: 'محجوز', value: reservedBooths, color: '#6366f1' },
    { name: 'متاح', value: Math.max(0, totalBooths - reservedBooths), color: '#e2e8f0' },
  ];

  const getStatusBadge = (status?: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      Draft: { label: "مسودة", cls: "bg-gray-100 text-gray-700" },
      Active: { label: "نشط", cls: "bg-emerald-100 text-emerald-800" },
      Completed: { label: "مكتمل", cls: "bg-blue-100 text-blue-800" },
      Cancelled: { label: "ملغي", cls: "bg-red-100 text-red-800" },
    };
    const s = map[status ?? "Draft"] ?? { label: status || "", cls: "bg-gray-100 text-gray-700" };
    return <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${s.cls}`}>{s.label}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[350px] w-full rounded-xl" />
          <Skeleton className="h-[350px] w-full rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-0 shadow-sm overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-500" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">المعارض النشطة</CardTitle>
            <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center">
              <Store className="h-4 w-4 text-indigo-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activeExhibitions.length}</div>
            <p className="text-xs text-muted-foreground mt-1">من إجمالي {exhibitions?.totalCount ?? 0} معرض</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-purple-500 to-pink-500" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي الأجنحة</CardTitle>
            <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center">
              <Box className="h-4 w-4 text-purple-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalBooths}</div>
            <p className="text-xs text-emerald-600 mt-1">{reservedBooths} محجوز</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-blue-500 to-cyan-500" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي الزوار</CardTitle>
            <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
              <UserCheck className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{visitors?.totalCount?.toLocaleString() ?? 0}</div>
            <p className="text-xs text-muted-foreground mt-1">زائر مسجل</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي الإيرادات</CardTitle>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center">
              <DollarSign className="h-4 w-4 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{report?.totalRevenue?.toLocaleString() ?? 0} <span className="text-sm font-normal text-muted-foreground">{report?.currencyCode || "ر.س"}</span></div>
            <p className="text-xs text-emerald-600 mt-1">{report?.totalPaid?.toLocaleString() ?? 0} محصّل</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Booth occupancy donut */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              إشغال الأجنحة
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[270px] relative flex items-center justify-center">
            {totalBooths > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={75} outerRadius={100} paddingAngle={4} dataKey="value">
                      {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <RechartsTooltip formatter={(v: any, n: any) => [v, n]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-bold">{totalBooths > 0 ? Math.round((reservedBooths / totalBooths) * 100) : 0}%</span>
                  <span className="text-sm text-muted-foreground">مشغول</span>
                </div>
              </>
            ) : (
              <div className="text-center text-muted-foreground">
                <Box className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>لا توجد بيانات أجنحة</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Financial summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-indigo-500" />
              ملخص المالية
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[270px]">
            {report ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { label: "الإيرادات", value: report.totalRevenue ?? 0 },
                  { label: "المحصّل", value: report.totalPaid ?? 0 },
                  { label: "المعلّق", value: report.totalPending ?? 0 },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <RechartsTooltip cursor={{ fill: 'rgba(99,102,241,0.05)' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                  <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm">لا توجد بيانات مالية</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent reservations */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-500" />
              أحدث الحجوزات
            </CardTitle>
          </CardHeader>
          <CardContent>
            {reservations?.items?.length ? (
              <div className="space-y-3">
                {reservations.items.map(res => (
                  <div key={res.reservationID} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{res.exhibitorName}</p>
                      <p className="text-xs text-muted-foreground">{res.exhibitionName} — جناح {res.boothNumber}</p>
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-indigo-600">{res.totalAmount?.toLocaleString()} <span className="text-xs text-muted-foreground">{res.currencyCode}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-4 text-muted-foreground text-sm">لا توجد حجوزات حديثة</div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming exhibitions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-500" />
              المعارض القادمة
            </CardTitle>
          </CardHeader>
          <CardContent>
            {exhibitions?.items?.filter(e => e.status === "Draft" || e.status === "Active").slice(0, 5).length ? (
              <div className="space-y-3">
                {exhibitions.items.filter(e => e.status === "Draft" || e.status === "Active").slice(0, 5).map(exh => (
                  <div key={exh.exhibitionID} className="flex flex-col p-3 border border-border rounded-lg">
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-semibold text-sm">{exh.name}</p>
                      {getStatusBadge(exh.status)}
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground gap-2">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(exh.startDate!).toLocaleDateString('ar-SA')} — {new Date(exh.endDate!).toLocaleDateString('ar-SA')}</span>
                    </div>
                    {exh.venueName && <p className="text-xs text-indigo-600 mt-1">{exh.venueName}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-4 text-muted-foreground text-sm">لا توجد معارض قادمة</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

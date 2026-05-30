import { useGetDashboardStats, getGetDashboardStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Store, Users, UserCheck, DollarSign, Calendar } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats({ query: { queryKey: getGetDashboardStatsQueryKey() } });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[400px] w-full rounded-xl" />
          <Skeleton className="h-[400px] w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!stats) return <div className="text-center p-8 text-muted-foreground">لا تتوفر بيانات</div>;

  const pieData = [
    { name: 'مشغول', value: stats.occupiedBooths || 0, color: '#10b981' },
    { name: 'متاح', value: (stats.totalBooths || 0) - (stats.occupiedBooths || 0), color: '#e2e8f0' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">المعارض النشطة</CardTitle>
            <Store className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeExhibitions}</div>
            <p className="text-xs text-muted-foreground mt-1">من إجمالي {stats.totalExhibitions} معرض</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">إجمالي العارضين</CardTitle>
            <Users className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalExhibitors}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الزوار</CardTitle>
            <UserCheck className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalVisitors}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الإيرادات</CardTitle>
            <DollarSign className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRevenue?.toLocaleString()} ر.س</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>الإيرادات (آخر 6 أشهر)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {stats.revenueChart && stats.revenueChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.revenueChart}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <RechartsTooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                  <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
               <div className="h-full flex items-center justify-center text-muted-foreground text-sm">لا توجد بيانات للإيرادات</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>إشغال الأجنحة</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-foreground">{stats.occupiedBooths}</span>
              <span className="text-sm text-muted-foreground">مشغول</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>أحدث الحجوزات</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recentReservations?.length ? (
              <div className="space-y-4">
                {stats.recentReservations.map(res => (
                  <div key={res.id} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                    <div>
                      <p className="font-medium">{res.exhibitorName}</p>
                      <p className="text-xs text-muted-foreground">{res.exhibitionName} - جناح {res.boothNumber}</p>
                    </div>
                    <div className="text-sm font-semibold">{res.totalAmount?.toLocaleString()} ر.س</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-4 text-muted-foreground">لا توجد حجوزات حديثة</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>المعارض القادمة</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.upcomingExhibitions?.length ? (
              <div className="space-y-4">
                {stats.upcomingExhibitions.map(exh => (
                  <div key={exh.id} className="flex flex-col p-3 border border-border rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                       <p className="font-semibold text-primary">{exh.nameAr || exh.name}</p>
                       <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full">{exh.venueName}</span>
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground gap-2">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(exh.startDate!).toLocaleDateString('ar-SA')} - {new Date(exh.endDate!).toLocaleDateString('ar-SA')}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-4 text-muted-foreground">لا توجد معارض قادمة</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

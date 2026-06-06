import {
  useGetDashboardStats, getGetDashboardStatsQueryKey,
  useGetDashboardRecentActivity, getGetDashboardRecentActivityQueryKey,
  useGetDashboardRevenueChart, getGetDashboardRevenueChartQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  CalendarDays, Users, LayoutGrid, Banknote, TrendingUp,
  Clock, CheckCircle2, AlertCircle
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from "recharts";

function StatCard({ title, value, sub, icon: Icon, trend }: { title: string; value: string | number; sub?: string; icon: any; trend?: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
          <Icon className="h-4 w-4 text-primary" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold" data-testid={`stat-${title.toLowerCase().replace(/\s+/g, "-")}`}>{value}</div>
        {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
        {trend && <p className="text-xs text-green-600 mt-1 flex items-center gap-1"><TrendingUp className="w-3 h-3" />{trend}</p>}
      </CardContent>
    </Card>
  );
}

const ACTIVITY_ICONS: Record<string, any> = {
  created: CheckCircle2,
  updated: Clock,
  cancelled: AlertCircle,
  default: Clock,
};

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({
    query: { queryKey: getGetDashboardStatsQueryKey() }
  });
  const { data: activity, isLoading: activityLoading } = useGetDashboardRecentActivity(
    { limit: 8 },
    { query: { queryKey: getGetDashboardRecentActivityQueryKey({ limit: 8 }) } }
  );
  const { data: revenueChart, isLoading: chartLoading } = useGetDashboardRevenueChart(
    { period: "6m" },
    { query: { queryKey: getGetDashboardRevenueChartQueryKey({ period: "6m" }) } }
  );

  const s = stats as any;
  const chartData = Array.isArray(revenueChart) ? revenueChart : [];
  const activityItems = Array.isArray(activity) ? activity : ((activity as any)?.items || []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">Exhibition command center — live overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {statsLoading ? Array.from({ length: 8 }).map((_, i) => (
          <Card key={i}><CardContent className="pt-6"><Skeleton className="h-16 w-full" /></CardContent></Card>
        )) : <>
          <StatCard title="Active Exhibitions" value={s?.activeExhibitions ?? 0} sub={`${s?.totalExhibitions ?? 0} total`} icon={CalendarDays} />
          <StatCard title="Total Exhibitors" value={s?.totalExhibitors ?? 0} icon={Users} />
          <StatCard title="Booth Occupancy" value={`${Math.round(s?.occupancyRate ?? 0)}%`} sub={`${s?.occupiedBooths ?? 0} / ${s?.totalBooths ?? 0} booths`} icon={LayoutGrid} />
          <StatCard title="Total Revenue" value={`${s?.currencyCode || ""} ${(s?.totalRevenue ?? 0).toLocaleString()}`} sub={`Pending: ${s?.currencyCode || ""} ${(s?.pendingRevenue ?? 0).toLocaleString()}`} icon={Banknote} trend="This period" />
          <StatCard title="Total Visitors" value={s?.totalVisitors ?? 0} icon={Users} />
          <StatCard title="Pending Reservations" value={s?.pendingReservations ?? 0} icon={Clock} />
          <StatCard title="Total Booths" value={s?.totalBooths ?? 0} icon={LayoutGrid} />
          <StatCard title="Available Booths" value={(s?.totalBooths ?? 0) - (s?.occupiedBooths ?? 0)} icon={CalendarDays} />
        </>}
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Revenue Trend (6 months)</CardTitle>
          </CardHeader>
          <CardContent>
            {chartLoading ? <Skeleton className="h-[220px] w-full" /> : chartData.length === 0 ? (
              <div className="h-[220px] flex items-center justify-center text-muted-foreground text-sm">No chart data available</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(221.2, 83.2%, 53.3%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(221.2, 83.2%, 53.3%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                  <YAxis className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px", fontSize: 12 }}
                    formatter={(v: any) => [Number(v).toLocaleString(), "Revenue"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(221.2, 83.2%, 53.3%)"
                    strokeWidth={2}
                    fill="url(#revGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {activityLoading ? (
              <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : activityItems.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">No recent activity</div>
            ) : (
              <div className="space-y-3">
                {activityItems.map((item: any, i: number) => {
                  const IconComp = ACTIVITY_ICONS[item.actionType?.toLowerCase()] || ACTIVITY_ICONS.default;
                  return (
                    <div key={i} className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        <IconComp className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-none truncate">{item.description || item.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {item.timestamp ? new Date(item.timestamp).toLocaleString() : item.relativeTime || ""}
                        </p>
                      </div>
                      {item.entityType && (
                        <Badge variant="outline" className="text-xs shrink-0">{item.entityType}</Badge>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Occupancy Bar Chart */}
      {!statsLoading && s && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Booth Status Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={[
                { name: "Occupied", value: s.occupiedBooths ?? 0 },
                { name: "Available", value: (s.totalBooths ?? 0) - (s.occupiedBooths ?? 0) },
                { name: "Pending", value: s.pendingReservations ?? 0 },
              ]} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" horizontal={false} />
                <XAxis type="number" className="text-xs" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" className="text-xs" tick={{ fontSize: 11 }} width={70} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px", fontSize: 12 }}
                />
                <Bar dataKey="value" fill="hsl(221.2, 83.2%, 53.3%)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

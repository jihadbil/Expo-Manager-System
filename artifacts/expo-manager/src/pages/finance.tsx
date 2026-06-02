import {
  useGetInvoices, getGetInvoicesQueryKey,
  useGetFinancialReport, getGetFinancialReportQueryKey,
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Receipt, CreditCard, TrendingUp, AlertCircle } from "lucide-react";

export default function Finance() {
  const { data: invoices, isLoading: invoicesLoading } = useGetInvoices({}, { query: { queryKey: getGetInvoicesQueryKey({}) } });
  const { data: report, isLoading: reportLoading } = useGetFinancialReport({}, { query: { queryKey: getGetFinancialReportQueryKey({}) } });

  const getInvoiceStatus = (status?: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      Draft: { label: "مسودة", cls: "bg-gray-100 text-gray-800" },
      Sent: { label: "مُرسل", cls: "bg-blue-100 text-blue-800" },
      Paid: { label: "مدفوع", cls: "bg-emerald-100 text-emerald-800" },
      Overdue: { label: "متأخر", cls: "bg-red-100 text-red-800" },
      Cancelled: { label: "ملغي", cls: "bg-gray-200 text-gray-500" },
      PartiallyPaid: { label: "مدفوع جزئياً", cls: "bg-amber-100 text-amber-800" },
    };
    const item = map[status ?? "Draft"] ?? { label: status || "مسودة", cls: "bg-gray-100 text-gray-800" };
    return <Badge className={`${item.cls} hover:${item.cls}`}>{item.label}</Badge>;
  };

  const chartData = report ? [
    { label: "الإيرادات", value: report.totalRevenue ?? 0 },
    { label: "المحصّل", value: report.totalPaid ?? 0 },
    { label: "المعلّق", value: report.totalPending ?? 0 },
  ] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">المالية</h1>
        <p className="text-muted-foreground text-sm">إدارة الفواتير والتقارير المالية</p>
      </div>

      <Tabs defaultValue="invoices" className="w-full" dir="rtl">
        <TabsList className="grid w-[280px] grid-cols-2 mb-6 bg-secondary/50">
          <TabsTrigger value="invoices" className="data-[state=active]:bg-white">الفواتير</TabsTrigger>
          <TabsTrigger value="reports" className="data-[state=active]:bg-white">التقارير</TabsTrigger>
        </TabsList>

        <TabsContent value="invoices" className="space-y-4">
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead className="text-right font-semibold">رقم الفاتورة</TableHead>
                  <TableHead className="text-right font-semibold">العارض</TableHead>
                  <TableHead className="text-right font-semibold">المعرض</TableHead>
                  <TableHead className="text-right font-semibold">تاريخ الاستحقاق</TableHead>
                  <TableHead className="text-right font-semibold">الإجمالي</TableHead>
                  <TableHead className="text-right font-semibold">المدفوع</TableHead>
                  <TableHead className="text-right font-semibold">الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoicesLoading ? (
                  [1,2,3,4].map(i => <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-10 w-full" /></TableCell></TableRow>)
                ) : invoices?.items?.length ? (
                  invoices.items.map(inv => (
                    <TableRow key={inv.invoiceID} className="hover:bg-secondary/20">
                      <TableCell className="font-medium text-indigo-600">{inv.invoiceNumber}</TableCell>
                      <TableCell>{inv.exhibitorName}</TableCell>
                      <TableCell>{inv.exhibitionName}</TableCell>
                      <TableCell>{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('ar-SA') : "-"}</TableCell>
                      <TableCell>{inv.totalAmount?.toLocaleString()} {inv.currencySymbol || "ر.س"}</TableCell>
                      <TableCell className="text-emerald-700">{inv.paidAmount?.toLocaleString() ?? 0} {inv.currencySymbol || "ر.س"}</TableCell>
                      <TableCell>{getInvoiceStatus(inv.status)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={7} className="text-center py-10 text-muted-foreground">لا توجد فواتير</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          {reportLoading ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[1,2,3].map(i => <Skeleton key={i} className="h-32" />)}
              </div>
              <Skeleton className="h-80 w-full" />
            </div>
          ) : report ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                      إجمالي الإيرادات <Receipt className="h-4 w-4 text-indigo-500" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-indigo-600">{report.totalRevenue?.toLocaleString() ?? 0} <span className="text-sm font-normal text-muted-foreground">{report.currencyCode}</span></div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                      المحصّل <CreditCard className="h-4 w-4 text-emerald-500" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-emerald-600">{report.totalPaid?.toLocaleString() ?? 0} <span className="text-sm font-normal text-muted-foreground">{report.currencyCode}</span></div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                      المعلّق <AlertCircle className="h-4 w-4 text-amber-500" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-amber-600">{report.totalPending?.toLocaleString() ?? 0} <span className="text-sm font-normal text-muted-foreground">{report.currencyCode}</span></div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                      الحجوزات <TrendingUp className="h-4 w-4 text-blue-500" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{report.totalReservations ?? 0}</div>
                    <p className="text-xs text-muted-foreground mt-1">حجز</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                      الزوار <TrendingUp className="h-4 w-4 text-purple-500" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{report.totalVisitors ?? 0}</div>
                    <p className="text-xs text-muted-foreground mt-1">زائر</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                      نسبة الإشغال <TrendingUp className="h-4 w-4 text-emerald-500" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-emerald-600">{((report.occupancyRate ?? 0) * 100).toFixed(1)}%</div>
                    <p className="text-xs text-muted-foreground mt-1">من {report.totalBooths ?? 0} جناح</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>ملخص مالي</CardTitle>
                </CardHeader>
                <CardContent className="h-[320px]">
                  {chartData.some(d => d.value > 0) ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="label" axisLine={false} tickLine={false} />
                        <YAxis axisLine={false} tickLine={false} />
                        <RechartsTooltip cursor={{ fill: 'rgba(99,102,241,0.05)' }} contentStyle={{ borderRadius: '8px' }} />
                        <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">لا توجد بيانات مالية</div>
                  )}
                </CardContent>
              </Card>
            </>
          ) : (
            <div className="text-center p-12 text-muted-foreground">لا تتوفر تقارير مالية</div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

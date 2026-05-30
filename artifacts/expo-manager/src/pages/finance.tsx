import { useGetInvoices, getGetInvoicesQueryKey, useGetPayments, getGetPaymentsQueryKey, useGetFinancialSummary, getGetFinancialSummaryQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { Receipt, CreditCard, PieChart } from "lucide-react";

export default function Finance() {
  const { data: invoices, isLoading: invoicesLoading } = useGetInvoices({}, { query: { queryKey: getGetInvoicesQueryKey({}) } });
  const { data: payments, isLoading: paymentsLoading } = useGetPayments({}, { query: { queryKey: getGetPaymentsQueryKey({}) } });
  const { data: summary, isLoading: summaryLoading } = useGetFinancialSummary({}, { query: { queryKey: getGetFinancialSummaryQueryKey({}) } });

  const getInvoiceStatus = (status?: number) => {
    switch(status) {
      case 0: return <Badge className="bg-gray-100 text-gray-800">مسودة</Badge>;
      case 1: return <Badge className="bg-blue-100 text-blue-800">مُرسل</Badge>;
      case 2: return <Badge className="bg-emerald-100 text-emerald-800">مدفوع</Badge>;
      case 3: return <Badge className="bg-red-100 text-red-800">متأخر</Badge>;
      case 4: return <Badge className="bg-gray-200 text-gray-500">ملغي</Badge>;
      default: return null;
    }
  };

  const getPaymentStatus = (status?: number) => {
    switch(status) {
      case 0: return <Badge className="bg-amber-100 text-amber-800">قيد الانتظار</Badge>;
      case 1: return <Badge className="bg-emerald-100 text-emerald-800">مكتمل</Badge>;
      case 2: return <Badge className="bg-red-100 text-red-800">فشل</Badge>;
      case 3: return <Badge className="bg-gray-100 text-gray-800">مسترجع</Badge>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">المالية</h1>
        <p className="text-muted-foreground text-sm">إدارة الفواتير والمدفوعات والتقارير المالية</p>
      </div>

      <Tabs defaultValue="invoices" className="w-full" dir="rtl">
        <TabsList className="grid w-[400px] grid-cols-3 mb-6 bg-secondary/50">
          <TabsTrigger value="invoices" className="data-[state=active]:bg-white">الفواتير</TabsTrigger>
          <TabsTrigger value="payments" className="data-[state=active]:bg-white">المدفوعات</TabsTrigger>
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
                  <TableHead className="text-right font-semibold">المبلغ</TableHead>
                  <TableHead className="text-right font-semibold">الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoicesLoading ? (
                  [1,2,3,4].map(i => <TableRow key={i}><TableCell colSpan={6}><Skeleton className="h-10 w-full" /></TableCell></TableRow>)
                ) : invoices?.data?.length ? (
                  invoices.data.map(inv => (
                    <TableRow key={inv.id}>
                      <TableCell className="font-medium text-indigo-600">{inv.invoiceNumber}</TableCell>
                      <TableCell>{inv.exhibitorName}</TableCell>
                      <TableCell>{inv.exhibitionName}</TableCell>
                      <TableCell>{new Date(inv.dueDate!).toLocaleDateString('ar-SA')}</TableCell>
                      <TableCell>{inv.totalAmount?.toLocaleString()} ر.س</TableCell>
                      <TableCell>{getInvoiceStatus(inv.status)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={6} className="text-center py-8">لا توجد فواتير</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="payments" className="space-y-4">
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead className="text-right font-semibold">رقم الفاتورة</TableHead>
                  <TableHead className="text-right font-semibold">تاريخ الدفع</TableHead>
                  <TableHead className="text-right font-semibold">طريقة الدفع</TableHead>
                  <TableHead className="text-right font-semibold">المبلغ</TableHead>
                  <TableHead className="text-right font-semibold">الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentsLoading ? (
                  [1,2,3,4].map(i => <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-10 w-full" /></TableCell></TableRow>)
                ) : payments?.data?.length ? (
                  payments.data.map(pay => (
                    <TableRow key={pay.id}>
                      <TableCell className="font-medium text-indigo-600">{pay.invoiceNumber}</TableCell>
                      <TableCell>{new Date(pay.paymentDate!).toLocaleDateString('ar-SA')}</TableCell>
                      <TableCell className="capitalize">{pay.method}</TableCell>
                      <TableCell>{pay.amount?.toLocaleString()} ر.س</TableCell>
                      <TableCell>{getPaymentStatus(pay.status)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={5} className="text-center py-8">لا توجد مدفوعات</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          {summaryLoading ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[1,2,3,4].map(i => <Skeleton key={i} className="h-32" />)}
              </div>
              <Skeleton className="h-80 w-full" />
            </div>
          ) : summary ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                      إجمالي الإيرادات <Receipt className="h-4 w-4 text-indigo-500" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-indigo-600">{summary.totalRevenue?.toLocaleString()} ر.س</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                      المدفوعات المحصلة <CreditCard className="h-4 w-4 text-emerald-500" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-emerald-600">{summary.totalPaid?.toLocaleString()} ر.س</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                      المبالغ المعلقة <PieChart className="h-4 w-4 text-amber-500" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-amber-600">{summary.totalPending?.toLocaleString()} ر.س</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                      المبالغ المتأخرة <Receipt className="h-4 w-4 text-red-500" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-red-600">{summary.totalOverdue?.toLocaleString()} ر.س</div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>الإيرادات الشهرية</CardTitle>
                </CardHeader>
                <CardContent className="h-[350px]">
                  {summary.monthlyRevenue && summary.monthlyRevenue.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={summary.monthlyRevenue}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="label" axisLine={false} tickLine={false} />
                        <YAxis axisLine={false} tickLine={false} />
                        <RechartsTooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px' }} />
                        <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">لا توجد بيانات مخطط</div>
                  )}
                </CardContent>
              </Card>
            </>
          ) : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}

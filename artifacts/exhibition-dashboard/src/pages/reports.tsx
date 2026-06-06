import { useState } from "react";
import {
  useGetFinancialReport, getGetFinancialReportQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, DollarSign, FileText, Download } from "lucide-react";

export default function Reports() {
  const today = new Date();
  const firstOfYear = `${today.getFullYear()}-01-01`;
  const todayStr = today.toISOString().slice(0, 10);
  const [fromDate, setFromDate] = useState(firstOfYear);
  const [toDate, setToDate] = useState(todayStr);
  const [applied, setApplied] = useState({ from: firstOfYear, to: todayStr });

  const params = { from: applied.from || undefined, to: applied.to || undefined };
  const { data: report, isLoading } = useGetFinancialReport(params, {
    query: { queryKey: getGetFinancialReportQueryKey(params) }
  });

  const r = report as any;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Financial Reports</h2>
          <p className="text-muted-foreground">Revenue and financial performance overview</p>
        </div>
        <Button variant="outline" data-testid="button-export-report">
          <Download className="w-4 h-4 mr-2" />Export
        </Button>
      </div>

      <div className="flex items-end gap-4 flex-wrap bg-card border rounded-lg p-4">
        <div className="space-y-1">
          <Label>From</Label>
          <Input data-testid="input-report-from" type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label>To</Label>
          <Input data-testid="input-report-to" type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
        </div>
        <Button data-testid="button-apply-report-filter" onClick={() => setApplied({ from: fromDate, to: toDate })}>Apply Filter</Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Card key={i}><CardContent className="pt-6"><Skeleton className="h-16 w-full" /></CardContent></Card>)}
        </div>
      ) : r ? (
        <>
          <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle></CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-revenue">{r.currencyCode} {r.totalRevenue?.toLocaleString() || 0}</div>
                <div className="flex items-center gap-1 text-xs text-green-600 mt-1"><TrendingUp className="w-3 h-3" />{r.revenueGrowth ? `${r.revenueGrowth > 0 ? "+" : ""}${r.revenueGrowth}%` : "—"}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Total Invoiced</CardTitle></CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{r.currencyCode} {r.totalInvoiced?.toLocaleString() || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">{r.invoiceCount || 0} invoices</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Outstanding</CardTitle></CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{r.currencyCode} {r.outstandingAmount?.toLocaleString() || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">{r.unpaidCount || 0} unpaid</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Payments Received</CardTitle></CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{r.currencyCode} {r.paymentsReceived?.toLocaleString() || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">{r.paymentCount || 0} payments</p>
              </CardContent>
            </Card>
          </div>

          {r.monthlyBreakdown?.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Monthly Revenue</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={r.monthlyBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" className="text-xs fill-muted-foreground" />
                    <YAxis className="text-xs fill-muted-foreground" />
                    <Tooltip
                      contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "6px" }}
                      formatter={(v: any) => [`${r.currencyCode} ${Number(v).toLocaleString()}`, "Revenue"]}
                    />
                    <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {r.topExhibitions?.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Top Exhibitions by Revenue</CardTitle></CardHeader>
              <CardContent className="p-0">
                <table className="w-full text-sm">
                  <thead><tr className="border-b"><th className="text-left p-4 font-medium text-muted-foreground">Exhibition</th><th className="text-right p-4 font-medium text-muted-foreground">Revenue</th></tr></thead>
                  <tbody>
                    {r.topExhibitions.map((ex: any, i: number) => (
                      <tr key={i} className="border-b last:border-0">
                        <td className="p-4 font-medium">{ex.exhibitionName}</td>
                        <td className="p-4 text-right">{r.currencyCode} {ex.revenue?.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>No report data for the selected period.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

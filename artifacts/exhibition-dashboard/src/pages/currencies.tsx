import { useState } from "react";
import {
  useGetCurrencies, getGetCurrenciesQueryKey,
  useCreateCurrency,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, DollarSign } from "lucide-react";
import { toast } from "sonner";

export default function Currencies() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ code: "", name: "", symbol: "", exchangeRate: "" });
  const qc = useQueryClient();

  const { data, isLoading } = useGetCurrencies({ query: { queryKey: getGetCurrenciesQueryKey() } });
  const createMutation = useCreateCurrency();
  const invalidate = () => qc.invalidateQueries({ queryKey: getGetCurrenciesQueryKey() });

  const items = Array.isArray(data) ? data : ((data as any)?.items || []);
  const f = (k: string) => ({ value: (form as any)[k] || "", onChange: (e: any) => setForm({ ...form, [k]: e.target.value }) });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Currencies</h2>
          <p className="text-muted-foreground">Manage supported currencies and exchange rates</p>
        </div>
        <Button data-testid="button-add-currency" onClick={() => setDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />Add Currency
        </Button>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Symbol</TableHead>
                <TableHead>Exchange Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>{Array.from({ length: 4 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>
              )) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">
                    <DollarSign className="w-8 h-8 mx-auto mb-2 opacity-30" />No currencies configured
                  </TableCell>
                </TableRow>
              ) : items.map((c: any, i: number) => (
                <TableRow key={c.code || i} data-testid={`row-currency-${c.code}`}>
                  <TableCell className="font-mono font-bold">{c.code}</TableCell>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>{c.symbol}</TableCell>
                  <TableCell>{c.exchangeRate?.toFixed(4)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Add Currency</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label>Code</Label><Input data-testid="input-currency-code" placeholder="e.g. USD" {...f("code")} /></div>
              <div className="space-y-1"><Label>Symbol</Label><Input placeholder="e.g. $" {...f("symbol")} /></div>
              <div className="space-y-1 col-span-2"><Label>Name</Label><Input placeholder="e.g. US Dollar" {...f("name")} /></div>
              <div className="space-y-1 col-span-2"><Label>Exchange Rate</Label><Input type="number" step="0.0001" placeholder="1.0000" {...f("exchangeRate")} /></div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button data-testid="button-save-currency" disabled={createMutation.isPending} onClick={() => {
              createMutation.mutate({ data: { ...form, exchangeRate: Number(form.exchangeRate) } }, {
                onSuccess: () => { toast.success("Currency added"); setDialogOpen(false); setForm({ code: "", name: "", symbol: "", exchangeRate: "" }); invalidate(); },
                onError: (e: any) => toast.error(e?.message || "Failed"),
              });
            }}>{createMutation.isPending ? "Adding..." : "Add Currency"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

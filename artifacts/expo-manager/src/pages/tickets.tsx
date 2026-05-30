import { useGetTickets, getGetTicketsQueryKey, useScanTicket } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Search, QrCode } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function Tickets() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useGetTickets({ search }, { query: { queryKey: getGetTicketsQueryKey({ search }) } });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const scanMutation = useScanTicket({
    mutation: {
      onSuccess: (res) => {
        if (res.valid) {
          toast({ title: "تم المسح بنجاح", description: res.message, variant: "default" });
        } else {
          toast({ title: "تذكرة غير صالحة", description: res.message, variant: "destructive" });
        }
        queryClient.invalidateQueries({ queryKey: getGetTicketsQueryKey() });
      }
    }
  });

  const getStatusBadge = (status?: number) => {
    switch(status) {
      case 0: return <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">نشطة</Badge>;
      case 1: return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">مستخدمة</Badge>;
      case 2: return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">ملغية</Badge>;
      case 3: return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">منتهية الصلاحية</Badge>;
      default: return null;
    }
  };

  const getTypeBadge = (type?: string) => {
    switch(type) {
      case 'vip': return <Badge className="bg-purple-100 text-purple-800 border-purple-200">VIP</Badge>;
      case 'general': return <Badge className="bg-blue-100 text-blue-800 border-blue-200">عامة</Badge>;
      case 'exhibitor': return <Badge className="bg-amber-100 text-amber-800 border-amber-200">عارض</Badge>;
      case 'press': return <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">إعلام</Badge>;
      default: return <Badge variant="outline">{type}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">التذاكر</h1>
          <p className="text-muted-foreground text-sm">إدارة التذاكر والدخول</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="border-indigo-200 text-indigo-700 hover:bg-indigo-50" onClick={() => {
            const ticketNo = window.prompt("أدخل رقم التذكرة للمسح:");
            if (ticketNo) scanMutation.mutate({ data: { ticketNumber: ticketNo } });
          }}>
            <QrCode className="ml-2 w-4 h-4" />
            مسح تذكرة
          </Button>
          <Button className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
            <Plus className="ml-2 w-4 h-4" />
            إصدار تذكرة
          </Button>
        </div>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="ابحث برقم التذكرة أو الزائر..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-3 pr-9"
          />
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead className="text-right font-semibold">رقم التذكرة</TableHead>
              <TableHead className="text-right font-semibold">المعرض</TableHead>
              <TableHead className="text-right font-semibold">الزائر</TableHead>
              <TableHead className="text-right font-semibold">النوع</TableHead>
              <TableHead className="text-right font-semibold">السعر</TableHead>
              <TableHead className="text-right font-semibold">الحالة</TableHead>
              <TableHead className="text-right font-semibold">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
               [1,2,3,4,5].map(i => (
                 <TableRow key={i}>
                   <TableCell colSpan={7}><Skeleton className="h-10 w-full" /></TableCell>
                 </TableRow>
               ))
            ) : data?.data?.length ? (
              data.data.map((ticket) => (
                <TableRow key={ticket.id} className="hover:bg-secondary/20">
                  <TableCell className="font-medium text-indigo-600 font-mono tracking-widest text-right" dir="ltr">{ticket.ticketNumber}</TableCell>
                  <TableCell>{ticket.exhibitionName}</TableCell>
                  <TableCell>{ticket.visitorName}</TableCell>
                  <TableCell>{getTypeBadge(ticket.type)}</TableCell>
                  <TableCell>{ticket.price ? `${ticket.price.toLocaleString()} ر.س` : 'مجاني'}</TableCell>
                  <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs">عرض</Button>
                      {ticket.status === 0 && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 px-2 text-xs text-indigo-600 hover:text-indigo-700"
                          onClick={() => scanMutation.mutate({ data: { ticketNumber: ticket.ticketNumber! } })}
                          disabled={scanMutation.isPending}
                        >
                          استخدام
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  لا توجد تذاكر
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

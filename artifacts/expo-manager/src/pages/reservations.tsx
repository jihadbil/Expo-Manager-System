import { 
  useGetReservations, 
  getGetReservationsQueryKey,
  useConfirmReservation,
  useCancelReservation
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Search, CheckCircle, XCircle } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function Reservations() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useGetReservations({ search }, { query: { queryKey: getGetReservationsQueryKey({ search }) } });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const confirmMutation = useConfirmReservation({
    mutation: {
      onSuccess: () => {
        toast({ title: "تم تأكيد الحجز", description: "تم تحديث حالة الحجز بنجاح." });
        queryClient.invalidateQueries({ queryKey: getGetReservationsQueryKey() });
      }
    }
  });

  const cancelMutation = useCancelReservation({
    mutation: {
      onSuccess: () => {
        toast({ title: "تم إلغاء الحجز", description: "تم إلغاء الحجز بنجاح." });
        queryClient.invalidateQueries({ queryKey: getGetReservationsQueryKey() });
      }
    }
  });

  const getStatusBadge = (status?: number) => {
    switch(status) {
      case 0: return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">قيد الانتظار</Badge>;
      case 1: return <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">مؤكد</Badge>;
      case 2: return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">ملغي</Badge>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">الحجوزات</h1>
          <p className="text-muted-foreground text-sm">إدارة حجوزات الأجنحة</p>
        </div>
        <Button className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" />
          حجز جديد
        </Button>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="ابحث في الحجوزات..." 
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
              <TableHead className="text-right font-semibold">رقم الجناح</TableHead>
              <TableHead className="text-right font-semibold">المعرض</TableHead>
              <TableHead className="text-right font-semibold">العارض</TableHead>
              <TableHead className="text-right font-semibold">تاريخ الحجز</TableHead>
              <TableHead className="text-right font-semibold">المبلغ</TableHead>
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
              data.data.map((res) => (
                <TableRow key={res.id} className="hover:bg-secondary/20">
                  <TableCell className="font-medium text-indigo-600">{res.boothNumber}</TableCell>
                  <TableCell>{res.exhibitionName}</TableCell>
                  <TableCell>{res.exhibitorName}</TableCell>
                  <TableCell>{new Date(res.reservationDate!).toLocaleDateString('ar-SA')}</TableCell>
                  <TableCell>{res.totalAmount?.toLocaleString()} ر.س</TableCell>
                  <TableCell>{getStatusBadge(res.status)}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {res.status === 0 && (
                        <>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                            onClick={() => confirmMutation.mutate({ id: res.id! })}
                            disabled={confirmMutation.isPending}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => cancelMutation.mutate({ id: res.id! })}
                            disabled={cancelMutation.isPending}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs">عرض</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  لا توجد حجوزات
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

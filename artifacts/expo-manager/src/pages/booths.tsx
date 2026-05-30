import { useGetBooths, getGetBoothsQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";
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

export default function Booths() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useGetBooths({ search }, { query: { queryKey: getGetBoothsQueryKey({ search }) } });

  const getStatusBadge = (status?: number) => {
    switch(status) {
      case 0: return <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">متاح</Badge>;
      case 1: return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">محجوز</Badge>;
      case 2: return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">مشغول</Badge>;
      case 3: return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">صيانة</Badge>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">الأجنحة</h1>
          <p className="text-muted-foreground text-sm">إدارة أجنحة المعارض ومساحاتها</p>
        </div>
        <Button className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" />
          إضافة جناح
        </Button>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="ابحث برقم الجناح..." 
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
              <TableHead className="text-right font-semibold">القاعة</TableHead>
              <TableHead className="text-right font-semibold">المساحة</TableHead>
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
              data.data.map((booth) => (
                <TableRow key={booth.id} className="hover:bg-secondary/20">
                  <TableCell className="font-medium text-indigo-600">{booth.number}</TableCell>
                  <TableCell>{booth.exhibitionName}</TableCell>
                  <TableCell>{booth.hallName}</TableCell>
                  <TableCell dir="ltr" className="text-right">{booth.area} m²</TableCell>
                  <TableCell>{booth.price?.toLocaleString()} ر.س</TableCell>
                  <TableCell>{getStatusBadge(booth.status)}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs">تعديل</Button>
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs text-destructive hover:text-destructive">حذف</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  لا توجد أجنحة مطابقة
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

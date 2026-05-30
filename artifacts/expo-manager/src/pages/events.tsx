import { useGetEvents, getGetEventsQueryKey } from "@workspace/api-client-react";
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

export default function Events() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useGetEvents({ search }, { query: { queryKey: getGetEventsQueryKey({ search }) } });

  const getEventType = (type?: string) => {
    switch(type) {
      case 'conference': return <Badge className="bg-purple-100 text-purple-800">مؤتمر</Badge>;
      case 'workshop': return <Badge className="bg-amber-100 text-amber-800">ورشة عمل</Badge>;
      case 'seminar': return <Badge className="bg-blue-100 text-blue-800">ندوة</Badge>;
      case 'networking': return <Badge className="bg-emerald-100 text-emerald-800">تواصل</Badge>;
      default: return <Badge className="bg-gray-100 text-gray-800">{type}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">الفعاليات الجانبية</h1>
          <p className="text-muted-foreground text-sm">إدارة المؤتمرات وورش العمل المصاحبة للمعارض</p>
        </div>
        <Button className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" />
          إضافة فعالية
        </Button>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="ابحث عن فعالية..." 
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
              <TableHead className="text-right font-semibold">عنوان الفعالية</TableHead>
              <TableHead className="text-right font-semibold">النوع</TableHead>
              <TableHead className="text-right font-semibold">المعرض</TableHead>
              <TableHead className="text-right font-semibold">الموقع</TableHead>
              <TableHead className="text-right font-semibold">الوقت</TableHead>
              <TableHead className="text-right font-semibold">المتحدث</TableHead>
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
              data.data.map((event) => (
                <TableRow key={event.id} className="hover:bg-secondary/20">
                  <TableCell className="font-medium">{event.titleAr || event.title}</TableCell>
                  <TableCell>{getEventType(event.type)}</TableCell>
                  <TableCell>{event.exhibitionName}</TableCell>
                  <TableCell>{event.venueName} - {event.hallName}</TableCell>
                  <TableCell dir="ltr" className="text-right text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(event.startTime!).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })} - 
                    {new Date(event.endTime!).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                  </TableCell>
                  <TableCell>{event.speaker || "-"}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs">تعديل</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  لا توجد فعاليات
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

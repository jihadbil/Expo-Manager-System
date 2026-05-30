import { useGetExhibitions, getGetExhibitionsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, MapPin, Calendar, Users, Box, Store } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";

export default function Exhibitions() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useGetExhibitions({ search }, { query: { queryKey: getGetExhibitionsQueryKey({ search }) } });

  const getStatusBadge = (status?: number) => {
    switch(status) {
      case 0: return <Badge variant="outline" className="bg-gray-100 text-gray-800">مسودة</Badge>;
      case 1: return <Badge variant="outline" className="bg-emerald-100 text-emerald-800 border-emerald-200">نشط</Badge>;
      case 2: return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">مكتمل</Badge>;
      case 3: return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">ملغي</Badge>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">المعارض</h1>
          <p className="text-muted-foreground text-sm">إدارة وتتبع جميع المعارض</p>
        </div>
        <Button className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" />
          معرض جديد
        </Button>
      </div>

      <div className="flex gap-4 items-center">
        <Input 
          placeholder="ابحث عن معرض..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      ) : data?.data?.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.data.map((exh) => (
            <Card key={exh.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <div className="h-2 bg-gradient-to-r from-indigo-500 to-purple-500" />
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{exh.nameAr || exh.name}</CardTitle>
                  {getStatusBadge(exh.status)}
                </div>
                <CardDescription className="flex items-center gap-1 mt-1 text-xs">
                  <MapPin className="w-3 h-3" />
                  {exh.venueName || "موقع غير محدد"}
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm space-y-3">
                <div className="flex items-center gap-2 text-muted-foreground bg-secondary/50 p-2 rounded-md">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  <span>{new Date(exh.startDate!).toLocaleDateString('ar-SA')} - {new Date(exh.endDate!).toLocaleDateString('ar-SA')}</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <div className="flex flex-col items-center p-2 bg-secondary/30 rounded flex-1 mr-1">
                     <Box className="w-4 h-4 text-gray-500 mb-1" />
                     <span className="font-semibold">{exh.totalBooths || 0}</span>
                     <span className="text-[10px] text-muted-foreground">جناح</span>
                  </div>
                  <div className="flex flex-col items-center p-2 bg-secondary/30 rounded flex-1 ml-1">
                     <Users className="w-4 h-4 text-gray-500 mb-1" />
                     <span className="font-semibold text-emerald-600">{exh.availableBooths || 0}</span>
                     <span className="text-[10px] text-muted-foreground">متاح</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-0 border-t border-border mt-4 flex gap-2 p-4">
                <Button variant="outline" size="sm" className="flex-1">التفاصيل</Button>
                <Button variant="ghost" size="sm" className="flex-1 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50">تعديل</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center p-12 bg-white rounded-xl border border-border">
          <Store className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium">لا توجد معارض</h3>
          <p className="text-sm text-muted-foreground mt-1">لم يتم العثور على معارض تطابق بحثك.</p>
        </div>
      )}
    </div>
  );
}

import { useGetVenues, getGetVenuesQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus, Search, MapPin, Users, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Venues() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useGetVenues({ search }, { query: { queryKey: getGetVenuesQueryKey({ search }) } });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">المواقع والقاعات</h1>
          <p className="text-muted-foreground text-sm">إدارة مواقع المعارض وقاعاتها</p>
        </div>
        <Button className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" />
          إضافة موقع جديد
        </Button>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="ابحث عن موقع..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-3 pr-9"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      ) : data?.data?.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.data.map((venue) => (
            <Card key={venue.id} className="overflow-hidden hover:border-indigo-200 transition-colors">
              <CardHeader className="bg-secondary/30 pb-4">
                <CardTitle className="text-xl flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-indigo-500" />
                  {venue.nameAr || venue.name}
                </CardTitle>
                <CardDescription className="flex items-center gap-1 mt-2">
                  {venue.city}, {venue.country}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <Users className="w-4 h-4" /> السعة الإجمالية:
                  </span>
                  <span className="font-semibold text-foreground">{venue.capacity?.toLocaleString()} شخص</span>
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    <LayoutDashboard className="w-4 h-4 text-indigo-500" />
                    القاعات ({venue.halls?.length || 0})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {venue.halls?.length ? (
                      venue.halls.map(hall => (
                        <Badge key={hall.id} variant="secondary" className="font-normal border-indigo-100 bg-indigo-50 text-indigo-700">
                          {hall.nameAr || hall.name} - {hall.capacity} شخص
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">لا توجد قاعات مضافة</span>
                    )}
                  </div>
                </div>
                <div className="pt-4 mt-4 border-t border-border flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 text-xs">إضافة قاعة</Button>
                  <Button variant="outline" size="sm" className="flex-1 text-xs">تعديل الموقع</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center p-12 bg-white rounded-xl border border-border">
          <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium">لا توجد مواقع</h3>
          <p className="text-sm text-muted-foreground mt-1">لم يتم العثور على مواقع مطابقة لبحثك.</p>
        </div>
      )}
    </div>
  );
}

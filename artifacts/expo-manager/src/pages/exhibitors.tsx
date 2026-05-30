import { useGetExhibitors, getGetExhibitorsQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus, Search, Building2, Mail, Phone, MapPin } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

export default function Exhibitors() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useGetExhibitors({ search }, { query: { queryKey: getGetExhibitorsQueryKey({ search }) } });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">العارضون</h1>
          <p className="text-muted-foreground text-sm">إدارة الشركات والجهات العارضة</p>
        </div>
        <Button className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" />
          إضافة عارض
        </Button>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="ابحث عن شركة..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-3 pr-9"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      ) : data?.data?.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.data.map((exhibitor) => (
            <Card key={exhibitor.id} className="hover:border-indigo-200 hover:shadow-md transition-all cursor-pointer">
              <CardContent className="p-5">
                <div className="flex gap-4 items-start mb-4">
                  <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-500 flex-shrink-0">
                    {exhibitor.logoUrl ? (
                      <img src={exhibitor.logoUrl} alt={exhibitor.companyNameAr || exhibitor.companyName} className="w-full h-full object-contain rounded-lg" />
                    ) : (
                      <Building2 className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground line-clamp-1">{exhibitor.companyNameAr || exhibitor.companyName}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-1">{exhibitor.industry || "غير محدد"}</p>
                  </div>
                </div>
                
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{exhibitor.country || "غير محدد"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span dir="ltr" className="text-right">{exhibitor.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span dir="ltr" className="text-right">{exhibitor.phone || "لا يوجد"}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center p-12 bg-white rounded-xl border border-border">
          <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium">لا يوجد عارضون</h3>
          <p className="text-sm text-muted-foreground mt-1">لم يتم العثور على شركات مطابقة لبحثك.</p>
        </div>
      )}
    </div>
  );
}

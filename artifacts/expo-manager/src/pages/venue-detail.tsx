import { useParams, useLocation } from "wouter";
import {
  useGetVenue, getGetVenueQueryKey,
  useGetVenueHalls, getGetVenueHallsQueryKey,
  useGetBooths, getGetBoothsQueryKey,
  useGetEvents, getGetEventsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  ArrowRight, MapPin, Phone, Mail, Globe, Users,
  LayoutDashboard, Box, Clock,
} from "lucide-react";

export default function VenueDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const numId = Number(id);

  const { data: venue, isLoading: venueLoading } = useGetVenue(numId, { query: { queryKey: getGetVenueQueryKey(numId) } });
  const { data: halls, isLoading: hallsLoading } = useGetVenueHalls(numId, { query: { queryKey: getGetVenueHallsQueryKey(numId) } });

  const getBoothStatus = (s?: number) => {
    const map: Record<number, { label: string; cls: string }> = { 0: { label: "متاح", cls: "bg-emerald-100 text-emerald-800" }, 1: { label: "محجوز", cls: "bg-amber-100 text-amber-800" }, 2: { label: "مشغول", cls: "bg-blue-100 text-blue-800" }, 3: { label: "صيانة", cls: "bg-gray-100 text-gray-800" } };
    const item = map[s ?? 0];
    return <Badge className={`${item?.cls} hover:${item?.cls}`}>{item?.label}</Badge>;
  };

  const getEventType = (type?: string) => {
    const map: Record<string, { label: string; cls: string }> = { conference: { label: "مؤتمر", cls: "bg-purple-100 text-purple-800" }, workshop: { label: "ورشة عمل", cls: "bg-amber-100 text-amber-800" }, seminar: { label: "ندوة", cls: "bg-blue-100 text-blue-800" }, networking: { label: "تواصل", cls: "bg-emerald-100 text-emerald-800" } };
    const item = map[type ?? ""] ?? { label: type, cls: "bg-gray-100 text-gray-800" };
    return <Badge className={`${item.cls} hover:${item.cls}`}>{item.label}</Badge>;
  };

  if (venueLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <div className="grid grid-cols-3 gap-4">{[1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/venues")} className="hover:bg-secondary">
          <ArrowRight className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{venue?.nameAr || venue?.name}</h1>
          {venue?.nameAr && venue?.name && <p className="text-sm text-muted-foreground">{venue.name}</p>}
        </div>
      </div>

      {/* Info banner */}
      <Card className="border-0 bg-gradient-to-l from-indigo-50 to-purple-50 overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-500" />
        <CardContent className="p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 text-sm">
            {(venue?.city || venue?.country) && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">الموقع</p>
                <p className="font-medium flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-indigo-500" />
                  {[venue?.city, venue?.country].filter(Boolean).join(", ")}
                </p>
              </div>
            )}
            {venue?.address && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">العنوان</p>
                <p className="font-medium">{venue.address}</p>
              </div>
            )}
            {venue?.capacity && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">الطاقة الاستيعابية</p>
                <p className="font-medium flex items-center gap-1"><Users className="w-3 h-3 text-indigo-500" />{venue.capacity.toLocaleString()} شخص</p>
              </div>
            )}
            {venue?.phone && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">الهاتف</p>
                <a href={`tel:${venue.phone}`} className="font-medium flex items-center gap-1" dir="ltr"><Phone className="w-3 h-3" />{venue.phone}</a>
              </div>
            )}
            {venue?.email && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">البريد الإلكتروني</p>
                <a href={`mailto:${venue.email}`} className="font-medium text-indigo-600 flex items-center gap-1" dir="ltr"><Mail className="w-3 h-3" />{venue.email}</a>
              </div>
            )}
            {venue?.website && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">الموقع الإلكتروني</p>
                <a href={venue.website} target="_blank" rel="noopener noreferrer" className="font-medium text-indigo-600 flex items-center gap-1" dir="ltr"><Globe className="w-3 h-3" />{venue.website}</a>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">القاعات</span>
              <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center"><LayoutDashboard className="w-4 h-4 text-indigo-600" /></div>
            </div>
            <p className="text-3xl font-bold">{halls?.length ?? 0}</p>
            <p className="text-xs text-muted-foreground mt-1">قاعة</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">إجمالي السعة</span>
              <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center"><Users className="w-4 h-4 text-purple-600" /></div>
            </div>
            <p className="text-3xl font-bold">{venue?.capacity?.toLocaleString() ?? 0}</p>
            <p className="text-xs text-muted-foreground mt-1">شخص</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">سعة القاعات</span>
              <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center"><Box className="w-4 h-4 text-blue-600" /></div>
            </div>
            <p className="text-3xl font-bold">
              {halls?.reduce((s: number, h: any) => s + (h.capacity ?? 0), 0).toLocaleString() ?? 0}
            </p>
            <p className="text-xs text-muted-foreground mt-1">شخص (مجموع القاعات)</p>
          </CardContent>
        </Card>
      </div>

      {/* Halls tab */}
      <Tabs defaultValue="halls" dir="rtl">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="halls">القاعات ({halls?.length ?? 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="halls" className="mt-4">
          {hallsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{[1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>
          ) : halls?.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {halls.map((h: any) => (
                <Card key={h.id} className="border hover:border-indigo-200 hover:shadow-sm transition-all">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4 text-indigo-500" />
                      {h.nameAr || h.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-2 text-sm">
                    {h.capacity && (
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" /> السعة</span>
                        <span className="font-semibold text-foreground">{h.capacity.toLocaleString()} شخص</span>
                      </div>
                    )}
                    {h.area && (
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span className="flex items-center gap-1"><Box className="w-3 h-3" /> المساحة</span>
                        <span className="font-semibold text-foreground" dir="ltr">{h.area} m²</span>
                      </div>
                    )}
                    {h.description && <p className="text-muted-foreground text-xs">{h.description}</p>}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border">
              <CardContent className="h-40 flex flex-col items-center justify-center text-muted-foreground gap-2">
                <LayoutDashboard className="w-10 h-10 opacity-30" />
                <p>لا توجد قاعات مضافة لهذا الموقع</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

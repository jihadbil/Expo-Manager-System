import { useParams, useLocation } from "wouter";
import {
  useGetExhibitor, getGetExhibitorQueryKey,
  useGetExhibitorProducts, getGetExhibitorProductsQueryKey,
  useGetReservations, getGetReservationsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  ArrowRight, Building2, Mail, Phone, Globe, MapPin,
  Package, DollarSign, Tag,
} from "lucide-react";

export default function ExhibitorDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const numId = Number(id);

  const { data: ex, isLoading: exLoading } = useGetExhibitor(numId, { query: { queryKey: getGetExhibitorQueryKey(numId) } });
  const { data: products, isLoading: productsLoading } = useGetExhibitorProducts(numId, { query: { queryKey: getGetExhibitorProductsQueryKey(numId) } });
  const { data: reservations, isLoading: resLoading } = useGetReservations({ exhibitorId: numId } as any, { query: { queryKey: getGetReservationsQueryKey({ exhibitorId: numId } as any) } });

  const getResStatus = (s?: number) => {
    const map: Record<number, { label: string; cls: string }> = { 0: { label: "قيد الانتظار", cls: "bg-amber-100 text-amber-800" }, 1: { label: "مؤكد", cls: "bg-emerald-100 text-emerald-800" }, 2: { label: "ملغي", cls: "bg-red-100 text-red-800" } };
    const item = map[s ?? 0];
    return <Badge className={`${item?.cls} hover:${item?.cls}`}>{item?.label}</Badge>;
  };

  if (exLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/exhibitors")} className="hover:bg-secondary">
          <ArrowRight className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
            {ex?.logoUrl
              ? <img src={ex.logoUrl} alt={ex.companyNameAr || ex.companyName} className="w-full h-full object-contain rounded-xl" />
              : <Building2 className="w-7 h-7 text-indigo-500" />
            }
          </div>
          <div>
            <h1 className="text-2xl font-bold">{ex?.companyNameAr || ex?.companyName}</h1>
            {ex?.companyNameAr && ex?.companyName && <p className="text-sm text-muted-foreground">{ex.companyName}</p>}
          </div>
        </div>
      </div>

      {/* Info card */}
      <Card className="border-0 bg-gradient-to-l from-indigo-50 to-purple-50 overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-500" />
        <CardContent className="p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            {ex?.contactName && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">المسؤول</p>
                <p className="font-medium">{ex.contactName}</p>
              </div>
            )}
            {ex?.email && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">البريد الإلكتروني</p>
                <a href={`mailto:${ex.email}`} className="font-medium text-indigo-600 flex items-center gap-1" dir="ltr">
                  <Mail className="w-3 h-3" />{ex.email}
                </a>
              </div>
            )}
            {ex?.phone && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">الهاتف</p>
                <a href={`tel:${ex.phone}`} className="font-medium flex items-center gap-1" dir="ltr">
                  <Phone className="w-3 h-3" />{ex.phone}
                </a>
              </div>
            )}
            {ex?.country && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">الدولة</p>
                <p className="font-medium flex items-center gap-1"><MapPin className="w-3 h-3 text-indigo-500" />{ex.country}</p>
              </div>
            )}
            {ex?.industry && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">القطاع</p>
                <Badge variant="secondary" className="font-normal">{ex.industry}</Badge>
              </div>
            )}
            {ex?.website && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">الموقع الإلكتروني</p>
                <a href={ex.website} target="_blank" rel="noopener noreferrer" className="font-medium text-indigo-600 flex items-center gap-1" dir="ltr">
                  <Globe className="w-3 h-3" />{ex.website}
                </a>
              </div>
            )}
            {ex?.description && (
              <div className="sm:col-span-2 md:col-span-3">
                <p className="text-xs text-muted-foreground mb-1">نبذة عن الشركة</p>
                <p className="text-muted-foreground leading-relaxed">{ex.description}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="products" dir="rtl">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="products">المنتجات والخدمات ({products?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="reservations">الحجوزات ({reservations?.data?.length ?? 0})</TabsTrigger>
        </TabsList>

        {/* Products tab */}
        <TabsContent value="products" className="mt-4">
          {productsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1,2,3].map(i => <Skeleton key={i} className="h-40 rounded-xl" />)}
            </div>
          ) : products?.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((p: any) => (
                <Card key={p.id} className="overflow-hidden hover:border-indigo-200 hover:shadow-sm transition-all">
                  {p.imageUrl && (
                    <div className="h-32 bg-secondary/30 overflow-hidden">
                      <img src={p.imageUrl} alt={p.nameAr || p.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  {!p.imageUrl && (
                    <div className="h-24 bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
                      <Package className="w-8 h-8 text-indigo-300" />
                    </div>
                  )}
                  <CardContent className="p-4">
                    <h4 className="font-semibold mb-1">{p.nameAr || p.name}</h4>
                    {p.description && <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{p.description}</p>}
                    {p.price != null && (
                      <div className="flex items-center gap-1 text-emerald-600 font-semibold text-sm">
                        <Tag className="w-3 h-3" />
                        {p.price.toLocaleString()} ر.س
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border border-border">
              <CardContent className="h-40 flex flex-col items-center justify-center text-muted-foreground gap-2">
                <Package className="w-10 h-10 opacity-30" />
                <p>لم يتم إضافة منتجات بعد</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Reservations tab */}
        <TabsContent value="reservations" className="mt-4">
          <Card className="border border-border overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead className="text-right font-semibold">المعرض</TableHead>
                  <TableHead className="text-right font-semibold">الجناح</TableHead>
                  <TableHead className="text-right font-semibold">تاريخ الحجز</TableHead>
                  <TableHead className="text-right font-semibold">المبلغ</TableHead>
                  <TableHead className="text-right font-semibold">الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {resLoading ? [1,2,3].map(i => (
                  <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-10 w-full" /></TableCell></TableRow>
                )) : reservations?.data?.length ? reservations.data.map(r => (
                  <TableRow key={r.id} className="hover:bg-secondary/20">
                    <TableCell>{r.exhibitionName}</TableCell>
                    <TableCell className="font-medium text-indigo-600">{r.boothNumber}</TableCell>
                    <TableCell>{new Date(r.reservationDate!).toLocaleDateString('ar-SA')}</TableCell>
                    <TableCell>{r.totalAmount?.toLocaleString()} ر.س</TableCell>
                    <TableCell>{getResStatus(r.status)}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">لا توجد حجوزات</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

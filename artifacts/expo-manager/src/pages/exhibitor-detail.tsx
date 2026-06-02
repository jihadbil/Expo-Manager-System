import { useParams, useLocation } from "wouter";
import {
  useGetExhibitorById, getGetExhibitorByIdQueryKey,
  useGetReservations, getGetReservationsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  ArrowRight, Building2, Mail, Phone, Globe, MapPin,
} from "lucide-react";

export default function ExhibitorDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const numId = Number(id);

  const { data: ex, isLoading: exLoading } = useGetExhibitorById(numId, { query: { queryKey: getGetExhibitorByIdQueryKey(numId) } });
  const { data: reservations, isLoading: resLoading } = useGetReservations({ exhibitorId: numId }, { query: { queryKey: getGetReservationsQueryKey({ exhibitorId: numId }) } });

  const getResStatus = (s?: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      Pending: { label: "قيد الانتظار", cls: "bg-amber-100 text-amber-800" },
      Confirmed: { label: "مؤكد", cls: "bg-emerald-100 text-emerald-800" },
      Cancelled: { label: "ملغي", cls: "bg-red-100 text-red-800" },
    };
    const item = map[s ?? "Pending"] ?? { label: s || "", cls: "bg-amber-100 text-amber-800" };
    return <Badge className={`${item.cls} hover:${item.cls}`}>{item.label}</Badge>;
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
            {ex?.logoURL
              ? <img src={ex.logoURL} alt={ex.companyName} className="w-full h-full object-contain rounded-xl" />
              : <Building2 className="w-7 h-7 text-indigo-500" />
            }
          </div>
          <div>
            <h1 className="text-2xl font-bold">{ex?.companyName}</h1>
            {ex?.sector && <p className="text-sm text-muted-foreground">{ex.sector}</p>}
          </div>
        </div>
      </div>

      {/* Info card */}
      <Card className="border-0 bg-gradient-to-l from-indigo-50 to-purple-50 overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-500" />
        <CardContent className="p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            {ex?.contactPerson && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">المسؤول</p>
                <p className="font-medium">{ex.contactPerson}</p>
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
            {ex?.sector && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">القطاع</p>
                <Badge variant="secondary" className="font-normal">{ex.sector}</Badge>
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
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="reservations" dir="rtl">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="reservations">الحجوزات ({reservations?.items?.length ?? 0})</TabsTrigger>
        </TabsList>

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
                )) : reservations?.items?.length ? reservations.items.map(r => (
                  <TableRow key={r.reservationID} className="hover:bg-secondary/20">
                    <TableCell>{r.exhibitionName}</TableCell>
                    <TableCell className="font-medium text-indigo-600">{r.boothNumber}</TableCell>
                    <TableCell>{r.reservationDate ? new Date(r.reservationDate).toLocaleDateString('ar-SA') : "-"}</TableCell>
                    <TableCell>{r.totalAmount?.toLocaleString()} {r.currencyCode || "ر.س"}</TableCell>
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

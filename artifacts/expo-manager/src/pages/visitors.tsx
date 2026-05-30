import { useGetVisitors, getGetVisitorsQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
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

export default function Visitors() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useGetVisitors({ search }, { query: { queryKey: getGetVisitorsQueryKey({ search }) } });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">الزوار</h1>
          <p className="text-muted-foreground text-sm">إدارة تسجيل الزوار والحضور</p>
        </div>
        <Button className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90">
          <Plus className="ml-2 w-4 h-4" />
          تسجيل زائر جديد
        </Button>
      </div>

      <div className="flex gap-4 items-center bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="ابحث بالاسم أو البريد الإلكتروني..." 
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
              <TableHead className="text-right font-semibold">الاسم</TableHead>
              <TableHead className="text-right font-semibold">البريد الإلكتروني</TableHead>
              <TableHead className="text-right font-semibold">رقم الجوال</TableHead>
              <TableHead className="text-right font-semibold">الشركة</TableHead>
              <TableHead className="text-right font-semibold">تاريخ التسجيل</TableHead>
              <TableHead className="text-right font-semibold">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
               [1,2,3,4,5].map(i => (
                 <TableRow key={i}>
                   <TableCell colSpan={6}><Skeleton className="h-10 w-full" /></TableCell>
                 </TableRow>
               ))
            ) : data?.data?.length ? (
              data.data.map((visitor) => (
                <TableRow key={visitor.id} className="hover:bg-secondary/20">
                  <TableCell className="font-medium">{visitor.fullName}</TableCell>
                  <TableCell dir="ltr" className="text-right">{visitor.email}</TableCell>
                  <TableCell dir="ltr" className="text-right">{visitor.phone}</TableCell>
                  <TableCell>{visitor.company || "-"}</TableCell>
                  <TableCell>{new Date(visitor.registrationDate!).toLocaleDateString('ar-SA')}</TableCell>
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
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                  لا يوجد زوار مطابقين للبحث
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

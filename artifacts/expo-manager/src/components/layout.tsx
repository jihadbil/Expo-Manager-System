import { useAuth } from "@/lib/auth";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Store, 
  Box, 
  Users, 
  UserCheck, 
  CalendarCheck, 
  CreditCard, 
  Calendar, 
  MapPin, 
  Ticket, 
  LogOut 
} from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth();
  const [location] = useLocation();

  const navItems = [
    { href: "/dashboard", label: "لوحة القيادة", icon: LayoutDashboard },
    { href: "/exhibitions", label: "المعارض", icon: Store },
    { href: "/booths", label: "الأجنحة", icon: Box },
    { href: "/exhibitors", label: "العارضون", icon: Users },
    { href: "/visitors", label: "الزوار", icon: UserCheck },
    { href: "/reservations", label: "الحجوزات", icon: CalendarCheck },
    { href: "/finance", label: "المالية", icon: CreditCard },
    { href: "/events", label: "الفعاليات", icon: Calendar },
    { href: "/venues", label: "المواقع والقاعات", icon: MapPin },
    { href: "/tickets", label: "التذاكر", icon: Ticket },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden" dir="rtl">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-l border-border flex flex-col">
        <div className="h-16 flex items-center justify-center border-b border-border">
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-purple-500">
            إكسبو مانجر
          </h1>
        </div>
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${isActive ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
                <item.icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border">
          <button onClick={logout} className="flex items-center gap-3 px-3 py-2 w-full text-destructive hover:bg-destructive/10 rounded-md transition-colors font-medium">
            <LogOut className="h-5 w-5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-8">
          <h2 className="text-lg font-semibold text-foreground">
            {navItems.find((i) => location.startsWith(i.href))?.label || "لوحة القيادة"}
          </h2>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold">
              م
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}

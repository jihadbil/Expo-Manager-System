import React from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Calendar,
  Building2,
  Users,
  Ticket,
  Settings,
  LogOut,
  Bell,
  LayoutGrid,
  BookOpen,
  Package,
  DollarSign,
  BarChart3,
  Tag,
  Globe,
  UserCircle,
  ChevronDown,
  ChevronRight,
  PenTool,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useGetNotificationsUnreadCount, getGetNotificationsUnreadCountQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

interface NavItem {
  href: string;
  label: string;
  icon: any;
  children?: { href: string; label: string }[];
}

const navItems: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/exhibitions", label: "Exhibitions", icon: Calendar },
  { href: "/exhibitors", label: "Exhibitors", icon: Building2 },
  { href: "/venues", label: "Venues & Halls", icon: Building2 },
  { href: "/hall-designer", label: "Hall Designer", icon: PenTool },
  { href: "/booths", label: "Booths", icon: LayoutGrid },
  { href: "/reservations", label: "Reservations", icon: BookOpen },
  { href: "/visitors", label: "Visitors", icon: Users },
  { href: "/tickets", label: "Tickets", icon: Ticket },
  { href: "/services", label: "Services", icon: Package },
  { href: "/pricing", label: "Pricing", icon: Tag },
  {
    href: "/financial",
    label: "Financial",
    icon: DollarSign,
    children: [
      { href: "/financial/invoices", label: "Invoices" },
      { href: "/financial/reports", label: "Reports" },
    ],
  },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/users", label: "Users", icon: UserCircle },
  { href: "/currencies", label: "Currencies", icon: Globe },
  { href: "/profile", label: "Profile", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

function NavLink({ item, location }: { item: NavItem; location: string }) {
  const isActive = location === item.href || (item.children && item.children.some(c => location === c.href));
  const [open, setOpen] = useState(isActive || false);

  if (item.children) {
    return (
      <div>
        <button
          onClick={() => setOpen(o => !o)}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}`}
        >
          <item.icon className="w-4 h-4 shrink-0" />
          <span className="flex-1 text-left">{item.label}</span>
          {open ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>
        {open && (
          <div className="ml-7 mt-1 space-y-0.5">
            {item.children.map(child => (
              <Link
                key={child.href}
                href={child.href}
                className={`flex items-center px-3 py-1.5 rounded-md text-sm transition-colors ${location === child.href ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}`}
              >
                {child.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${location === item.href ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}`}
    >
      <item.icon className="w-4 h-4 shrink-0" />
      {item.label}
    </Link>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { logout } = useAuth();

  const { data: unreadCount } = useGetNotificationsUnreadCount({
    query: {
      queryKey: getGetNotificationsUnreadCountQueryKey(),
      refetchInterval: 60000,
    }
  });

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside className="w-60 bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col shrink-0">
        <div className="px-4 py-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary rounded-md flex items-center justify-center">
              <LayoutDashboard className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight leading-none">ExpoManager</h1>
              <p className="text-[10px] text-sidebar-foreground/50 mt-0.5">Exhibition System</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {navItems.map(item => (
            <NavLink key={item.href} item={item} location={location} />
          ))}
        </nav>

        <div className="p-3 border-t border-sidebar-border space-y-1">
          <Link href="/notifications" className="relative flex items-center gap-3 px-3 py-2 rounded-md text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors">
            <Bell className="w-4 h-4 shrink-0" />
            Notifications
            {(unreadCount as any) > 0 && (
              <Badge variant="destructive" className="ml-auto h-4 w-4 flex items-center justify-center p-0 text-[9px]">
                {unreadCount as any}
              </Badge>
            )}
          </Link>
          <button
            onClick={logout}
            data-testid="button-logout"
            className="flex items-center gap-3 px-3 py-2 w-full text-left rounded-md text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-12 border-b bg-card px-6 flex items-center justify-between shrink-0">
          <div className="text-sm text-muted-foreground">
            {navItems.find(n => n.href === location || n.children?.some(c => c.href === location))?.label || "ExpoManager"}
          </div>
          <div className="flex items-center gap-2">
            <Link href="/profile" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              <UserCircle className="w-5 h-5" />
            </Link>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}

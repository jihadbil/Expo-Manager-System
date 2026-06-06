import {
  useGetNotifications, getGetNotificationsQueryKey,
  useMarkNotificationRead, useMarkAllNotificationsRead,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, CheckCheck, Circle } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function Notifications() {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const qc = useQueryClient();

  const params = { isRead: filter === "unread" ? false : undefined };
  const { data, isLoading } = useGetNotifications(params, { query: { queryKey: getGetNotificationsQueryKey(params) } });
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const invalidate = () => qc.invalidateQueries({ queryKey: ["notifications"] });

  const items = Array.isArray(data) ? data : ((data as any)?.items || []);
  const unreadCount = items.filter((n: any) => !n.isRead).length;

  const handleMarkAll = () => {
    markAll.mutate(undefined, {
      onSuccess: () => { toast.success("All notifications marked as read"); invalidate(); },
      onError: (e: any) => toast.error(e?.message || "Failed"),
    });
  };

  const handleMarkRead = (id: number) => {
    markRead.mutate({ notificationId: id }, {
      onSuccess: () => invalidate(),
      onError: (e: any) => toast.error(e?.message || "Failed"),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            Notifications
            {unreadCount > 0 && <Badge variant="destructive" className="text-xs">{unreadCount} new</Badge>}
          </h2>
          <p className="text-muted-foreground">System alerts and updates</p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-muted rounded-lg p-1">
            <Button size="sm" variant={filter === "all" ? "default" : "ghost"} className="h-7" onClick={() => setFilter("all")}>All</Button>
            <Button size="sm" variant={filter === "unread" ? "default" : "ghost"} className="h-7" onClick={() => setFilter("unread")}>Unread</Button>
          </div>
          {unreadCount > 0 && (
            <Button data-testid="button-mark-all-read" variant="outline" onClick={handleMarkAll} disabled={markAll.isPending}>
              <CheckCheck className="w-4 h-4 mr-2" />Mark All Read
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {isLoading ? Array.from({ length: 5 }).map((_, i) => (
          <Card key={i}><CardContent className="p-4"><Skeleton className="h-14 w-full" /></CardContent></Card>
        )) : items.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center text-muted-foreground">
              <Bell className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>{filter === "unread" ? "No unread notifications" : "No notifications yet"}</p>
            </CardContent>
          </Card>
        ) : items.map((n: any) => (
          <Card key={n.notificationId} data-testid={`notification-${n.notificationId}`} className={`transition-colors cursor-pointer hover:bg-accent/30 ${!n.isRead ? "border-primary/30 bg-primary/5" : ""}`}>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  {!n.isRead ? (
                    <Circle className="w-2.5 h-2.5 fill-primary text-primary" />
                  ) : (
                    <Circle className="w-2.5 h-2.5 fill-muted text-muted" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`font-medium text-sm ${!n.isRead ? "" : "text-muted-foreground"}`}>{n.title}</p>
                    <div className="flex items-center gap-2 shrink-0">
                      {n.type && <Badge variant="outline" className="text-xs">{n.type}</Badge>}
                      <span className="text-xs text-muted-foreground">{n.createdAt ? new Date(n.createdAt).toLocaleDateString() : ""}</span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                </div>
                {!n.isRead && (
                  <Button data-testid={`button-mark-read-${n.notificationId}`} size="sm" variant="ghost" className="h-7 shrink-0" onClick={() => handleMarkRead(n.notificationId)}>
                    Mark read
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

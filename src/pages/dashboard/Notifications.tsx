import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "sonner";
import { Trash2, Check, Bell, CheckCheck } from "lucide-react";
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog";
import { useIsMobile } from "@/hooks/use-mobile";
import { Skeleton } from "@/components/ui/skeleton";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [notificationToDelete, setNotificationToDelete] = useState<string | null>(null);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await purgeOldReadNotifications(user.id);

      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setNotifications(data || []);
    } catch (error) {
      console.error("Error loading notifications:", error);
      toast.error("Erreur lors du chargement des notifications");
    } finally {
      setLoading(false);
    }
  };

  const purgeOldReadNotifications = async (userId: string) => {
    const threshold = new Date();
    threshold.setDate(threshold.getDate() - 5);

    try {
      await supabase
        .from("notifications")
        .delete()
        .eq("user_id", userId)
        .eq("is_read", true)
        .lt("created_at", threshold.toISOString());
    } catch (error) {
      console.error("Error purging old notifications:", error);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", notificationId);

      if (error) throw error;

      await loadNotifications();
      toast.success("Notification marquée comme lue");
    } catch (error) {
      console.error("Error marking notification as read:", error);
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const markAllAsRead = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", user.id)
        .eq("is_read", false);

      if (error) throw error;

      await loadNotifications();
      toast.success("Toutes les notifications ont été marquées comme lues");
    } catch (error) {
      console.error("Error marking all as read:", error);
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const handleDeleteNotification = async () => {
    if (!notificationToDelete) return;

    try {
      const { error } = await supabase
        .from("notifications")
        .delete()
        .eq("id", notificationToDelete);

      if (error) throw error;

      await loadNotifications();
      toast.success("Notification supprimée");
    } catch (error) {
      console.error("Error deleting notification:", error);
      toast.error("Erreur lors de la suppression");
    } finally {
      setDeleteDialogOpen(false);
      setNotificationToDelete(null);
    }
  };

  const handleBulkDelete = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from("notifications")
        .delete()
        .eq("user_id", user.id);

      if (error) throw error;

      await loadNotifications();
      toast.success("Toutes les notifications ont été supprimées");
    } catch (error) {
      console.error("Error deleting notifications:", error);
      toast.error("Erreur lors de la suppression");
    } finally {
      setBulkDeleteDialogOpen(false);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "alert":
        return "⚠️";
      case "goal":
        return "🎯";
      case "low_balance":
        return "💰";
      default:
        return "ℹ️";
    }
  };

  const getNotificationBadge = (type: string) => {
    switch (type) {
      case "alert":
        return <Badge variant="destructive">Alerte</Badge>;
      case "goal":
        return <Badge className="bg-income text-income-foreground">Objectif</Badge>;
      case "low_balance":
        return <Badge variant="secondary">Solde bas</Badge>;
      default:
        return <Badge variant="outline">Info</Badge>;
    }
  };

  const filteredNotifications =
    filter === "unread"
      ? notifications.filter((n) => !n.is_read)
      : notifications;

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-muted-foreground mt-1">
            {unreadCount > 0
              ? `${unreadCount} notification${unreadCount > 1 ? "s" : ""} non lue${unreadCount > 1 ? "s" : ""}`
              : "Aucune notification non lue"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button onClick={markAllAsRead} variant="outline" size={isMobile ? "icon" : "default"}>
            {isMobile ? (
              <CheckCheck className="h-4 w-4" />
            ) : (
              <>
                <Check className="mr-2 h-4 w-4" />
                Tout marquer comme lu
              </>
            )}
          </Button>
        )}
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as "all" | "unread")}
        className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="all">
              Toutes ({notifications.length})
            </TabsTrigger>
            <TabsTrigger value="unread">
              Non lues ({unreadCount})
            </TabsTrigger>
          </TabsList>
          {notifications.length > 0 && (
            <Button
              variant="destructive"
              size={isMobile ? "icon" : "default"}
              onClick={() => setBulkDeleteDialogOpen(true)}
            >
              {isMobile ? <Trash2 className="h-4 w-4" /> : "Supprimer toutes"}
            </Button>
          )}
        </div>

        <TabsContent value={filter} className="space-y-4">
          {loading ? (
            <div className="space-y-4 w-full">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="w-full overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-3">
                      <Skeleton className="h-8 w-8 rounded-full shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <Skeleton className="h-5 w-48" />
                        </div>
                        <div className="flex items-center gap-2">
                          <Skeleton className="h-5 w-20" />
                          <Skeleton className="h-4 w-24" />
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Skeleton className="h-8 w-8" />
                        <Skeleton className="h-8 w-8" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4 mt-2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredNotifications.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Bell className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground text-center">
                  {filter === "unread"
                    ? "Aucune notification non lue"
                    : "Aucune notification"}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredNotifications.map((notification) => (
              <Card
                key={notification.id}
                className={!notification.is_read ? "border-income/50 bg-accent/20" : ""}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl shrink-0">{getNotificationIcon(notification.type)}</span>
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-start gap-2">
                        <CardTitle className="text-base break-words flex-1 min-w-0 leading-snug">
                          {notification.title}
                        </CardTitle>
                        {!notification.is_read && (
                          <div className="h-2 w-2 rounded-full bg-income shrink-0 mt-1.5" />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {getNotificationBadge(notification.type)}
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(notification.created_at), {
                            addSuffix: true,
                            locale: fr,
                          })}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      {!notification.is_read && (
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => markAsRead(notification.id)}
                        >
                          <Check className="h-3 w-3" />
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => {
                          setNotificationToDelete(notification.id);
                          setDeleteDialogOpen(true);
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm break-words">{notification.message}</p>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteNotification}
        title="Supprimer la notification"
        description="Êtes-vous sûr de vouloir supprimer cette notification ? Cette action est irréversible."
      />
      <DeleteConfirmDialog
        open={bulkDeleteDialogOpen}
        onOpenChange={setBulkDeleteDialogOpen}
        onConfirm={handleBulkDelete}
        title="Supprimer toutes les notifications"
        description="Toutes vos notifications seront supprimées. Cette action est irréversible."
      />
    </div>
  );
}

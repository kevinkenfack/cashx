import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { KPICard } from "@/components/dashboard/KPICard";
import { Users, ShieldCheck, User as UserIcon } from "lucide-react";

interface UserRoleRow {
  user_id: string;
  role: "admin" | "user" | string;
}

export default function AdminDashboard({ onReady }: { onReady?: () => void }) {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<UserRoleRow[]>([]);
  const [profilesMap, setProfilesMap] = useState<Record<string, { name: string }>>({});

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const { data, error } = await supabase
          .from("user_roles")
          .select("user_id, role");
        if (error) throw error;
        const roles = (data || []) as UserRoleRow[];
        if (mounted) setRows(roles);
        // Try to fetch profiles for display names (may fail due to RLS)
        const ids = Array.from(new Set(roles.map(r => r.user_id)));
        if (ids.length > 0) {
          const { data: profiles, error: pErr } = await supabase
            .from("profiles")
            .select("id, first_name, last_name")
            .in("id", ids);
          if (!pErr && profiles) {
            const map: Record<string, { name: string }> = {};
            profiles.forEach((p: any) => {
              const name = `${p.first_name || ''} ${p.last_name || ''}`.trim() || p.id;
              map[p.id] = { name };
            });
            if (mounted) setProfilesMap(map);
          }
        }
      } catch (e) {
        // ignore; keep empty state
      } finally {
        if (mounted) setLoading(false);
        // notify parent (AdminRoute) that page finished its initial load
        onReady && onReady();
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const kpis = useMemo(() => {
    const uniqueUsers = new Set(rows.map(r => r.user_id));
    const admins = new Set(rows.filter(r => r.role === "admin").map(r => r.user_id));
    const users = new Set(rows.filter(r => r.role === "user").map(r => r.user_id));
    return {
      totalUsers: uniqueUsers.size,
      totalAdmins: admins.size,
      totalStandardUsers: users.size,
    };
  }, [rows]);

  const perUserRoles = useMemo(() => {
    const map = new Map<string, Set<string>>();
    rows.forEach(r => {
      if (!map.has(r.user_id)) map.set(r.user_id, new Set());
      map.get(r.user_id)!.add(r.role);
    });
    return Array.from(map.entries()).map(([user_id, roles]) => ({ user_id, roles: Array.from(roles).sort() }));
  }, [rows]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Aperçu des rôles et des utilisateurs</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <KPICard
          title="Utilisateurs"
          value={String(kpis.totalUsers)}
          icon={Users}
          variant="default"
          description="Total distinct d'utilisateurs"
        />
        <KPICard
          title="Admins"
          value={String(kpis.totalAdmins)}
          icon={ShieldCheck}
          variant="income"
          description="Avec le rôle admin"
        />
        <KPICard
          title="Utilisateurs standard"
          value={String(kpis.totalStandardUsers)}
          icon={UserIcon}
          variant="expense"
          description="Avec le rôle user"
        />
      </div>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Utilisateurs et rôles</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">Utilisateur</TableHead>
                  <TableHead className="whitespace-nowrap">Rôles</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center py-8 text-muted-foreground">Chargement…</TableCell>
                  </TableRow>
                ) : perUserRoles.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center py-8 text-muted-foreground">Aucun utilisateur</TableCell>
                  </TableRow>
                ) : (
                  perUserRoles.map((u) => (
                    <TableRow key={u.user_id}>
                      <TableCell className="text-xs md:text-sm">
                        <div className="flex flex-col">
                          <span className="font-medium">{profilesMap[u.user_id]?.name || u.user_id}</span>
                        </div>
                      </TableCell>
                      <TableCell className="space-x-2 whitespace-nowrap">
                        {u.roles.map((r) => (
                          <Badge key={r} variant={r === "admin" ? "default" : "secondary"}>{r}</Badge>
                        ))}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { useEffect, useState, cloneElement, ReactElement } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";

export default function AdminRoute({ children }: { children: JSX.Element }) {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [pageReady, setPageReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          if (mounted) setAuthorized(false);
          return;
        }
        const { data, error } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id);
        if (error) throw error;
        const isAdmin = (data || []).some(r => r.role === "admin");
        if (mounted) setAuthorized(isAdmin);
      } catch (e) {
        if (mounted) setAuthorized(false);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    check();
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (!authorized) {
    return <Navigate to="/not-authorized" replace />;
  }

  // Inject onReady to child to signal when its data is fully loaded
  const childWithReady = cloneElement(children as ReactElement, {
    onReady: () => setPageReady(true),
  });

  return (
    <div className="relative">
      {/* Render the page so it can load its data */}
      <div className={pageReady ? "" : "opacity-0 pointer-events-none select-none"}>
        {childWithReady}
      </div>
      {/* Overlay skeleton until the page reports ready */}
      {!pageReady && (
        <div className="absolute inset-0 z-10">
          <DashboardSkeleton />
        </div>
      )}
    </div>
  );
}

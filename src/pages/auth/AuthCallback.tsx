import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      // Trigger session parsing from URL hash (access_token, etc.)
      await supabase.auth.getSession();
      if (mounted) navigate("/dashboard", { replace: true });
    };
    init();
    return () => {
      mounted = false;
    };
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center text-muted-foreground">Connexion en cours…</div>
    </div>
  );
}

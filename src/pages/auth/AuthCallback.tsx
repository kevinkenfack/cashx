import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-expense/10 via-background to-income/10 p-6">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="space-y-1">
          <CardTitle>Connexion en cours</CardTitle>
          <p className="text-sm text-muted-foreground">
            Nous sécurisons votre session, un instant…
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-4 py-6">
            <div className="w-16 h-16 rounded-full bg-income/10 flex items-center justify-center">
              <Loader2 className="h-8 w-8 text-income animate-spin" />
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Redirection automatique vers votre tableau de bord
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

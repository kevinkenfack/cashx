import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldAlert } from "lucide-react";

export default function NotAuthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-expense/10 via-background to-income/10 p-4">
      <Card className="w-full max-w-xl text-center">
        <CardHeader>
          <div className="mx-auto mb-2 h-12 w-12 rounded-full bg-expense/10 flex items-center justify-center">
            <ShieldAlert className="h-6 w-6 text-expense" />
          </div>
          <CardTitle>Accès refusé</CardTitle>
          <CardDescription>Vous n'avez pas l'autorisation pour accéder à cette page.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/">
            <Button variant="outline">Retour à l'accueil</Button>
          </Link>
          <Link to="/auth/login">
            <Button className="bg-income hover:bg-income/90">Se connecter</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}



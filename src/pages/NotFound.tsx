import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
   <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-expense/10 via-background to-income/10 p-4">
      <Card className="w-full max-w-xl text-center">
        <CardHeader>
          <div className="mx-auto mb-2 h-40 w-40 rounded-full bg-expense/10 flex items-center justify-center">
            <span className="text-6xl text-expense bold">404</span>
          </div>
          <CardTitle>Page non trouvée</CardTitle>
          <CardDescription> Désolé, la page que vous recherchez n'existe pas ou a été déplacer.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/">
            <Button className="bg-income hover:bg-income/90">Retour à l'accueil</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
};

export default NotFound;

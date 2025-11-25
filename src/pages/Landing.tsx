import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { ArrowRight, Shield, TrendingUp, PieChart, Sun, Moon } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useTheme } from "next-themes";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";

export default function Landing() {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 transition-colors duration-300">
      {/* Navbar */}
      <header className="sticky top-0 z-40 w-full border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-colors duration-300">
        <div className="container mx-auto h-16 px-4 md:px-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="text-2xl font-bold text-income">
              <img src={siteConfig.logo} className="h-7" />
            </div>
          </Link>
          <nav className="flex items-center gap-3">
            {/* Theme toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="flex items-center gap-2"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {/* Texte visible uniquement sur medium+ */}
              <span className="hidden md:inline">
                {isDark ? "Clair" : "Sombre"}
              </span>
            </Button>

            <Link to="/auth/register">
              <Button className="gap-2">
                Commencer <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24 transition-colors duration-300">
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            {siteConfig.name} - Gérez vos Finances en Toute Simplicité
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground">
            Application complète de gestion des finances personnelles. Suivez vos revenus, dépenses, budgets et comptes en temps réel.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/auth/register">
              <Button size="lg" className="gap-2">
                Commencer Gratuitement <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/auth/login">
              <Button size="lg" variant="outline">
                Se Connecter
              </Button>
            </Link>
          </div>
        </div>

        {/* Hero Image */}
        <div className="mt-16 flex justify-center">
          <img
            src="/hero-light.png"
            alt="Mockup Application Clair"
            className="block dark:hidden w-full max-w-5xl mx-auto rounded-xl shadow-xl transition-all duration-500"
          />
          <img
            src="/hero-dark.png"
            alt="Mockup Application Sombre"
            className="hidden dark:block w-full max-w-5xl mx-auto rounded-xl shadow-xl transition-all duration-500"
          />
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16 transition-colors duration-300">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
          Fonctionnalités Principales
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="pt-6 text-center space-y-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Sécurisé & Privé</h3>
              <p className="text-muted-foreground">
                Vos données financières sont protégées avec un chiffrement de bout en bout et des sauvegardes automatiques.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center space-y-4">
              <div className="w-12 h-12 bg-income/10 rounded-lg flex items-center justify-center mx-auto">
                <TrendingUp className="w-6 h-6 text-income" />
              </div>
              <h3 className="text-xl font-semibold">Suivi en Temps Réel</h3>
              <p className="text-muted-foreground">
                Visualisez vos revenus et dépenses instantanément avec des graphiques interactifs et des rapports détaillés.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center space-y-4">
              <div className="w-12 h-12 bg-expense/10 rounded-lg flex items-center justify-center mx-auto">
                <PieChart className="w-6 h-6 text-expense" />
              </div>
              <h3 className="text-xl font-semibold">Budget Intelligent</h3>
              <p className="text-muted-foreground">
                Créez des budgets personnalisés et recevez des alertes pour mieux contrôler vos dépenses.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* PWA Install Prompt */}
      <PWAInstallPrompt placement="section" />

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="py-12 text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">
              Prêt à Prendre le Contrôle de Vos Finances ?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Rejoignez des milliers d'utilisateurs qui gèrent déjà leurs finances avec {siteConfig.name}.
            </p>
            <br />
            <Link to="/auth/register">
              <Button size="lg" className="gap-2">
                Créer un Compte Gratuit <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/50 mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} {siteConfig.name} . Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

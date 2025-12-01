import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { ArrowRight, Shield, TrendingUp, Sun, Moon, CreditCard, PieChart, Smartphone, Tag } from "lucide-react";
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
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Découvrez toutes les fonctionnalités
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            CashX vous offre tous les outils nécessaires pour une gestion complète et détaillée de vos finances personnelles
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Tableau de Bord */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mx-auto">
                <PieChart className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold">Tableau de Bord</h3>
              <p className="text-muted-foreground flex-grow">
                Vue d'ensemble complète de vos finances avec graphiques et indicateurs clés en temps réel.
              </p>
            </CardContent>
          </Card>

          {/* Budget */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-green-600 dark:text-green-400">
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Gestion du Budget</h3>
              <p className="text-muted-foreground flex-grow">
                Créez et gérez vos budgets par catégorie avec suivi en temps réel et alertes de dépassement.
              </p>
            </CardContent>
          </Card>

          {/* Comptes */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-purple-600 dark:text-purple-400">
                  <rect width="20" height="14" x="2" y="5" rx="2"/>
                  <line x1="2" x2="22" y1="10" y2="10"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Gestion des Comptes</h3>
              <p className="text-muted-foreground flex-grow">
                Gérez facilement plusieurs comptes bancaires, espèces et portefeuilles électroniques au même endroit.
              </p>
            </CardContent>
          </Card>

          {/* Calendrier */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-rose-100 dark:bg-rose-900/30 rounded-lg flex items-center justify-center mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-rose-600 dark:text-rose-400">
                  <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/>
                  <line x1="16" x2="16" y1="2" y2="6"/>
                  <line x1="8" x2="8" y1="2" y2="6"/>
                  <line x1="3" x2="21" y1="10" y2="10"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Calendrier Financier</h3>
              <p className="text-muted-foreground flex-grow">
                Visualisez vos transactions futures et échéances sur un calendrier intuitif.
              </p>
            </CardContent>
          </Card>

          {/* Rapports */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-amber-600 dark:text-amber-400">
                  <path d="M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"/>
                  <path d="m12 12 4 4 6-6"/>
                  <path d="M19 15v6"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Rapports Détaillés</h3>
              <p className="text-muted-foreground flex-grow">
                Générez des rapports personnalisés pour analyser vos habitudes de dépenses et revenus.
              </p>
            </CardContent>
          </Card>

          {/* Catégories */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center mx-auto">
                <Tag className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="text-xl font-semibold">Catégories Personnalisées</h3>
              <p className="text-muted-foreground flex-grow">
                Créez et personnalisez vos propres catégories et sous-catégories pour un suivi précis.
              </p>
            </CardContent>
          </Card>

          {/* Objectifs */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-emerald-600 dark:text-emerald-400">
                  <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
                  <path d="m9 12 2 2 4-4"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Objectifs Financiers</h3>
              <p className="text-muted-foreground flex-grow">
                Définissez et suivez vos objectifs d'épargne et de dépenses avec des indicateurs de progression.
              </p>
            </CardContent>
          </Card>

          {/* Application Mobile */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg flex items-center justify-center mx-auto">
                <Smartphone className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
              </div>
              <h3 className="text-xl font-semibold">Application Mobile</h3>
              <p className="text-muted-foreground flex-grow">
                Accès complet à vos finances depuis votre smartphone, même hors ligne.
              </p>
            </CardContent>
          </Card>

          {/* Sécurité */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center mx-auto">
                <Shield className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-xl font-semibold">Sécurité Renforcée</h3>
              <p className="text-muted-foreground flex-grow">
                Données chiffrées et authentification sécurisée pour protéger vos informations financières.
              </p>
            </CardContent>
          </Card>

          {/* Synchronisation */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-violet-100 dark:bg-violet-900/30 rounded-lg flex items-center justify-center mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-violet-600 dark:text-violet-400">
                  <path d="m3 12 3-3 2 2m5 0 3-3 3 3m-8 5 2 2 3-3m-3-3 3 3 3-3"/>
                  <path d="M12 21a9 9 0 1 0-9-9c.5 0 1 .05 1.5.15"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Synchronisation Cloud</h3>
              <p className="text-muted-foreground flex-grow">
                Synchronisation en temps réel sur tous vos appareils avec sauvegarde automatique.
              </p>
            </CardContent>
          </Card>

          {/* Factures */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-orange-600 dark:text-orange-400">
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" x2="8" y1="13" y2="13"/>
                  <line x1="16" x2="8" y1="17" y2="17"/>
                  <line x1="10" x2="8" y1="9" y2="9"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Gestion des Factures</h3>
              <p className="text-muted-foreground flex-grow">
                Suivez et gérez facilement vos factures et paiements récurrents.
              </p>
            </CardContent>
          </Card>

          {/* Rappels */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/30 rounded-lg flex items-center justify-center mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-pink-600 dark:text-pink-400">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Rappels Intégrés</h3>
              <p className="text-muted-foreground flex-grow">
                Ne manquez plus aucun paiement avec nos rappels personnalisables.
              </p>
            </CardContent>
          </Card>

          {/* Export */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-lime-100 dark:bg-lime-900/30 rounded-lg flex items-center justify-center mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-lime-600 dark:text-lime-400">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" x2="12" y1="15" y2="3"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Export de Données</h3>
              <p className="text-muted-foreground flex-grow">
                Exportez vos données financières aux formats CSV, Excel ou PDF pour un traitement externe.
              </p>
            </CardContent>
          </Card>

          {/* Analyse des Dépenses */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg flex items-center justify-center mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-cyan-600 dark:text-cyan-400">
                  <path d="M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"/>
                  <path d="m12 12 4 4 6-6"/>
                  <path d="M19 15v6"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Analyse des Dépenses</h3>
              <p className="text-muted-foreground flex-grow">
                Visualisez l'évolution de vos dépenses dans le temps avec des graphiques détaillés et des tendances.
              </p>
            </CardContent>
          </Card>

          {/* Rapports Personnalisés */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-amber-600 dark:text-amber-400">
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" x2="8" y1="13" y2="13"/>
                  <line x1="16" x2="8" y1="17" y2="17"/>
                  <line x1="10" x2="8" y1="9" y2="9"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Rapports Personnalisés</h3>
              <p className="text-muted-foreground flex-grow">
                Créez des rapports personnalisés pour analyser vos finances selon vos propres critères et périodes.
              </p>
            </CardContent>
          </Card>

          {/* Support Multi-devices */}
          <Card className="h-full">
            <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
              <div className="w-12 h-12 bg-violet-100 dark:bg-violet-900/30 rounded-lg flex items-center justify-center mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-violet-600 dark:text-violet-400">
                  <rect width="14" height="20" x="5" y="2" rx="2" ry="2"/>
                  <path d="M12 18h.01"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Support Multi-devices</h3>
              <p className="text-muted-foreground flex-grow">
                Accédez à vos données depuis n'importe quel appareil : ordinateur, tablette ou smartphone.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* PWA Install Prompt */}
      <PWAInstallPrompt />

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

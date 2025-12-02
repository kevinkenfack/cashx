import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Shield,
  TrendingUp,
  Sun,
  Moon,
  CreditCard,
  PieChart,
  Smartphone,
  Tag,
  Bell,
  Globe2,
  Target,
  Wallet,
  BarChart3,
  CalendarDays,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { useTheme } from "next-themes";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";

export default function Landing() {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  const featureList = [
    {
      title: "Tableau de bord en temps réel",
      description: "Visualisez vos revenus, dépenses et économies grâce à des graphiques interactifs et actualisés.",
      icon: PieChart,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      title: "Budgets intelligents",
      description: "Créez des budgets par catégorie, recevez des alertes de dépassement et mesurez vos progrès.",
      icon: TrendingUp,
      color: "text-green-600 dark:text-green-400",
      bg: "bg-green-100 dark:bg-green-900/30",
    },
    {
      title: "Gestion multi-comptes",
      description: "Suivez vos comptes bancaires, mobile money et portefeuilles en un seul endroit.",
      icon: CreditCard,
      color: "text-purple-600 dark:text-purple-400",
      bg: "bg-purple-100 dark:bg-purple-900/30",
    },
    {
      title: "Catégories & transactions",
      description: "Personnalisez vos catégories et analysez vos transactions par type et période.",
      icon: Tag,
      color: "text-indigo-600 dark:text-indigo-400",
      bg: "bg-indigo-100 dark:bg-indigo-900/30",
    },
    {
      title: "Objectifs d'épargne",
      description: "Planifiez vos objectifs, suivez la progression et recevez des notifications d'étape.",
      icon: Target,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-100 dark:bg-emerald-900/30",
    },
    {
      title: "Notifications proactives",
      description: "Avertissez-vous des soldes faibles, grosses dépenses ou objectifs atteints.",
      icon: Bell,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-100 dark:bg-amber-900/30",
    },
    {
      title: "Support multi-devises",
      description: "Travaillez en EUR, USD, FCFA, NGN et autres devises locales avec conversion native.",
      icon: Globe2,
      color: "text-cyan-600 dark:text-cyan-400",
      bg: "bg-cyan-100 dark:bg-cyan-900/30",
    },
    {
      title: "Mode sombre & PWA",
      description: "Utilisez CashX partout : web, mobile, mode hors ligne et thème sombre automatique.",
      icon: Smartphone,
      color: "text-pink-600 dark:text-pink-400",
      bg: "bg-pink-100 dark:bg-pink-900/30",
    },
    {
      title: "Synchronisation cloud",
      description: "Vos données sont sauvegardées et synchronisées instantanément entre vos appareils.",
      icon: Wallet,
      color: "text-violet-600 dark:text-violet-400",
      bg: "bg-violet-100 dark:bg-violet-900/30",
    },
    {
      title: "Open source & sécurisé",
      description: "Code ouvert, chiffrement des données et authentification sécurisée.",
      icon: Shield,
      color: "text-red-600 dark:text-red-400",
      bg: "bg-red-100 dark:bg-red-900/30",
    },
    {
      title: "Rapports avancés",
      description: "Accédez à des rapports détaillés et comparez vos performances mois après mois.",
      icon: BarChart3,
      color: "text-orange-600 dark:text-orange-400",
      bg: "bg-orange-100 dark:bg-orange-900/30",
    },
    {
      title: "Calendrier financier",
      description: "Visualisez vos transactions à venir et planifiez vos paiements sur un calendrier.",
      icon: CalendarDays,
      color: "text-slate-600 dark:text-slate-300",
      bg: "bg-slate-100 dark:bg-slate-900/30",
    },
  ];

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

            <a href="https://github.com/kevinkenfack/cashx" target="_blank" rel="noreferrer">
              <Button variant="secondary" size="sm" className="hidden md:flex gap-2">
                <img src="/github.png" alt="GitHub" className="w-4 h-4" /> Code source
              </Button>
            </a>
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
            <a href="https://github.com/kevinkenfack/cashx" target="_blank" rel="noreferrer">
              <Button size="lg" variant="secondary" className="gap-2">
                <img src="/github.png" alt="GitHub" className="w-5 h-5" /> Voir sur GitHub
              </Button>
            </a>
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
          {featureList.map(({ title, description, icon: Icon, color, bg }) => (
            <Card key={title} className="h-full">
              <CardContent className="pt-6 text-center space-y-4 h-full flex flex-col">
                <div className={`w-12 h-12 ${bg} rounded-lg flex items-center justify-center mx-auto`}>
                  <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="text-muted-foreground flex-grow">{description}</p>
              </CardContent>
            </Card>
          ))}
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

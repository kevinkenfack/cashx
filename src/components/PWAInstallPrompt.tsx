import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Sparkles, X } from "lucide-react";
import { siteConfig } from "@/config/site";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type PWAInstallPromptProps = {
  delayMs?: number;
  placement?: "floating" | "section";
};

const DISMISS_STORAGE_KEY = "cashx_pwa_prompt_dismissed";

const isStandaloneMode = () => {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as any)?.standalone;
};

const PWAInstallPrompt = ({ delayMs = 10000, placement = "floating" }: PWAInstallPromptProps) => {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [ready, setReady] = useState(false);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(DISMISS_STORAGE_KEY) === "true";
  });
  const [standalone, setStandalone] = useState(() => isStandaloneMode());

  useEffect(() => {
    setStandalone(isStandaloneMode());
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const timer = window.setTimeout(() => setReady(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstallEvent(null);
      setDismissed(true);
      localStorage.setItem(DISMISS_STORAGE_KEY, "true");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installEvent) return;

    installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === "accepted") {
      setInstallEvent(null);
      setDismissed(true);
      localStorage.setItem(DISMISS_STORAGE_KEY, "true");
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem(DISMISS_STORAGE_KEY, "true");
  };

  const shouldDisplay = ready && installEvent && !dismissed && !standalone;

  const containerClasses = useMemo(() => {
    switch (placement) {
      case "floating":
        return "fixed inset-x-0 bottom-6 z-50 flex justify-center px-4";
      case "section":
        return "container mx-auto px-4 mt-16";
      default:
        return "container mx-auto px-4";
    }
  }, [placement]);

  const panelClasses = useMemo(() => {
    const base =
      "relative w-full rounded-3xl border border-primary/20 bg-gradient-to-br from-background/95 via-card/95 to-primary/10 dark:from-slate-950/90 dark:via-slate-900/95 dark:to-primary/15 shadow-[0_20px_45px_-20px_rgba(15,23,42,0.5)] backdrop-blur-xl";
    const padding = placement === "section" ? "p-6 sm:p-8" : "p-5 sm:p-6";
    const width = placement === "floating" ? "max-w-3xl" : "max-w-5xl";
    return `${width} ${base} ${padding}`;
  }, [placement]);

  const layoutClasses = placement === "section" ? "gap-6 flex-col" : "gap-4 flex-col";

  if (!shouldDisplay) {
    return null;
  }

  return (
    <div className={containerClasses}>
      <div className={`${panelClasses} flex flex-col sm:flex-row sm:items-center sm:justify-between ${layoutClasses}`}>
        <button
          type="button"
          aria-label="Fermer"
          onClick={handleDismiss}
          className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-background/80 text-muted-foreground transition hover:bg-background"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex w-full items-start gap-4 pr-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Sparkles className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <Badge variant="secondary" className="rounded-full bg-primary/10 text-primary">
              CashX PWA
            </Badge>
            <div>
              <p className="text-xl font-semibold leading-tight sm:text-2xl">
                Installe {siteConfig.name} pour une expérience ultra fluide ✨
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Accès instantané, notifications natives et mode hors-ligne directement depuis l’écran d’accueil.
              </p>
            </div>
          </div>
        </div>

        <div className="flex w-full flex-col gap-3 sm:max-w-xs">
          <Button variant="outline" onClick={handleDismiss} className="w-full rounded-2xl border-border/70 text-muted-foreground">
            Peut-être plus tard
          </Button>
          <Button onClick={handleInstallClick} className="w-full gap-2 rounded-2xl">
            <Download className="h-4 w-4" />
            Installer l’application
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PWAInstallPrompt;

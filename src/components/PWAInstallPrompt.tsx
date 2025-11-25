import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Smartphone, X } from "lucide-react";
import { siteConfig } from "@/config/site";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type PWAInstallPromptProps = {
  /** delay before showing prompt (ms) */
  delayMs?: number;
  /** layout variant */
  placement?: "floating" | "section" | "sidebar";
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

  const shouldDisplay = ready && installEvent && !dismissed && !standalone;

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

  const containerClasses = useMemo(() => {
    switch (placement) {
      case "floating":
        return "fixed inset-x-0 bottom-4 z-50 flex justify-center px-4";
      case "section":
        return "container mx-auto px-4 pb-4";
      case "sidebar":
        return "w-full px-3 pb-4";
      default:
        return "container mx-auto px-4 pb-4";
    }
  }, [placement]);

  const panelClasses = useMemo(() => {
    const base =
      "w-full rounded-3xl border border-primary/15 bg-gradient-to-br from-background via-background/95 to-primary/5 shadow-2xl backdrop-blur flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between";
    switch (placement) {
      case "floating":
        return `max-w-xl ${base}`;
      case "section":
        return `${base} mt-10`;
      case "sidebar":
        return "w-full rounded-2xl border border-primary/15 bg-card/95 shadow-lg flex flex-col gap-3 p-4";
      default:
        return base;
    }
  }, [placement]);

  const iconClasses = placement === "sidebar"
    ? "flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary"
    : "hidden sm:flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary";

  const actionsWrapperClasses = placement === "sidebar"
    ? "flex items-center gap-2 w-full"
    : "flex items-center gap-2";

  const installButtonClasses = placement === "sidebar"
    ? "gap-2 rounded-2xl px-4 py-2 flex-1"
    : "gap-2 rounded-2xl px-6";

  if (!shouldDisplay) {
    return null;
  }

  return (
    <div className={containerClasses}>
      <div className={panelClasses}>
        <div className="flex items-start gap-3">
          <div className="hidden sm:flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Smartphone className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <Badge variant="outline" className="rounded-full border-primary/20 text-xs text-primary">
              CashX PWA
            </Badge>
            <p className="text-lg font-semibold">Installez {siteConfig.name} 🚀🚀</p>
            <p className="text-sm text-muted-foreground">
             Installez l’application sur votre téléphone pour un accès plus rapide.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={handleDismiss} aria-label="Fermer">
            <X className="h-4 w-4" />
          </Button>
          <Button onClick={handleInstallClick} className="gap-2 rounded-2xl px-6">
            <Download className="h-4 w-4" />
            Installer
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PWAInstallPrompt;

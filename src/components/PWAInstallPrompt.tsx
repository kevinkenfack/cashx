import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, X } from "lucide-react";
import { siteConfig } from "@/config/site";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type PWAInstallPromptProps = {
  delayMs?: number;
};

const DISMISS_STORAGE_KEY = "cashx_pwa_prompt_dismissed";

const isStandaloneMode = () => {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as any)?.standalone;
};

const PWAInstallPrompt = ({ delayMs = 10000 }: PWAInstallPromptProps) => {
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

  if (!shouldDisplay) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
      <div className="max-w-xl w-full rounded-2xl border border-border/70 bg-card/95 backdrop-blur shadow-2xl px-5 py-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-base font-semibold text-foreground">
              Installe {siteConfig.name} sur ton écran d’accueil
            </p>
            <p className="text-sm text-muted-foreground">
              Accès rapide, mode hors-ligne et expérience fluide comme une vraie app native.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDismiss}
              aria-label="Fermer"
              className="h-10 w-10 rounded-full border border-border/60 text-muted-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
            <Button onClick={handleInstallClick} className="gap-2 rounded-full px-5">
              <Download className="h-4 w-4" />
              Installer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PWAInstallPrompt;

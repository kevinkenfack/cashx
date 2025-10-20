import { useEffect, useState } from "react";
import { ArrowRightIcon, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { siteConfig } from "@/config/site";

export default function OnboardingDialog() {
  const [step, setStep] = useState(1);

  const stepContent = [
    {
      title: `Bienvenue sur ${siteConfig.name}`,
      description:
        "Découvrez vos outils de gestion: transactions, budgets, épargnes et rapports, au même endroit.",
    },
    {
      title: "Catégories et budgets",
      description:
        "Personnalisez vos catégories et suivez vos budgets pour garder le contrôle.",
    },
    {
      title: "Rapports clairs",
      description:
        "Analysez vos revenus et dépenses grâce aux rapports et calendriers.",
    },
    {
      title: "Prêt à commencer ?",
      description:
        "Ajoutez vos premiers comptes et enregistrez une transaction.",
    },
  ];

  const totalSteps = stepContent.length;

  const handleContinue = () => {
    if (step < totalSteps) {
      setStep((s) => s + 1);
    }
  };

  // Reset steps if reopened
  const handleOpenChange = (open: boolean) => {
    if (open) setStep(1);
  };

  return (
    <Dialog onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 gap-2 ml-2 md:ml-0">
          <Sparkles className="h-4 w-4 text-muted-foreground" />
          <span className="hidden md:inline">Onboarding</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="gap-0 p-0 [&>button:last-child]:text-white">
        <div className="w-full h-[216px] overflow-hidden">
          <img
            className="w-full h-full object-cover"
            src="/dashboard.png"
            width={382}
            height={216}
            alt="onboarding"
          />
        </div>
        <div className="space-y-6 px-6 pt-3 pb-6">
          <DialogHeader>
            <DialogTitle>{stepContent[step - 1].title}</DialogTitle>
            <DialogDescription>
              {stepContent[step - 1].description}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex justify-center space-x-1.5 max-sm:order-1">
              {Array.from({ length: totalSteps }).map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    "size-1.5 rounded-full bg-primary",
                    index + 1 === step ? "bg-primary" : "opacity-20"
                  )}
                />
              ))}
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="ghost">
                  Skip
                </Button>
              </DialogClose>
              {step < totalSteps ? (
                <Button className="group" type="button" onClick={handleContinue}>
                  Next
                  <ArrowRightIcon
                    className="-me-1 opacity-60 transition-transform group-hover:translate-x-0.5"
                    size={16}
                    aria-hidden="true"
                  />
                </Button>
              ) : (
                <DialogClose asChild>
                  <Button type="button">Okay</Button>
                </DialogClose>
              )}
            </DialogFooter>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

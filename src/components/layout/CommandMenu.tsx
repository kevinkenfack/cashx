import * as React from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Command } from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Search as SearchIcon,
  LayoutDashboard,
  ArrowLeftRight,
  Bell,
  Wallet,
  CreditCard,
  TrendingUp,
  PiggyBank,
  Target,
  Tag,
  FileText,
  User as UserIcon,
  Shield,
  ArrowUpRight,
} from "lucide-react";

interface CommandMenuProps {
  isAdmin?: boolean;
  triggerClassName?: string;
}

export default function CommandMenu({ isAdmin, triggerClassName }: CommandMenuProps) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const go = (path: string) => {
    navigate(path);
    setOpen(false);
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className={`h-9 gap-2 ${triggerClassName || ""}`}
        onClick={() => setOpen(true)}
      >
        <SearchIcon className="h-4 w-4 text-muted-foreground" />
        <span className="hidden md:inline text-muted-foreground">Search</span>
        <kbd className="ml-1 md:ml-2 inline-flex h-5 items-center rounded border bg-background px-1 text-[10px] text-muted-foreground">⌘K</kbd>
      </Button>

      {isMobile ? (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="bottom"
            className="h-[60vh] rounded-t-2xl p-0 bg-background overflow-hidden [&>button]:hidden"
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <div className="flex flex-col h-full bg-background">
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-10 h-1 bg-border rounded-full"></div>
              </div>
              <div className="flex-1 overflow-hidden">
                <Command className="h-full bg-background border-0">
                  <CommandInput placeholder="Tapez une commande ou recherchez..." className="border-b" />
                  <CommandList className="max-h-none app-sidebar-scroll">
                    <CommandEmpty>Aucun résultat.</CommandEmpty>

                    <CommandGroup heading="Navigation">
                      <CommandItem onSelect={() => go("/dashboard")}>
                        <LayoutDashboard className="mr-2 h-4 w-4 opacity-70" />
                        <span>Tableau de bord</span>
                        <CommandShortcut>↵</CommandShortcut>
                      </CommandItem>
                      <CommandItem onSelect={() => go("/dashboard/transaction")}>
                        <ArrowLeftRight className="mr-2 h-4 w-4 opacity-70" />
                        <span>Transaction</span>
                        <CommandShortcut>↵</CommandShortcut>
                      </CommandItem>
                      <CommandItem onSelect={() => go("/dashboard/notifications")}>
                        <Bell className="mr-2 h-4 w-4 opacity-70" />
                        <span>Notifications</span>
                        <CommandShortcut>↵</CommandShortcut>
                      </CommandItem>
                    </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Money">
            <CommandItem onSelect={() => go("/dashboard/income")}>
              <Wallet className="mr-2 h-4 w-4 opacity-70" />
              <span>Revenus</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/dashboard/expenses")}>
              <Wallet className="mr-2 h-4 w-4 opacity-70" />
              <span>Dépenses</span>
            </CommandItem>
          </CommandGroup>

          <CommandGroup heading="Gestion">
            <CommandItem onSelect={() => go("/dashboard/accounts")}>
              <CreditCard className="mr-2 h-4 w-4 opacity-70" />
              <span>Comptes</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/dashboard/budget")}>
              <TrendingUp className="mr-2 h-4 w-4 opacity-70" />
              <span>Budget</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/dashboard/savings")}>
              <PiggyBank className="mr-2 h-4 w-4 opacity-70" />
              <span>Comptes d'épargne</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/dashboard/savings-goals")}>
              <Target className="mr-2 h-4 w-4 opacity-70" />
              <span>Objectifs d'épargne</span>
            </CommandItem>
          </CommandGroup>

          <CommandGroup heading="Catégories">
            <CommandItem onSelect={() => go("/dashboard/categories/expense")}>
              <Tag className="mr-2 h-4 w-4 opacity-70" />
              <span>Catégorie de Dépense</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/dashboard/categories/income")}>
              <Tag className="mr-2 h-4 w-4 opacity-70" />
              <span>Catégorie de Revenu</span>
            </CommandItem>
          </CommandGroup>

          <CommandGroup heading="Rapports">
            <CommandItem onSelect={() => go("/dashboard/reports/income-vs-expense")}>
              <FileText className="mr-2 h-4 w-4 opacity-70" />
              <span>Revenus Vs Dépenses</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/dashboard/reports/income-calendar")}>
              <FileText className="mr-2 h-4 w-4 opacity-70" />
              <span>Calendrier des revenus</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/dashboard/reports/expense-calendar")}>
              <FileText className="mr-2 h-4 w-4 opacity-70" />
              <span>Calendrier des dépenses</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/dashboard/reports/income-reports")}>
              <FileText className="mr-2 h-4 w-4 opacity-70" />
              <span>Rapports des Revenus</span>
            </CommandItem>
            <CommandItem onSelect={() => go("/dashboard/reports/expense-reports")}>
              <FileText className="mr-2 h-4 w-4 opacity-70" />
              <span>Rapports des Dépenses</span>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Compte">
            <CommandItem onSelect={() => go("/dashboard/profile")}>
              <UserIcon className="mr-2 h-4 w-4 opacity-70" />
              <span>Profil</span>
            </CommandItem>
            {isAdmin && (
              <CommandItem onSelect={() => go("/dashboard/admin")}>
                <Shield className="mr-2 h-4 w-4 text-income" />
                <span>Administration</span>
                <CommandShortcut>
                  <ArrowUpRight className="h-3 w-3" />
                </CommandShortcut>
              </CommandItem>
            )}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        <CommandDialog open={open} onOpenChange={setOpen}>
            <Command className="bg-background [&_[cmdk-list]]:!overflow-y-visible [&_[cmdk-list]]:!overflow-x-hidden">
          <CommandInput placeholder="Tapez une commande ou recherchez..." />
          <CommandList className="app-sidebar-scroll">
            <CommandEmpty>Aucun résultat.</CommandEmpty>

            <CommandGroup heading="Navigation">
              <CommandItem onSelect={() => go("/dashboard")}>
                <LayoutDashboard className="mr-2 h-4 w-4 opacity-70" />
                <span>Tableau de bord</span>
                <CommandShortcut>↵</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => go("/dashboard/transaction")}>
                <ArrowLeftRight className="mr-2 h-4 w-4 opacity-70" />
                <span>Transaction</span>
                <CommandShortcut>↵</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => go("/dashboard/notifications")}>
                <Bell className="mr-2 h-4 w-4 opacity-70" />
                <span>Notifications</span>
                <CommandShortcut>↵</CommandShortcut>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Money">
              <CommandItem onSelect={() => go("/dashboard/income")}>
                <Wallet className="mr-2 h-4 w-4 opacity-70" />
                <span>Revenus</span>
              </CommandItem>
              <CommandItem onSelect={() => go("/dashboard/expenses")}>
                <Wallet className="mr-2 h-4 w-4 opacity-70" />
                <span>Dépenses</span>
              </CommandItem>
            </CommandGroup>

            <CommandGroup heading="Gestion">
              <CommandItem onSelect={() => go("/dashboard/accounts")}>
                <CreditCard className="mr-2 h-4 w-4 opacity-70" />
                <span>Comptes</span>
              </CommandItem>
              <CommandItem onSelect={() => go("/dashboard/budget")}>
                <TrendingUp className="mr-2 h-4 w-4 opacity-70" />
                <span>Budget</span>
              </CommandItem>
              <CommandItem onSelect={() => go("/dashboard/savings")}>
                <PiggyBank className="mr-2 h-4 w-4 opacity-70" />
                <span>Comptes d'épargne</span>
              </CommandItem>
              <CommandItem onSelect={() => go("/dashboard/savings-goals")}>
                <Target className="mr-2 h-4 w-4 opacity-70" />
                <span>Objectifs d'épargne</span>
              </CommandItem>
            </CommandGroup>

            <CommandGroup heading="Catégories">
              <CommandItem onSelect={() => go("/dashboard/categories/expense")}>
                <Tag className="mr-2 h-4 w-4 opacity-70" />
                <span>Catégorie de Dépense</span>
              </CommandItem>
              <CommandItem onSelect={() => go("/dashboard/categories/income")}>
                <Tag className="mr-2 h-4 w-4 opacity-70" />
                <span>Catégorie de Revenu</span>
              </CommandItem>
            </CommandGroup>

            <CommandGroup heading="Rapports">
              <CommandItem onSelect={() => go("/dashboard/reports/income-vs-expense")}>
                <FileText className="mr-2 h-4 w-4 opacity-70" />
                <span>Revenus Vs Dépenses</span>
              </CommandItem>
              <CommandItem onSelect={() => go("/dashboard/reports/income-calendar")}>
                <FileText className="mr-2 h-4 w-4 opacity-70" />
                <span>Calendrier des revenus</span>
              </CommandItem>
              <CommandItem onSelect={() => go("/dashboard/reports/expense-calendar")}>
                <FileText className="mr-2 h-4 w-4 opacity-70" />
                <span>Calendrier des dépenses</span>
              </CommandItem>
              <CommandItem onSelect={() => go("/dashboard/reports/income-reports")}>
                <FileText className="mr-2 h-4 w-4 opacity-70" />
                <span>Rapports des Revenus</span>
              </CommandItem>
              <CommandItem onSelect={() => go("/dashboard/reports/expense-reports")}>
                <FileText className="mr-2 h-4 w-4 opacity-70" />
                <span>Rapports des Dépenses</span>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Compte">
              <CommandItem onSelect={() => go("/dashboard/profile")}>
                <UserIcon className="mr-2 h-4 w-4 opacity-70" />
                <span>Profil</span>
              </CommandItem>
              {isAdmin && (
                <CommandItem onSelect={() => go("/dashboard/admin")}>
                  <Shield className="mr-2 h-4 w-4 text-income" />
                  <span>Administration</span>
                  <CommandShortcut>
                    <ArrowUpRight className="h-3 w-3" />
                  </CommandShortcut>
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
          </Command>
        </CommandDialog>
      )}
    </>
  );
}

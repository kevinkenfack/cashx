import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  Wallet,
  ArrowLeftRight,
  History,
  Loader2,
} from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsMobile } from "@/hooks/use-mobile";

export default function Accounts() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [accountName, setAccountName] = useState("");
  const [selectedAccount, setSelectedAccount] = useState<any>(null);
  const [transferDialogOpen, setTransferDialogOpen] = useState(false);
  const [transferSourceId, setTransferSourceId] = useState("");
  const [transferDestId, setTransferDestId] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferFee, setTransferFee] = useState("");
  const [currencyCode, setCurrencyCode] = useState<string>("EUR");
  const [currencyLoaded, setCurrencyLoaded] = useState<boolean>(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [transfers, setTransfers] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [transferring, setTransferring] = useState(false);
  const [creating, setCreating] = useState(false);
  const isMobile = useIsMobile();

  const loadAccounts = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const [accountsRes, profileRes] = await Promise.all([
        supabase
          .from("accounts")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true }),
        supabase.from("profiles").select("currency").eq("id", user.id).single(),
      ]);
      if (accountsRes.error) throw accountsRes.error;
      setAccounts(accountsRes.data || []);
      if (profileRes.data?.currency) setCurrencyCode(profileRes.data.currency);
      setCurrencyLoaded(true);
    } catch (error: any) {
      toast.error("Erreur lors du chargement", {
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async () => {
    if (transferring) return;
    setTransferring(true);
    try {
      const amount = parseFloat(transferAmount || "0");
      const fee = parseFloat(transferFee || "0");
      
      if (!transferSourceId || !transferDestId) {
        toast.error("Sélectionnez les deux comptes");
        return;
      }
      if (transferSourceId === transferDestId) {
        toast.error("Les comptes doivent être différents");
        return;
      }
      if (!amount || amount <= 0) {
        toast.error("Montant invalide");
        return;
      }
      if (fee < 0) {
        toast.error("Les frais ne peuvent pas être négatifs");
        return;
      }

      // Fetch current balances for both accounts
      const { data: balances, error: fetchErr } = await supabase
        .from("accounts")
        .select("id,balance")
        .in("id", [transferSourceId, transferDestId]);
      if (fetchErr) throw fetchErr;

      const src = balances?.find((a: any) => a.id === transferSourceId);
      const dst = balances?.find((a: any) => a.id === transferDestId);
      if (!src || !dst) {
        toast.error("Comptes introuvables");
        return;
      }
      
      // Check if source has enough balance for amount + fee
      const totalDebit = amount + fee;
      if (Number(src.balance) < totalDebit) {
        toast.error(`Solde insuffisant sur le compte source (besoin: ${totalDebit}, disponible: ${src.balance})`);
        return;
      }

      // Update source (debit amount + fee)
      const { error: debitErr } = await supabase
        .from("accounts")
        .update({ balance: Number(src.balance) - totalDebit })
        .eq("id", transferSourceId);
      if (debitErr) throw debitErr;

      // Update destination (credit only the transfer amount, not the fee)
      const { error: creditErr } = await supabase
        .from("accounts")
        .update({ balance: Number(dst.balance) + amount })
        .eq("id", transferDestId);
      if (creditErr) throw creditErr;

      // Save transfer to history
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { error: transferErr } = await supabase.from("transfers").insert({
          user_id: user.id,
          from_account_id: transferSourceId,
          to_account_id: transferDestId,
          amount: amount,
          fee: fee,
          note: null,
        });
        if (transferErr)
          console.error("Failed to save transfer history:", transferErr);
      }

      toast.success(
        fee > 0 
          ? `Transfert effectué avec succès (frais: ${formatCurrency(fee, currencyCode)})`
          : "Transfert effectué avec succès"
      );
      setTransferDialogOpen(false);
      setTransferSourceId("");
      setTransferDestId("");
      setTransferAmount("");
      setTransferFee("");
      loadAccounts();
    } catch (error: any) {
      toast.error("Erreur lors du transfert", {
        description: error.message,
      });
    } finally {
      setTransferring(false);
    }
  };

  const loadTransferHistory = async () => {
    setHistoryLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("transfers")
        .select(
          `
          id,
          amount,
          fee,
          note,
          created_at,
          from_account:from_account_id(id, name),
          to_account:to_account_id(id, name)
        `
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      setTransfers(data || []);
    } catch (error: any) {
      toast.error("Erreur lors du chargement de l'historique", {
        description: error.message,
      });
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleAddAccount = async () => {
    if (!accountName.trim()) {
      toast.error("Le nom du compte est requis");
      return;
    }

    if (creating) return;
    setCreating(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from("accounts").insert({
        user_id: user.id,
        name: accountName,
        balance: 0,
      });

      if (error) throw error;

      toast.success("Compte créé avec succès !");
      setAccountName("");
      setDialogOpen(false);
      loadAccounts();
    } catch (error: any) {
      toast.error("Impossible de créer le compte", {
        description: error.message,
      });
    } finally {
      setCreating(false);
    }
  };

  const handleEdit = (account: any) => {
    setSelectedAccount(account);
    setAccountName(account.name);
    setEditDialogOpen(true);
  };

  const handleUpdateAccount = async () => {
    if (!accountName.trim()) {
      toast.error("Le nom du compte est requis");
      return;
    }

    try {
      const { error } = await supabase
        .from("accounts")
        .update({ name: accountName })
        .eq("id", selectedAccount.id);

      if (error) throw error;

      toast.success("Compte modifié avec succès !");
      setAccountName("");
      setEditDialogOpen(false);
      setSelectedAccount(null);
      loadAccounts();
    } catch (error: any) {
      toast.error("Impossible de modifier le compte", {
        description: error.message,
      });
    }
  };

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from("accounts")
        .delete()
        .eq("id", selectedAccount.id);
      if (error) throw error;

      toast.success("Compte supprimé avec succès");
      setDeleteDialogOpen(false);
      setSelectedAccount(null);
      loadAccounts();
    } catch (error: any) {
      toast.error("Erreur lors de la suppression", {
        description: error.message,
      });
    }
  };

  const totalBalance = accounts.reduce(
    (sum, acc) => sum + parseFloat(acc.balance || 0),
    0
  );
  const totalAccounts = accounts.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Comptes</h1>
          <p className="text-muted-foreground mt-1">
            Gérez vos différents comptes financiers
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          {/* Première ligne mobile: Historique + Transfert */}
          <div className="flex gap-2 w-full sm:w-auto sm:contents">
            {/* Historique des transferts */}
            {isMobile ? (
              <Sheet
                open={historyDialogOpen}
                onOpenChange={setHistoryDialogOpen}
              >
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    onClick={loadTransferHistory}
                    className="flex-1 sm:flex-none sm:w-auto"
                  >
                    <History className="mr-2 h-4 w-4" />
                    Historique
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="bottom"
                  className="h-auto max-h-[85vh] rounded-t-2xl p-0"
                  onOpenAutoFocus={(e) => e.preventDefault()}
                >
                  <div className="flex flex-col">
                    <div className="flex justify-center pt-3 pb-2">
                      <div className="w-10 h-1 bg-gray-400 rounded-full"></div>
                    </div>
                    <div className="px-6 pb-4 flex-shrink-0">
                      <h2 className="text-xl font-semibold">
                        Historique des transferts
                      </h2>
                    </div>
                    <div className="px-6 pb-6 max-h-[65vh] overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-600 dark:hover:scrollbar-thumb-gray-500">
                      <div className="space-y-4 py-4">
                        {historyLoading ? (
                          <div className="space-y-3">
                            {[1, 2, 3].map((i) => (
                              <Card key={i} className="p-4">
                                <div className="flex items-center justify-between">
                                  <div className="flex-1 space-y-2">
                                    <div className="flex items-center gap-2">
                                      <Skeleton className="h-4 w-24" />
                                      <Skeleton className="h-4 w-4" />
                                      <Skeleton className="h-4 w-24" />
                                    </div>
                                    <Skeleton className="h-3 w-40" />
                                  </div>
                                  <Skeleton className="h-6 w-20" />
                                </div>
                              </Card>
                            ))}
                          </div>
                        ) : transfers.length === 0 ? (
                          <p className="text-center text-muted-foreground py-8">
                            Aucun transfert enregistré
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {transfers.map((transfer: any) => (
                              <Card key={transfer.id} className="p-4">
                                <div className="flex flex-col gap-3">
                                  <div>
                                    <div className="flex items-center gap-2 text-sm">
                                      <span className="font-medium">
                                        {transfer.from_account?.name ||
                                          "Compte supprimé"}
                                      </span>
                                      <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />
                                      <span className="font-medium">
                                        {transfer.to_account?.name ||
                                          "Compte supprimé"}
                                      </span>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {new Date(
                                        transfer.created_at
                                      ).toLocaleDateString("fr-FR", {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}
                                    </p>
                                    {transfer.note && (
                                      <p className="text-xs text-muted-foreground mt-1 italic">
                                        {transfer.note}
                                      </p>
                                    )}
                                  </div>
                                  <div className="flex items-center justify-between pt-2 border-t border-border/50">
                                    <span className="text-sm text-muted-foreground">
                                      Montant
                                    </span>
                                    <p className="text-xl font-bold text-primary">
                                      {formatCurrency(
                                        transfer.amount,
                                        currencyCode
                                      )}
                                    </p>
                                  </div>
                                  {transfer.fee > 0 && (
                                    <div className="flex items-center justify-between">
                                      <span className="text-sm text-muted-foreground">
                                        Frais
                                      </span>
                                      <p className="text-sm font-medium text-destructive">
                                        {formatCurrency(
                                          transfer.fee,
                                          currencyCode
                                        )}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </Card>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            ) : (
              <Dialog
                open={historyDialogOpen}
                onOpenChange={setHistoryDialogOpen}
              >
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    onClick={loadTransferHistory}
                    className="flex-1 sm:flex-none sm:w-auto"
                  >
                    <History className="mr-2 h-4 w-4" />
                    Historique
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl max-h-[80vh]">
                  <DialogHeader>
                    <DialogTitle>Historique des transferts</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400 dark:scrollbar-thumb-gray-600 dark:hover:scrollbar-thumb-gray-500">
                    {historyLoading ? (
                      <div className="space-y-3">
                        {[1, 2, 3, 4].map((i) => (
                          <Card key={i} className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-2">
                                  <Skeleton className="h-4 w-24" />
                                  <Skeleton className="h-4 w-4" />
                                  <Skeleton className="h-4 w-24" />
                                </div>
                                <Skeleton className="h-3 w-40" />
                              </div>
                              <Skeleton className="h-6 w-20" />
                            </div>
                          </Card>
                        ))}
                      </div>
                    ) : transfers.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8">
                        Aucun transfert enregistré
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {transfers.map((transfer: any) => (
                          <Card key={transfer.id} className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 text-sm">
                                  <span className="font-medium">
                                    {transfer.from_account?.name ||
                                      "Compte supprimé"}
                                  </span>
                                  <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />
                                  <span className="font-medium">
                                    {transfer.to_account?.name ||
                                      "Compte supprimé"}
                                  </span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {new Date(
                                    transfer.created_at
                                  ).toLocaleDateString("fr-FR", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </p>
                                {transfer.note && (
                                  <p className="text-xs text-muted-foreground mt-1 italic">
                                    {transfer.note}
                                  </p>
                                )}
                              </div>
                              <div className="text-right">
                                <p className="text-lg font-bold">
                                  {formatCurrency(
                                    transfer.amount,
                                    currencyCode
                                  )}
                                </p>
                                {transfer.fee > 0 && (
                                  <p className="text-sm text-destructive mt-1">
                                    Frais: {formatCurrency(transfer.fee, currencyCode)}
                                  </p>
                                )}
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            )}

            {/* Dialog de transfert */}
            {isMobile ? (
              <Sheet
                open={transferDialogOpen}
                onOpenChange={setTransferDialogOpen}
              >
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="flex-1 sm:flex-none sm:w-auto"
                  >
                    <ArrowLeftRight className="mr-2 h-4 w-4" />
                    Transfert
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="bottom"
                  className="h-auto max-h-[85vh] rounded-t-2xl p-0"
                  onOpenAutoFocus={(e) => e.preventDefault()}
                >
                  <div className="flex flex-col">
                    <div className="flex justify-center pt-3 pb-2">
                      <div className="w-10 h-1 bg-gray-400 rounded-full"></div>
                    </div>
                    <div className="px-6 pb-4 flex-shrink-0">
                      <h2 className="text-xl font-semibold">
                        Transférer des fonds
                      </h2>
                    </div>
                    <div className="px-6 pb-6">
                      {loading ? (
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-10 w-full" />
                          </div>
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-10 w-full" />
                          </div>
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-20" />
                            <Skeleton className="h-10 w-full" />
                          </div>
                          <Skeleton className="h-10 w-full" />
                        </div>
                      ) : (
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label>Depuis le compte</Label>
                            <Select
                              value={transferSourceId}
                              onValueChange={setTransferSourceId}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Sélectionner" />
                              </SelectTrigger>
                              <SelectContent>
                                {accounts.map((a) => (
                                  <SelectItem key={a.id} value={a.id}>
                                    {a.name} (
                                    {formatCurrency(a.balance, currencyCode)})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Vers le compte</Label>
                            <Select
                              value={transferDestId}
                              onValueChange={setTransferDestId}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Sélectionner" />
                              </SelectTrigger>
                              <SelectContent>
                                {accounts.map((a) => (
                                  <SelectItem key={a.id} value={a.id}>
                                    {a.name} (
                                    {formatCurrency(a.balance, currencyCode)})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Montant</Label>
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="20000"
                              value={transferAmount}
                              onChange={(e) =>
                                setTransferAmount(e.target.value)
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Frais (optionnel)</Label>
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="0"
                              value={transferFee}
                              onChange={(e) =>
                                setTransferFee(e.target.value)
                              }
                            />
                            <p className="text-xs text-muted-foreground">
                              Ex: frais de retrait Orange Money → Cash
                            </p>
                          </div>
                          <Button
                            className="w-full"
                            onClick={handleTransfer}
                            disabled={transferring}
                          >
                            {transferring ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Transfert en cours...
                              </>
                            ) : (
                              "Transférer"
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            ) : (
              <Dialog
                open={transferDialogOpen}
                onOpenChange={setTransferDialogOpen}
              >
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="flex-1 sm:flex-none sm:w-auto"
                  >
                    <ArrowLeftRight className="mr-2 h-4 w-4" />
                    Transfert
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Transférer des fonds</DialogTitle>
                  </DialogHeader>
                  {loading ? (
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ) : (
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Depuis le compte</Label>
                        <Select
                          value={transferSourceId}
                          onValueChange={setTransferSourceId}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner" />
                          </SelectTrigger>
                          <SelectContent>
                            {accounts.map((a) => (
                              <SelectItem key={a.id} value={a.id}>
                                {a.name} (
                                {formatCurrency(a.balance, currencyCode)})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Vers le compte</Label>
                        <Select
                          value={transferDestId}
                          onValueChange={setTransferDestId}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner" />
                          </SelectTrigger>
                          <SelectContent>
                            {accounts.map((a) => (
                              <SelectItem key={a.id} value={a.id}>
                                {a.name} (
                                {formatCurrency(a.balance, currencyCode)})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Montant</Label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="20000"
                          value={transferAmount}
                          onChange={(e) => setTransferAmount(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Frais (optionnel)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0"
                          value={transferFee}
                          onChange={(e) => setTransferFee(e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">
                          Ex: frais de retrait Orange Money → Cash
                        </p>
                      </div>
                      <Button
                        className="w-full"
                        onClick={handleTransfer}
                        disabled={transferring}
                      >
                        {transferring ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Transfert en cours...
                          </>
                        ) : (
                          "Transférer"
                        )}
                      </Button>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            )}
          </div>

          {/* Deuxième ligne: Créer un compte */}
          {isMobile ? (
            <Sheet open={dialogOpen} onOpenChange={setDialogOpen}>
              <SheetTrigger asChild>
                <Button className="w-full sm:w-auto">
                  <Plus className="mr-2 h-4 w-4" />
                  Créer un compte
                </Button>
              </SheetTrigger>
              <SheetContent
                side="bottom"
                className="h-auto max-h-[85vh] rounded-t-2xl p-0"
                onOpenAutoFocus={(e) => e.preventDefault()}
              >
                <div className="flex flex-col">
                  <div className="flex justify-center pt-3 pb-2">
                    <div className="w-10 h-1 bg-gray-400 rounded-full"></div>
                  </div>
                  <div className="px-6 pb-4 flex-shrink-0">
                    <h2 className="text-xl font-semibold">
                      Créer un nouveau compte
                    </h2>
                  </div>
                  <div className="px-6 pb-6">
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="account-name">Nom du compte</Label>
                        <Input
                          id="account-name"
                          placeholder="Ex: Carte Visa, Épargne..."
                          value={accountName}
                          onChange={(e) => setAccountName(e.target.value)}
                        />
                      </div>
                      <Button
                        onClick={handleAddAccount}
                        className="w-full"
                        disabled={creating}
                      >
                        {creating ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Création en cours...
                          </>
                        ) : (
                          "Créer le compte"
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          ) : (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto">
                  <Plus className="mr-2 h-4 w-4" />
                  Créer un compte
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Créer un nouveau compte</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="account-name">Nom du compte</Label>
                    <Input
                      id="account-name"
                      placeholder="Ex: Carte Visa, Épargne..."
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                    />
                  </div>
                  <Button
                    onClick={handleAddAccount}
                    className="w-full"
                    disabled={creating}
                  >
                    {creating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Création en cours...
                      </>
                    ) : (
                      "Créer le compte"
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <Card className="relative overflow-hidden">
        {/* Fond dégradé */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent" />

        {/* Icône décorative */}
        <Wallet className="absolute -right-6 -bottom-6 w-32 h-32 text-primary/5 rotate-12 pointer-events-none" />

        {/* Contenu */}
        <div className="relative p-6 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span className="font-medium">Solde Total</span>
            <span className="text-muted-foreground/60">•</span>
            <span className="px-3 py-1 rounded-full bg-muted/50 text-xs font-medium text-foreground/80">
              {totalAccounts} {totalAccounts > 1 ? "comptes" : "compte"}
            </span>
          </div>

          {currencyLoaded ? (
            <p
              className="text-4xl font-bold tracking-tight"
              title={formatCurrency(totalBalance, currencyCode)}
            >
              {formatCurrency(totalBalance, currencyCode)}
            </p>
          ) : (
            <Skeleton className="h-10 w-48 rounded-lg" />
          )}
        </div>
      </Card>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          [...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-6 w-32" />
                <div className="flex gap-1">
                  <Skeleton className="h-8 w-8" />
                  <Skeleton className="h-8 w-8" />
                </div>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-40 mb-2" />
                <Skeleton className="h-4 w-28" />
              </CardContent>
            </Card>
          ))
        ) : accounts.length === 0 ? (
          <Card className="p-6 col-span-full">
            <p className="text-center text-muted-foreground">
              Aucun compte. Créez-en un pour commencer.
            </p>
          </Card>
        ) : (
          accounts.map((account) => (
            <Card key={account.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-medium">
                  {account.name}
                </CardTitle>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(account)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setSelectedAccount(account);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {currencyLoaded ? (
                    formatCurrency(account.balance, currencyCode)
                  ) : (
                    <Skeleton className="h-6 w-32" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Solde disponible
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {isMobile ? (
        <Sheet open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <SheetContent
            side="bottom"
            className="h-auto max-h-[85vh] rounded-t-2xl p-0"
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <div className="flex flex-col">
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-10 h-1 bg-gray-400 rounded-full"></div>
              </div>
              <div className="px-6 pb-4 flex-shrink-0">
                <h2 className="text-xl font-semibold">Modifier le compte</h2>
              </div>
              <div className="px-6 pb-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-account-name">Nom du compte</Label>
                    <Input
                      id="edit-account-name"
                      placeholder="Ex: Carte Visa, Épargne..."
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      className="rounded-xl"
                    />
                  </div>
                  <Button 
                    onClick={handleUpdateAccount} 
                    className="w-full rounded-xl"
                  >
                    Enregistrer
                  </Button>
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="rounded-xl">
            <DialogHeader>
              <DialogTitle>Modifier le compte</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-account-name">Nom du compte</Label>
                <Input
                  id="edit-account-name"
                  placeholder="Ex: Carte Visa, Épargne..."
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="rounded-xl"
                />
              </div>
              <Button 
                onClick={handleUpdateAccount} 
                className="w-full rounded-xl"
              >
                Enregistrer
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="Supprimer ce compte ?"
        description="Cette action est irréversible. Toutes les données associées à ce compte seront perdues."
      />
    </div>
  );
}

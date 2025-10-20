import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Wallet, ArrowLeftRight } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";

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
  const [currencyCode, setCurrencyCode] = useState<string>("EUR");
  const [currencyLoaded, setCurrencyLoaded] = useState<boolean>(false);

  const loadAccounts = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [accountsRes, profileRes] = await Promise.all([
        supabase
          .from("accounts")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true }),
        supabase
          .from("profiles")
          .select("currency")
          .eq("id", user.id)
          .single(),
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
    try {
      const amount = parseFloat(transferAmount || "0");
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
      if (Number(src.balance) < amount) {
        toast.error("Solde insuffisant sur le compte source");
        return;
      }

      // Update source (debit)
      const { error: debitErr } = await supabase
        .from("accounts")
        .update({ balance: Number(src.balance) - amount })
        .eq("id", transferSourceId);
      if (debitErr) throw debitErr;

      // Update destination (credit)
      const { error: creditErr } = await supabase
        .from("accounts")
        .update({ balance: Number(dst.balance) + amount })
        .eq("id", transferDestId);
      if (creditErr) throw creditErr;

      toast.success("Transfert effectué avec succès");
      setTransferDialogOpen(false);
      setTransferSourceId("");
      setTransferDestId("");
      setTransferAmount("");
      loadAccounts();
    } catch (error: any) {
      toast.error("Erreur lors du transfert", {
        description: error.message,
      });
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

    try {
      const { data: { user } } = await supabase.auth.getUser();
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

  const totalBalance = accounts.reduce((sum, acc) => sum + parseFloat(acc.balance || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Comptes</h1>
          <p className="text-muted-foreground mt-1">
            Gérez vos différents comptes financiers
          </p>
        </div>

        <div className="flex gap-2">
          <Dialog open={transferDialogOpen} onOpenChange={setTransferDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <ArrowLeftRight className="mr-2 h-4 w-4" />
                Transfert
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Transférer des fonds</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Depuis le compte</Label>
                  <Select value={transferSourceId} onValueChange={setTransferSourceId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.name} ({formatCurrency(a.balance, currencyCode)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Vers le compte</Label>
                  <Select value={transferDestId} onValueChange={setTransferDestId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.name} ({formatCurrency(a.balance, currencyCode)})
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
                <Button className="w-full" onClick={handleTransfer}>Transférer</Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nouveau compte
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
              <Button onClick={handleAddAccount} className="w-full">
                Créer le compte
              </Button>
            </div>
          </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="p-6 bg-gradient-to-br from-primary/10 to-primary/5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Solde Total</p>
            <p className="text-4xl font-bold mt-1">
              {currencyLoaded ? (
                formatCurrency(totalBalance, currencyCode)
              ) : (
                <Skeleton className="h-7 w-40" />
              )}
            </p>
          </div>
          <Wallet className="h-12 w-12 text-primary opacity-50" />
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <Card className="p-6">
            <p className="text-center text-muted-foreground">Chargement...</p>
          </Card>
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
                <CardTitle className="text-lg font-medium">{account.name}</CardTitle>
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

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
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
              />
            </div>
            <Button onClick={handleUpdateAccount} className="w-full">
              Enregistrer
            </Button>
          </div>
        </DialogContent>
      </Dialog>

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

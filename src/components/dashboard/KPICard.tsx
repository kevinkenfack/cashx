import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  variant?:
    | "income"
    | "expense"
    | "info"
    | "default"
    | "accounts"
    | "budgets"
    | "goals"
    | "savings";
  description?: string;
}

export function KPICard({ title, value, icon: Icon, variant = "default", description }: KPICardProps) {
  const variantClasses = {
    income: "border-income/20 bg-gradient-to-br from-income/5 to-income/10",
    expense: "border-expense/20 bg-gradient-to-br from-expense/5 to-expense/10",
    info: "border-info/20 bg-gradient-to-br from-info/5 to-info/10",
    default: "border-border bg-card",
    accounts: "border-primary/25 bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5",
    budgets: "border-sky-400/25 bg-gradient-to-br from-sky-500/5 via-sky-500/10 to-sky-500/5",
    goals: "border-purple-400/25 bg-gradient-to-br from-purple-500/5 via-purple-500/10 to-purple-500/5",
    savings: "border-emerald-400/25 bg-gradient-to-br from-emerald-500/5 via-emerald-500/10 to-emerald-500/5",
  };

  const iconClasses = {
    income: "text-income",
    expense: "text-expense",
    info: "text-info",
    default: "text-primary",
    accounts: "text-primary",
    budgets: "text-sky-500",
    goals: "text-purple-500",
    savings: "text-emerald-500",
  };

  const valueClasses = {
    income: "text-income",
    expense: "text-expense",
    info: "text-info",
    default: "text-foreground",
    accounts: "text-primary",
    budgets: "text-sky-600",
    goals: "text-purple-600",
    savings: "text-emerald-600",
  };

  return (
    <Card className={cn("transition-all", variantClasses[variant])}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={cn("h-4 w-4", iconClasses[variant])} />
      </CardHeader>
      <CardContent>
        <div className={cn("text-2xl font-bold", valueClasses[variant])}>
          {value}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

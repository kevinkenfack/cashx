import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  variant?: "income" | "expense" | "info" | "default";
  description?: string;
}

export function KPICard({ title, value, icon: Icon, variant = "default", description }: KPICardProps) {
  const variantClasses = {
    income: "border-income/20 bg-gradient-to-br from-income/5 to-income/10",
    expense: "border-expense/20 bg-gradient-to-br from-expense/5 to-expense/10",
    info: "border-info/20 bg-gradient-to-br from-info/5 to-info/10",
    default: "border-border bg-card",
  };

  const iconClasses = {
    income: "text-income",
    expense: "text-expense",
    info: "text-info",
    default: "text-primary",
  };

  const valueClasses = {
    income: "text-income",
    expense: "text-expense",
    info: "text-info",
    default: "text-foreground",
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

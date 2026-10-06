import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  label: string;
  value: number | string;
  icon?: React.ReactNode;
  accent?: "default" | "green" | "amber" | "red" | "zinc";
}

const accents = {
  default: "text-foreground",
  green: "text-emerald-600",
  amber: "text-amber-600",
  red: "text-red-600",
  zinc: "text-zinc-500",
};

export function StatsCard({ label, value, icon, accent = "default" }: StatsCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className={cn("text-3xl font-bold", accents[accent])}>{value}</div>
      </CardContent>
    </Card>
  );
}

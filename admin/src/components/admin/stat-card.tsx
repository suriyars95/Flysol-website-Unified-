import type { LucideIcon } from "lucide-react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface StatCardProps {
  label: string
  value: string | number
  change?: string
  icon: LucideIcon
  color: "purple" | "blue" | "phlox"
}

export function StatCard({ label, value, change, icon: Icon, color }: StatCardProps) {
  const colors = {
    purple:
      "text-purple-branding bg-purple-branding/10 border-purple-branding/20 shadow-[0_0_20px_rgba(128,0,255,0.1)]",
    blue: "text-cyber-blue bg-cyber-blue/10 border-cyber-blue/20 shadow-[0_0_20px_rgba(0,202,255,0.1)]",
    phlox: "text-phlox-action bg-phlox-action/10 border-phlox-action/20 shadow-[0_0_20px_rgba(220,0,254,0.1)]",
  }

  return (
    <Card className="p-6 bg-steel/50 border-border hover:border-white/20 transition-all group overflow-hidden relative">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{label}</p>
          <h3 className="text-3xl font-bold text-white tabular-nums tracking-tight">{value}</h3>
          {change && (
            <p className={cn("text-xs font-medium", change.startsWith("+") ? "text-emerald-400" : "text-phlox-action")}>
              {change} <span className="text-muted-foreground font-normal ml-1">vs last month</span>
            </p>
          )}
        </div>
        <div className={cn("p-3 rounded-xl border transition-transform group-hover:scale-110", colors[color])}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <div
        className={cn(
          "absolute -bottom-1 left-0 w-full h-0.5 opacity-30 blur-sm",
          color === "purple" ? "bg-purple-branding" : color === "blue" ? "bg-cyber-blue" : "bg-phlox-action",
        )}
      />
    </Card>
  )
}
